"""Fast guard tests. --benchmark measures only seven unchanged suites, never a release."""
import contextlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest
from unittest.mock import patch

import acceptance as qa


class TestAcceptance(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.out = Path(tmp.name).resolve()
        (self.out/'logs').mkdir()
        self.tasks = qa.plan(self.out)
        self.by_id = {t['id']: t for t in self.tasks}

    def test_legacy_coverage(self):
        # Independent V1.2 floor, including non-default widths and resize order.
        short = [390,1440]
        four = [320,390,768,1440]
        five = [320,390,768,844,1440]
        groups = [
            ('maintain audit_versions site_media shows_check songs252 calendar_check '
             'maintain_titles check_gallery version_links package', []),
            ('live252', [390,844,760,761,768,1440,320,390]),
            ('check_gallery_touch', [390,730,844,320,360,430,768,390]),
            ('profiles390 offline_calendar_flows offline_title_flows', [390]),
            ('profiles1440', [1440]),
            ('navigation songs fair_guide', short),
            ('music251 fair_profiles reading', four),
            ('guide calendar_flows collection smoke profile23 search23 shows title_flows', five),
            ('check_atlas', [390,1440,320,844,768]),
            ('directory_links', [390,1440,320,844]),
            ('directory251', [320,390,760,761,768,1024,1440]),
            ('interface251', [320,390,760,761,768,844,1024,1440]),
            ('offline offline_reading', [390,768,1440]),
        ]
        for names, widths in groups:
            for name in names.split():
                self.assertEqual(self.by_id[name]['widths'], widths, name)
        self.assertEqual(self.by_id['reading']['env']['FULL_READING'], '1')
        self.assertEqual(self.by_id['interface251']['argv'][2:], list(map(str,self.by_id['interface251']['widths'])))
        self.assertEqual(self.by_id['directory_links']['env']['WIDTHS'], '390,1440,320,844')
        self.assertEqual(self.by_id['offline']['argv'][-1], str(self.out/qa.HTML))
        for name in ('offline_reading','offline_title_flows','offline_calendar_flows'):
            self.assertEqual(self.by_id[name]['env']['SITE'], (self.out/qa.HTML).as_uri())

    def test_atlas_scope(self):
        for suite in ('guide265','music265','cv265','features265'):
            for prefix in ('','offline_'):
                task = self.by_id[prefix+suite]
                expected = [390,768,1440] if prefix else [320,390,768,1440]
                if suite=='features265' and not prefix:
                    expected = [320,375,390,430,768,820,844,1024,1180,1280,1440,1920]
                self.assertEqual(task['widths'],expected)
                self.assertEqual(task['env'].get('SITE'),(self.out/qa.HTML).as_uri() if prefix else None)
                file = self.out/task['log']
                label = 'cast and profiles {"people":346}' if suite=='cv265' else suite
                rows = [f'{w} {label} OK\n' for w in expected]
                file.write_text(''.join(rows))
                self.assertEqual(qa.observations(task,self.out),len(rows))
                for invalid in (rows[:-1], rows+[rows[0]], rows[::-1],['390 skipped OK']):
                    file.write_text(''.join(invalid))
                    with self.assertRaises(ValueError):
                        qa.observations(task,self.out)

    def test_navigation_rounds(self):
        for mode, key in [('offline','offline_route_stability'), ('site','route_stability')]:
            task = self.by_id[key]
            self.assertEqual(task['widths'], [390,768,1440])
            self.assertEqual(task['rows'],30)
            self.assertEqual(task['argv'], ['node','tools/route_stability.cjs','390','768','1440'])
            self.assertEqual(task['env'].get('SITE'), (self.out/qa.HTML).as_uri() if mode=='offline' else None)
            log = self.out/task['log']
            lines = [f'{w} {mode} round {i} OK\n' for w in task['widths'] for i in range(1,31)]
            log.write_text(''.join(lines))
            self.assertEqual(qa.observations(task,self.out), 90)
            for extra in ['',lines[2],lines[0].replace(mode,'other'),lines[-1].replace('OK','FAIL')]:
                log.write_text(''.join(lines[:-1])+extra)
                with self.assertRaises(ValueError):
                    qa.observations(task,self.out)

    def test_dirty_env(self):
        dirty = dict(WIDTHS='390', GALLERY_ONLY='1', QUICK='1', FAST='1', SITE='wrong',
                     FULL_READING='0', REPORT='wrong', SHOTS='wrong', PYTHONOPTIMIZE='1')
        with patch.dict(os.environ,dirty):
            self.assertFalse(set(dirty).intersection(qa.child_env()))

    def test_alias_flows(self):
        for mode, name, widths in [('site', 'alias_flows', [320,390,768,1440]),
                                   ('offline', 'offline_alias_flows', [390,768,1440])]:
            task = self.by_id[name]
            self.assertEqual(task['widths'], widths)
            self.assertEqual(task['argv'], ['node','tools/alias_flows.cjs',*map(str,widths)])
            self.assertEqual(task['env'].get('SITE'), (self.out/qa.HTML).as_uri() if mode=='offline' else None)
            self.assertEqual((task['rows'], task['images']), (4,4))
            shots = self.out/name
            self.assertEqual(task['env']['SHOTS'], str(shots))
            shots.mkdir()
            lines = []
            for width in widths:
                for step in ('suggest','source','global','songs'):
                    lines.append(f'{width} {mode} {step} OK\n')
                    (shots/f'{width}-{step}.png').write_bytes(b'test')
            log = self.out/task['log']
            log.write_text(''.join(lines))
            self.assertEqual(qa.observations(task,self.out), len(lines))
            for bad in (lines[:-4], [*lines[:-1], '1440 unrelated OK\n'],
                        [line.replace('offline','site') if mode=='offline' else line.replace('site','offline')
                         for line in lines]):
                log.write_text(''.join(bad))
                with self.assertRaisesRegex(ValueError, '别名'):
                    qa.observations(task,self.out)
            log.write_text(''.join(lines))
            (shots/'390-source.png').rename(shots/'390-unrelated.png')
            with self.assertRaisesRegex(ValueError, '截图'):
                qa.observations(task,self.out)

    def test_community_reverse_coverage(self):
        task = self.by_id['maintain_titles']
        (self.out/task['log']).write_text('OK')
        report = self.out/'titles/reverse-check.json'
        report.parent.mkdir()
        works, aliases = qa.COUNTS['songKeys'], qa.COUNTS['titleAliases']
        data = dict(works=works, originals=works, aliases=aliases, queries=works+aliases, issues=[])
        count = len(qa.read(qa.ROOT/'tools/zh_titles/community.json'))
        report.write_text(json.dumps(dict(data, community=count)))
        self.assertEqual(qa.observations(task,self.out), works+aliases)
        report.write_text(json.dumps(dict(data, community=count-1)))
        with self.assertRaisesRegex(ValueError, '社区别名'):
            qa.observations(task,self.out)

    def test_missing_width_and_zero_checks(self):
        task = self.by_id['smoke']
        raw = self.out/task['log']
        for widths in ([],[390],[390,390,768,844,1440]):
            raw.write_text(''.join(f'{w} finished []\n' for w in widths))
            with self.assertRaises(ValueError):
                qa.observations(task,self.out)
        task = self.by_id['maintain_titles']
        (self.out/task['log']).write_text('OK')
        directory = self.out/'titles'
        directory.mkdir()
        (directory/'reverse-check.json').write_text(json.dumps(dict(works=0, originals=0, aliases=0, queries=0, issues=[])))
        with self.assertRaises(ValueError):
            qa.observations(task,self.out)

    def test_missing_screenshots(self):
        task = self.by_id['interface251']
        (self.out/task['log']).write_text(''.join(f'{w} example OK\n' for w in task['widths']))
        with self.assertRaisesRegex(ValueError,'截图'):
            qa.observations(task,self.out)

    def test_failure_preserves_log_and_blocks_queue(self):
        tasks = self.tasks[:2]
        tasks[0]['argv'] = [sys.executable, '-c', 'print("attempt"); raise SystemExit(7)']
        with open(os.devnull, 'w') as sink, contextlib.redirect_stdout(sink):
            self.assertFalse(qa.schedule(tasks,1,self.out,lambda: None))
        self.assertEqual([t['status'] for t in tasks], ['FAIL','BLOCKED'])
        self.assertEqual(tasks[0]['exit_code'],7)
        self.assertEqual((self.out/tasks[0]['log']).read_text(), 'attempt\n')
        self.assertFalse((self.out/tasks[1]['log']).exists())

    def test_incomplete_report(self):
        for tasks in (self.tasks[:-1], list(reversed(self.tasks))):
            with self.assertRaises(ValueError):
                qa.inspect_report(self.out, dict(status='PASS',version=qa.VERSION,jobs=3,tasks=tasks))

    def test_altered_package(self):
        z = self.out/qa.ZIP
        z.parent.mkdir()
        z.write_bytes(b'simulated altered ZIP')
        z.with_suffix('.zip.sha256').write_text(f'{"0"*64}  {z.name}\n')
        with self.assertRaisesRegex(ValueError,'ZIP'):
            qa.package_info(self.out)


def benchmark():
    def tree():
        def git(*args):
            return subprocess.check_output(['git',*args],cwd=qa.ROOT,text=True).strip()
        qa.require(not git('status','--porcelain'), '调度对照需干净的同一候选')
        return git('rev-parse','HEAD^{tree}')

    baseline = tree()
    names = 'maintain audit_versions site_media shows_check songs252 live252 calendar_check'.split()
    rows = []
    for jobs in (1,2,3):
        with tempfile.TemporaryDirectory() as d:
            out = Path(d).resolve()
            (out/'logs').mkdir()
            tasks = {t['id']:t for t in qa.plan(out)}
            sample = [tasks[name] for name in names]
            start = time.monotonic()
            with contextlib.redirect_stdout(sys.stderr):
                ok = qa.schedule(sample,jobs,out,lambda:None)
            elapsed = time.monotonic() - start
            if not ok:
                for t in sample:
                    if t['status'] == 'FAIL':
                        print((out/t['log']).read_text(),file=sys.stderr)
                raise SystemExit('调度对照失败')
            qa.require(tree() == baseline, '对照过程中候选有变')
            counts = {t['id']: t['checks'] for t in sample}
            qa.require(not rows or counts==rows[0]['checks'], '不同并发数下观察计数不符')
            rows.append(dict(jobs=jobs, seconds=round(elapsed,3), checks=counts))
    print(json.dumps(dict(tree=baseline, scope='benchmark-only', samples=rows), indent=2))


if __name__ == '__main__':
    if sys.argv[1:] == ['--benchmark']:
        benchmark()
    else:
        unittest.main()
