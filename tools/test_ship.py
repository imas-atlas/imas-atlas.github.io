"""No GitHub access. Simulate the actual release sequence, retries, and blocked writes."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import ship

SHA, BASE = 'a'*40, 'b'*40
BRANCH = ship.candidate(SHA)
REF = 'refs/heads/'+BRANCH
TAG = 'refs/tags/v2.6.3'
ZIP = 'iMAS-Atlas-V2.6.3-offline.zip'
TEXT = ('# iM@S Atlas V2.6.3 · 分享\n\n2026-12-30 '+ship.SITE+' '+
        ship.WEB+'/blob/{commit}/CHANGELOG.md '+ZIP+' .sha256')


def run_record(i, branch, pages=False):
    return dict(id=i, head_sha=SHA, head_branch=branch, head_repository=dict(full_name=ship.REPO),
                event='dynamic' if pages else 'push', status='completed', conclusion='success',
                name='pages build and deployment' if pages else 'Atlas verification',
                path='.github/workflows/verify.yml', updated_at=str(i), created_at=str(i))


class Transport(unittest.TestCase):
    @patch('ship.TOKEN', 'fake-token')
    @patch('ship.sp.check_output', return_value=b'{}')
    def test_github_binary_transport(self, run):
        target = Path('/tmp/atlas-fixture.zip')
        ship.api('releases/7/assets?name=atlas-fixture.zip', 'POST', upload=target)
        argv, = run.call_args.args
        self.assertIn('@'+str(target), argv)
        self.assertEqual(argv[-1], 'https://uploads.github.com/repos/'+ship.REPO+'/releases/7/assets?name=atlas-fixture.zip')
        self.assertNotIn('fake-token', str(argv))
        self.assertEqual(run.call_args.kwargs['input'], b'Authorization: Bearer fake-token\n')
        ship.api('releases/assets/123', download=target)
        argv, = run.call_args.args
        self.assertIn('Accept: application/octet-stream', argv)
        self.assertIn('--location', argv)
        self.assertIn(target, argv)
        ship.curl(ship.WEB+'/releases/latest')
        self.assertIsNone(run.call_args.kwargs['input'])

    @patch('ship.sp.check_output', return_value='390 offline suggest OK\n')
    @patch('builtins.print')
    def test_missing_offline_scenarios_stop_release(self, _output, _run):
        with self.assertRaisesRegex(ValueError, '场景不全'):
            ship.browser(ship.ROOT, 'alias_flows', 'file:///fixture', *ship.WIDTHS)


class Shipping(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.tmp = Path(folder.name)
        self.env = dict(GITHUB_ACTIONS='true', GITHUB_REPOSITORY=ship.REPO, GITHUB_REF=ship.MAIN,
                        GITHUB_EVENT_NAME='push', GITHUB_SHA=SHA, GITHUB_EVENT_PATH=str(self.tmp/'event'))
        self.event = dict(before=BASE, after=SHA)
        (self.tmp/'event').write_text(json.dumps(self.event))
        snapshot = json.dumps(dict(version='2.6.3', checkedThrough='2026-12-30'))
        (self.tmp/'UPDATE-STATUS.json').write_text(snapshot)
        (self.tmp/'release.js').write_text('window.NAVI_RELEASE='+snapshot+';')
        (self.tmp/'CHANGELOG.md').write_text('## V2.6.3 · 分享\n')
        (self.tmp/'docs/releases').mkdir(parents=True)
        (self.tmp/'docs/releases/v2.6.3.md').write_text(TEXT)
        self.runs = [run_record(1, BRANCH), run_record(2, 'main'), run_record(3, 'main', True)]
        self.refs = {ship.MAIN: SHA, REF: SHA, 'refs/heads/release-verify/other': BASE, 'refs/tags/v2.6.2': BASE}
        self.base_version = '2.6.2'
        self.releases = []
        self.content, self.writes = {}, []
        self.protected = self.busy = self.corrupt = False
        self.pr = self.fail_upload = None
        self.stub(ship, 'ROOT', self.tmp)
        self.stub(ship, 'TOKEN', None)
        self.stub(ship, 'git', side_effect=self.git)
        self.stub(ship, 'refs', side_effect=self.refs.copy)
        self.stub(ship, 'api', side_effect=self.api)
        self.stub(ship, 'curl', side_effect=self.curl)
        self.stub(ship, 'report')
        self.stub(ship, 'online')
        self.stub(ship, 'exercise', side_effect=self.exercise)
        self.stub(ship.sp, 'run', side_effect=self.command)

    def stub(self, target, name, *args, **kwargs):
        p = patch.object(target, name, *args, **kwargs)
        self.addCleanup(p.stop)
        return p.start()

    def git(self, cmd, *args):
        if cmd == 'rev-parse':
            return SHA
        if cmd == 'show':
            return BASE if args[0] == '-s' else json.dumps(dict(version=self.base_version))
        self.assertIn(cmd, ('status', 'fetch', 'worktree'))
        return ''

    def command(self, argv, **kwargs):
        if argv[0] == 'python3':
            self.assertEqual(argv[1:], ['tools/project_docs.py', '--check', '--docs-base', BASE])
            return
        self.assertEqual(argv[-4:], ['push', '--force-with-lease='+REF+':'+SHA, ship.WEB+'.git', ':'+REF])
        self.assertEqual(self.refs.pop(REF), SHA)
        self.writes.append('delete')

    def api(self, path, method='GET', data=None, *, upload=None, download=None):
        if path == 'branches/main':
            return dict(commit=dict(sha=self.refs[ship.MAIN]))
        if path.startswith('actions/runs?'):
            runs = self.runs if 'head_sha' in path else [dict(self.runs[0], status='in_progress' if self.busy else 'completed')]
            return dict(total_count=len(runs), workflow_runs=runs)
        if path.startswith('branches/'):
            return dict(name=BRANCH, commit=dict(sha=self.refs[REF]), protected=self.protected)
        if path.startswith('pulls?'):
            return [1] if self.pr and self.pr in path else []
        if path.startswith('releases?'):
            return self.releases
        if path == 'releases' and method == 'POST':
            self.assertFalse(self.releases)
            self.assertTrue(data['draft'])
            self.releases.append(dict(**data, id=7, assets=[], author=dict(login='github-actions[bot]')))
            self.writes.append('draft')
            return self.releases[0]
        if upload:
            self.assertEqual(method, 'POST')
            self.assertEqual(path, 'releases/7/assets?name='+upload.name)
            if upload.name == self.fail_upload:
                raise OSError('simulated interrupted upload')
            self.assertNotIn(upload.name, self.content)
            self.content[upload.name] = upload.read_bytes()
            row = dict(name=upload.name, state='uploaded', id=len(self.content), size=upload.stat().st_size)
            self.releases[0]['assets'].append(row)
            self.writes.append(upload.name)
            return row
        if download:
            self.assertTrue(path.startswith('releases/assets/'))
            download.write_bytes(self.content[download.name])
            return
        if method == 'PATCH':
            self.assertEqual(path, 'releases/7')
            self.assertEqual(data, dict(draft=False, prerelease=False, make_latest='true'))
            self.assertEqual(set(self.content), {ZIP, ZIP+'.sha256'})
            self.refs[TAG] = SHA
            self.releases[0].update(data)
            self.writes.append('publish')
            return self.releases[0]
        self.assertEqual(path, 'releases/latest')
        return self.releases[0]

    def curl(self, url, *args, **kwargs):
        self.assertFalse(kwargs.get('authenticated'))
        if url == ship.WEB+'/releases/latest':
            return ('200 '+ship.WEB+'/releases/tag/v2.6.3').encode()
        name = url.split('/')[-1]
        self.assertEqual(url, ship.WEB+'/releases/download/v2.6.3/'+name)
        args[-1].write_bytes(b'bad' if self.corrupt else self.content[name])
        return b'200 https://release-assets.githubusercontent.com/example'

    def exercise(self, source, folder, v, verify=False):
        self.assertEqual(v, '2.6.3')
        if verify:
            self.assertEqual(source.name, 'tag')
            self.assertEqual({p.name:p.read_bytes() for p in folder.iterdir()}, self.content)
        else:
            folder.mkdir()
            for name in [ZIP, ZIP+'.sha256']:
                (folder/name).write_bytes(name.encode())

    def ship(self):
        with TemporaryDirectory() as runner, patch.dict(os.environ, self.env, clear=True):
            os.environ.update(RUNNER_TEMP=runner, GH_TOKEN='fake')
            ship.main()

    def test_publish_and_repeat(self):
        self.ship()
        self.ship()
        self.assertEqual(self.writes, ['draft',ZIP,ZIP+'.sha256','publish','delete'])
        self.assertEqual(ship.exercise.call_count, 4)
        self.assertIn('/blob/'+SHA+'/CHANGELOG.md', self.releases[0]['body'])
        self.assertEqual(self.refs['refs/heads/release-verify/other'], BASE)

    def test_maintenance_never_touches_release(self):
        self.base_version = '2.6.3'
        self.ship()
        self.assertEqual(self.writes, ['delete'])
        ship.exercise.assert_not_called()
        self.assertFalse(any(c.args[0].startswith('releases') for c in ship.api.call_args_list))

    def test_stopped_draft_only_adds_missing_file(self):
        self.fail_upload = ZIP+'.sha256'
        with self.assertRaises(OSError):
            self.ship()
        self.assertEqual(self.writes, ['draft', ZIP])
        self.fail_upload = None
        self.content[ZIP] = b'X'*len(ZIP)
        with self.assertRaisesRegex(ValueError, '字节不同'):
            self.ship()
        self.assertEqual(self.writes, ['draft', ZIP])
        self.content[ZIP] = ZIP.encode()
        self.ship()
        self.assertEqual(self.writes, ['draft', ZIP, ZIP+'.sha256', 'publish', 'delete'])

    @patch('ship.time.sleep')
    def test_transient_release_and_asset_visibility(self, sleep):
        pending = set()
        def lag(path, *args, **kwargs):
            result = self.api(path, *args, **kwargs)
            if path.startswith('releases?') and self.writes and len(self.writes) not in pending:
                count = len(self.writes)
                pending.add(count)
                if count in (1,4):
                    return []
                if count in (2,3):
                    return [dict(result[0], assets=result[0]['assets'][:-1])]
            return result
        ship.api.side_effect = lag
        self.ship()
        self.assertEqual(sleep.call_count, 4)
        self.assertEqual(self.writes, ['draft', ZIP, ZIP+'.sha256', 'publish', 'delete'])

    @patch('ship.time.sleep')
    def test_draft_never_visible(self, sleep):
        def missing(path, *args, **kwargs):
            result = self.api(path, *args, **kwargs)
            return [] if path.startswith('releases?') else result
        ship.api.side_effect = missing
        with self.assertRaisesRegex(ValueError, '尚未同步'):
            self.ship()
        self.assertEqual(sleep.call_count, 18)
        self.assertEqual(self.writes, ['draft'])

    @patch('ship.time.sleep')
    def test_identity_changes_do_not_wait(self, sleep):
        def conflict(path, *args, **kwargs):
            rows = self.api(path, *args, **kwargs)
            if path.startswith('releases?') and self.content:
                return [dict(rows[0], assets=[dict(rows[0]['assets'][0], id=999)])]
            return rows
        ship.api.side_effect = conflict
        with self.assertRaisesRegex(ValueError, '同名附件'):
            self.ship()
        self.assertEqual(self.writes, ['draft', ZIP])
        with patch.dict(self.releases[0], tag_name='other'), self.assertRaisesRegex(ValueError, '标签已改变'):
            ship.release(dict(tag_name='v2.6.3'), 7, propagating=True)
        sleep.assert_not_called()

    @patch('ship.time.sleep')
    def test_resume_pins_assets_from_first_read(self, sleep):
        self.fail_upload = ZIP+'.sha256'
        with self.assertRaises(OSError):
            self.ship()
        self.fail_upload = None
        count = 0
        def lag(path, *args, **kwargs):
            nonlocal count
            rows = self.api(path, *args, **kwargs)
            if path.startswith('releases?'):
                count += 1
                if count in (2,3):
                    return [dict(rows[0], assets=[])]
            return rows
        ship.api.side_effect = lag
        self.ship()
        self.assertEqual(sleep.call_count, 2)
        self.assertEqual(self.writes, ['draft', ZIP, ZIP+'.sha256', 'publish', 'delete'])

    @patch('ship.time.sleep')
    def test_first_public_reply_must_keep_draft_asset_ids(self, sleep):
        def changed(path, *args, **kwargs):
            rows = self.api(path, *args, **kwargs)
            if path.startswith('releases?') and 'publish' in self.writes:
                files = rows[0]['assets']
                return [dict(rows[0], assets=[dict(files[0], id=88), files[1]])]
            return rows
        ship.api.side_effect = changed
        with self.assertRaisesRegex(ValueError, '公开附件 ID 已改变'):
            self.ship()
        self.assertEqual(self.writes, ['draft', ZIP, ZIP+'.sha256', 'publish'])
        self.assertIn(REF, self.refs)
        sleep.assert_not_called()

    @patch('ship.time.sleep')
    def test_stale_asset_list_cannot_repeat_an_upload(self, sleep):
        def stale(path, *args, **kwargs):
            result = self.api(path, *args, **kwargs)
            if path.startswith('releases?') and self.content:
                return [dict(result[0], assets=[])]
            return result
        ship.api.side_effect = stale
        with self.assertRaisesRegex(ValueError, '尚未同步'):
            self.ship()
        self.assertEqual(self.writes, ['draft', ZIP])

    def test_public_download_must_match_before_delete(self):
        self.corrupt = True
        with self.assertRaisesRegex(ValueError, '公开附件'):
            self.ship()
        self.assertIn(REF, self.refs)
        self.corrupt = False
        self.ship()
        self.assertEqual(self.writes.count('publish'), 1)

    def test_protected_pr_and_active_checks_keep_branch(self):
        self.base_version = '2.6.3'
        for attr, value in [('protected',True), ('busy',True), ('pr','base='), ('pr','head=')]:
            with patch.object(self, attr, value), self.assertRaises(ValueError):
                self.ship()
        self.assertFalse(self.writes)

    def test_tag_peeling_and_drift(self):
        for ref in [ship.MAIN, REF, TAG]:
            with patch.dict(self.refs, {ref: BASE}), self.assertRaises(ValueError):
                self.ship()
        self.assertFalse(self.writes)
        self.refs.update({TAG: BASE, TAG+'^{}': SHA})
        ship.snapshot(SHA, 'v2.6.3', published=True)

    def test_no_automatic_takeover(self):
        self.fail_upload = ZIP
        with self.assertRaises(OSError):
            self.ship()
        self.fail_upload = None
        for changes in [dict(prerelease=True), dict(target_commitish=BASE), dict(author=dict(login='other')),
                        dict(body='edited'), dict(tag_name='v3.0.0', draft=False)]:
            with patch.dict(self.releases[0], changes), self.assertRaises(ValueError):
                self.ship()
        self.assertEqual(self.writes, ['draft'])

    @patch('ship.time.sleep')
    def test_only_read_retries_for_old_latest_and_transient_404(self, sleep):
        old = ('200 '+ship.WEB+'/releases/tag/v2.6.2').encode()
        pending = ship.sp.CalledProcessError(22, ['curl'], output=b'404 temporary')
        self.stub(ship, 'curl', side_effect=[old, pending, ('200 '+ship.WEB+'/releases/tag/v2.6.3').encode()])
        ship.download(ship.WEB+'/releases/latest', os.devnull, ship.WEB+'/releases/tag/v2.6.3')
        self.assertEqual(sleep.call_count, 2)
        ship.curl.side_effect = [b'200 https://other.invalid/']
        with self.assertRaisesRegex(ValueError, '地址冲突'):
            ship.download(ship.WEB+'/releases/latest', os.devnull, ship.WEB+'/releases/tag/v2.6.3')
        ship.curl.side_effect = [ship.sp.CalledProcessError(22, ['curl'], output=b'403 forbidden')]
        with self.assertRaises(ship.sp.CalledProcessError):
            ship.download(ship.WEB+'/releases/latest', os.devnull, ship.WEB+'/releases/tag/v2.6.3')
        self.assertFalse(self.writes)

    @patch('ship.time.sleep')
    def test_latest_api_delay_never_republishes(self, sleep):
        def delayed(path, *args, **kwargs):
            if path == 'releases/latest' and not sleep.called:
                return dict(id=5, tag_name='v2.6.2')
            return self.api(path, *args, **kwargs)
        ship.api.side_effect = delayed
        self.ship()
        sleep.assert_called_once()
        self.assertEqual(self.writes, ['draft', ZIP, ZIP+'.sha256', 'publish', 'delete'])

    def test_scope_and_notes(self):
        self.base_version = '2.6.4'
        with self.assertRaisesRegex(ValueError, '版本回退'):
            self.ship()
        self.base_version = '2.6.2'
        (self.tmp/'docs/releases/v2.6.3.md').unlink()
        with self.assertRaisesRegex(ValueError, '缺少本版说明'):
            self.ship()
        with self.assertRaises(ValueError):
            ship.notes('2.6.3','2026-12-30', TEXT.replace('{commit}', 'main'), SHA)
        self.assertFalse(self.writes)

    def test_only_trusted_event_or_explicit_resume(self):
        for key, value in [('GITHUB_EVENT_NAME','pull_request'), ('GITHUB_REF','refs/heads/topic'),
                           ('GITHUB_REPOSITORY','fork/repo'), ('GITHUB_SHA', BASE)]:
            with self.assertRaises(ValueError):
                ship.identity({**self.env, key:value}, self.event, SHA, [BASE])
        dispatch = dict(self.env, GITHUB_EVENT_NAME='workflow_dispatch')
        ship.identity(dispatch, dict(inputs=dict(sha=SHA)), SHA, [BASE])
        for sha in (BASE, SHA[:7]):
            with self.assertRaises(ValueError):
                ship.identity(dispatch, dict(inputs=dict(sha=sha)), SHA, [BASE])
        with self.assertRaises(ValueError):
            ship.identity(self.env, dict(self.event, forced=True), SHA, [BASE])

    def test_checks_bound_to_head_event_branch_and_result(self):
        for values in [dict(head_sha=BASE), dict(head_branch='main'), dict(path='other.yml'),
                       dict(event='workflow_dispatch'), dict(updated_at='4'), dict(conclusion='failure')]:
            with patch.dict(self.runs[0], values), self.assertRaises(ValueError):
                ship.evidence(self.runs, SHA)
        self.assertIsNone(ship.evidence(self.runs[:2], SHA))
        with self.assertRaises(ValueError):
            ship.evidence(self.runs+[dict(self.runs[1], id=99, conclusion='cancelled')], SHA)
        with patch.dict(self.runs[2], conclusion='failure'), self.assertRaises(ValueError):
            self.ship()
        self.assertFalse(self.writes)


if __name__ == '__main__':
    unittest.main()
