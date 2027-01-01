"""Fail-closed checks for local evidence and the separately authorized remote step."""
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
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


if __name__=='__main__':
    unittest.main()
