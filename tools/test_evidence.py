"""Exercise private planning and resumption without network access or site edits."""
import copy
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
import evidence as e

DAY = '2027-01-01'
SCOPE = dict(date=DAY, full=False, since=None)
ROW = dict(id='a', source='group', identity='甲/北社', url='https://Example.org:443/team?q=1#甲')
OTHER = dict(ROW, id='b', identity='乙/南社', url='https://example.org/team?q=1#乙')


def observation(plan, index=0):
    key = list(plan['tasks'])[index]
    row = plan['tasks'][key]
    return dict(run=plan['run'], key=key, url=row['url'], finalUrl=row['url'],
                identity=row['identity'], evidence='作品与所属逐项相符', accessed=DAY, confirmed=DAY,
                status='verified', manual=True, snapshot='a' * 64)


class Tests(unittest.TestCase):
    def test_shared_page(self):
        rows = [ROW, OTHER, dict(ROW, id='c', url='https://example.org/team?q=2#甲')]
        initial, plan = e.reconcile(SCOPE, rows, [])
        self.assertEqual(sorted(map(len, plan['visits'].values())), [1, 2])
        self.assertEqual(initial['counts'], {'PENDING': 3})
        result = observation(plan)
        later, _ = e.reconcile(SCOPE, rows, [[result]])
        self.assertEqual(later['counts'], {'PASS': 1, 'PENDING': 2})
        e.validate(initial, later, True)
        with self.assertRaises(ValueError):
            e.validate(later, initial, True)
        for field in ('url', 'identity'):
            wrong = dict(result, **{field: OTHER[field]})
            with self.assertRaises(ValueError):
                e.reconcile(SCOPE, rows, [[wrong]])
        both, _ = e.reconcile(SCOPE, rows, [[result], [observation(plan, 1)]])
        self.assertEqual(both['counts']['PASS'], 2)

    def test_stale_and_conflict(self):
        _, plan = e.reconcile(SCOPE, [ROW], [])
        r = observation(plan)
        for bad in (dict(r, run='old'), dict(r, key='unknown'), dict(r, manual=False),
                    dict(r, accessed='2026-12-30'), dict(r, evidence=' '), dict(r, confirmed=None)):
            with self.assertRaises(ValueError):
                e.reconcile(SCOPE, [ROW], [[bad]])
        redirected = dict(r, finalUrl=OTHER['url'])
        with self.assertRaises(ValueError):
            e.reconcile(SCOPE, [ROW], [[redirected]])
        for rows, results in (([ROW, ROW], []), ([], []), ([ROW], [[r], [r]])):
            with self.assertRaises(ValueError):
                e.reconcile(SCOPE, rows, results)

    def test_unchanged(self):
        prev = dict(SCOPE, date='2026-12-30')
        _, old = e.reconcile(prev, [ROW], [])
        prior = dict(observation(old), accessed=prev['date'], confirmed=prev['date'])
        _, final = e.reconcile(prev, [ROW], [[prior]])
        row, = final['verified']
        scope = dict(SCOPE, since='2026-12-29')

        def check(history=row, policy=scope, **changes):
            _, plan = e.reconcile(policy, [history], [])
            result = dict(observation(plan), status='unchanged', manual=False, **changes)
            cp, _ = e.reconcile(policy, [history], [[result]])
            return next(iter(cp['items'].values()))

        item = check()
        self.assertEqual((item['state'], item['accessed'], item['confirmed'], item['original']),
                         ('HISTORY', DAY, prev['date'], prev['date']))
        for changed in (dict(row, evidence='改动'), dict(row, identity='错人'), dict(row, id='b'),
                        dict(row, url=OTHER['url']), dict(row, status='partial'), dict(row, proof=None)):
            self.assertEqual(check(changed)['state'], 'REVIEW')
        for policy in (SCOPE, dict(scope, since='2026-12-31'), dict(scope, full=True)):
            self.assertEqual(check(policy=policy)['state'], 'REVIEW')
        self.assertEqual(check(finalUrl=OTHER['url'])['state'], 'REVIEW')
        self.assertEqual(check(snapshot='b' * 64)['state'], 'REVIEW')
        _, plan = e.reconcile(scope, [row], [])
        for reason, state in e.UNRESOLVED.items():
            result = dict(observation(plan), status=reason)
            cp, _ = e.reconcile(scope, [row], [[result]])
            item = cp['items'][result['key']]
            self.assertEqual((item['state'], item['confirmed']), (state, prev['date']))

    def test_expiry(self):
        cp, _ = e.reconcile(SCOPE, [ROW], [])
        for key in ('base', 'tree', 'input', 'date', 'version', 'draft', 'full'):
            stale = copy.deepcopy(cp)
            stale['scope'][key] = 'changed'
            with self.assertRaises(ValueError):
                e.validate(stale, cp, True)

    def test_paths(self):
        with self.assertRaises(ValueError):
            e.outside(e.ROOT / 'docs')
        for url in ('file:///tmp/example', 'https://account:password@example.org/', 'https://a/ b'):
            with self.assertRaises(ValueError):
                e.visit(url)

    @patch('builtins.print')
    def test_repository_state(self, _print):
        env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, env, clear=True), \
                patch.object(e, 'ROOT', Path(tmp) / 'repo'):
            e.ROOT.mkdir()
            e.git('init', '-q', '--template=')
            (e.ROOT/'UPDATE-STATUS.json').write_text('{"version":"0.0.1"}')
            e.git('add', 'UPDATE-STATUS.json')
            e.git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', '-c', 'commit.gpgsign=false',
                  'commit', '-q', '-m', 'fixture')
            rows = Path(tmp)/'rows'
            rows.write_text(json.dumps([ROW]))
            out = Path(tmp)/'out'
            args = ['HEAD', str(out), '--input', str(rows)]
            e.main(['audit', *args])
            e.main(['handoff', *args])
            with self.assertRaises(ValueError):
                e.main(['handoff', *args, '--full'])
            draft = e.ROOT/'draft'
            draft.write_text('fixture')
            with self.assertRaises(ValueError):
                e.main(['handoff', *args])
            e.git('add', 'draft')
            with self.assertRaises(ValueError):
                e.main(['handoff', *args])
            self.assertEqual(e.git('status', '--porcelain'), 'A  draft')

    @patch('builtins.print')
    @patch.object(e, 'context', return_value=SCOPE)
    def test_private_files(self, _context, _print):
        with tempfile.TemporaryDirectory() as root:
            root = Path(root)
            data, first, second = root/'rows', root/'first', root/'second'
            data.write_text(json.dumps([ROW]))
            args = ['--input', data.as_posix(), '--strict']
            self.assertEqual(e.main(['audit', 'HEAD', str(first), *args]), 2)
            r = observation(e.read(first/'plan.json'))
            other = root/'other'
            self.assertEqual(e.main(['audit', 'HEAD', str(other), *args]), 2)
            self.assertNotEqual(e.read(other/'plan.json')['run'], r['run'])
            result = root/'results'
            result.write_text(json.dumps([r]))
            args += ['--result', result.as_posix()]
            self.assertEqual(e.main(['audit', 'HEAD', str(second), '--resume', str(first), *args]), 0)
            self.assertEqual(e.main(['handoff', 'HEAD', str(second), *args]), 0)
            raw = (second/'checkpoint.json').read_text()
            for private in ('example.org', '北社', '作品', 'group', root.as_posix()):
                self.assertNotIn(private, raw.lower())
            with self.assertRaises(ValueError):
                e.main(['audit', 'HEAD', str(second), *args])
            result.write_text(json.dumps([dict(r, evidence='不同证据')]))
            with self.assertRaises(ValueError):
                e.main(['handoff', 'HEAD', str(second), *args])


if __name__ == '__main__':
    unittest.main()
