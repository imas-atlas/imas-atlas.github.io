"""Fail-closed checks for local evidence and the separately authorized remote step."""
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
import alias_chinese
import atlas


class Gate(unittest.TestCase):
    def test_review(self):
        state = dict(tree='t',base='b')
        form = dict(state, report='r',review={k:dict(status='PASS',evidence='e') for k in atlas.REVIEWS})
        atlas.manual(form,state,'r','site')
        for change in (dict(tree='v'),dict(base='other'),dict(report='edit')):
            with self.assertRaises(ValueError):
                atlas.manual({**form,**change},state,'r','site')
        for k in atlas.REVIEWS:
            for bad in ('PENDING','REVIEW','FAIL','BLOCKED','N/A'):
                with self.assertRaises(ValueError):
                    atlas.manual(dict(form,review={**form['review'],k:dict(status=bad,evidence='e')}),state,'r','site')
        form['review']['authorization']['evidence']=' '
        with self.assertRaises(ValueError):
            atlas.manual(form,state,'r','site')

    def test_remote(self):
        sha='c'*40
        state=dict(tree='t',base='b',parents=['b'])
        branch='release-verify/'+sha
        wf=dict(head_sha=sha,head_branch=branch,id=1,html_url=atlas.REPO+'/actions/runs/1',
                event='push',name='Atlas verification',status='completed',conclusion='success')
        refs={'refs/heads/main':'b','refs/heads/'+branch:sha}
        def verify(w=wf,r=refs,tree='t',parents=None):
            atlas.remote_proof(state,sha,w,r,tree,['b'] if parents is None else parents)
        verify()
        for change in (dict(head_sha='x'),dict(head_branch='main'),dict(conclusion='failure'),
                       dict(event='pull_request'),dict(status='queued'),dict(html_url='other')):
            with self.assertRaises(ValueError):
                verify({**wf,**change})
        for ref in refs:
            with self.assertRaises(ValueError):
                verify(r={**refs,ref:'moved'})
        with self.assertRaises(ValueError):
            verify(tree='different')
        with self.assertRaises(ValueError):
            verify(parents=['a','b'])

    def test_coverage(self):
        with patch.dict(os.environ, WIDTHS='390', PYTHONOPTIMIZE='1', QUICK='1', SITE='x'):
            self.assertFalse(set(atlas.clean_env()) & {'WIDTHS','PYTHONOPTIMIZE','QUICK','SITE'})
        with tempfile.TemporaryDirectory() as d:
            dest=Path(d)
            for log in ('','390 statement OK','390 statement OK\n1440 statement OK'):
                with self.assertRaises(ValueError):
                    atlas.count('interface251',log,dest,'ci','')
            (dest/'visual').mkdir()
            atlas.save(dest/'visual/index.json',dict(captures=[],failures=[]))
            with self.assertRaises(ValueError):
                atlas.captures(dest,True)
            for mode in atlas.MODES:
                jobs = dict(atlas.commands(mode,'HEAD',dest))
                self.assertTrue({'documents','preservation','fonts','queue','readme','visual'} <= jobs.keys())
                self.assertEqual(mode=='site','release' in jobs)
                self.assertEqual(mode!='site','--quick' in jobs['visual'])


class CommunityTitles(unittest.TestCase):
    def test_source_ledger(self):
        catalog = [dict(i=0, key='b', name='Beta', brand='ml'),
                   dict(i=1, key='a', name='Alpha', brand='cg')]
        row = dict(key='a', title='Alpha', brand='cg', kind='fan', alias='ABC',
                   url='https://wiki.biligame.com/imascg/Alpha',
                   other='https://columbia.jp/idolmaster/COCC-12345.html',
                   proof='条目别名栏并列原题与简称。', checked='2026-01-01')
        with tempfile.TemporaryDirectory() as tmp, patch.object(alias_chinese, 'ROOT', Path(tmp)):
            folder = Path(tmp)
            (folder/'sources.json').write_text('{}')
            (folder/'cg.tsv').write_text('\t'.join(alias_chinese.HEADER)
                + '\na\tAlpha\tcg\tfan\told\t@123\tAlpha\tAlpha\n')
            file = folder/'community.json'

            def read(items):
                file.write_text(json.dumps(items))
                return alias_chinese.collect(catalog)

            other = dict(row, key='b', title='Beta', brand='ml', other='',
                         url='https://gamerch.com/imasml-theater/471485')
            self.assertEqual(read([row, other]), [
                [0,'fan','ABC',other['url']], [1,'fan','ABC',row['url']],
                [1,'fan','old','https://zh.moegirl.org.cn/index.php?curid=123']])
            for change in (
                dict(key='b'), dict(title='alpha'), dict(brand='ml'), dict(kind='zhOfficial'),
                dict(extra=True), dict(alias='ＯＬＤ'), dict(alias='ALPHA'), dict(alias='a\u200bb'),
                dict(alias='<script>'), dict(alias='!?'), dict(proof=' '), dict(proof=None),
                dict(checked='2026-02-29'), dict(checked='9999-12-31'), dict(url=row['other']),
                dict(url='http://note.com/article'), dict(url='https://note.com.example/article'),
                dict(url='https://user@note.com/article'), dict(url='https://note.com/%0d'),
                dict(other='https://note.com/'), dict(other=row['url']+'#same'),
                dict(url='https://bgm.tv/ep/123', other='https://bangumi.tv/ep/123'),
                dict(other='https://note.com/article?redirect=other'),
            ):
                with self.subTest(change=change), self.assertRaises(ValueError):
                    read([dict(row, **change)])
            missing = row.copy()
            del missing['other']
            for items in ([], row, [row, dict(row, alias='ＡＢＣ')], [missing]):
                with self.assertRaises(ValueError):
                    read(items)
            file.write_text('[{"key":"b",' + json.dumps(row)[1:] + ']')
            with self.assertRaises(ValueError):
                alias_chinese.collect(catalog)


if __name__=='__main__':
    unittest.main()
