"""Exercise maintenance-only checks against a disposable, local Git tree."""
import contextlib
import io
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
import project_docs as docs


class ScopeTest(unittest.TestCase):
    def test_scope(self):
        for name in ('tools/verify.sh', 'tools/qa/package-lock.json', 'tools/test_scope.py',
                     'docs/releases/example.md', '.github/workflows/verify.yml', 'tools/offline.cjs'):
            self.assertTrue(docs.maintenance_file(name), name)
        for name in ('index.html', 'data/catalog.js', 'release.js', 'UPDATE-STATUS.json',
                     'reviews/reading.json', 'reviews/songs.json', 'reviews/corrections/base.json',
                     'docs/visual-baseline/home-mobile.png', 'docs/visual-baseline/index.json',
                     'tools/OpenCC-LICENSE.md', 'docs/FONT-LICENSES.txt',
                     'tools/package_offline.py', 'tools/build_titles.py', 'tools/reading.py',
                     'tools/alias_new.py', 'tools/zh_titles/new.tsv', 'tools/maintain.py'):
            self.assertFalse(docs.maintenance_file(name), name)

    def test_local_tree(self):
        # Never let a caller's alternate index or Git worktree escape this fixture.
        env = {k:v for k,v in os.environ.items() if not k.startswith('GIT_')}
        with tempfile.TemporaryDirectory() as temp, patch.dict(os.environ, env, clear=True), \
                patch.object(docs, 'ROOT', Path(temp)), contextlib.redirect_stdout(io.StringIO()):
            docs.git('init','-q','--template=')
            guide, page = docs.ROOT/'HANDOFF.md', docs.ROOT/'index.html'
            guide.write_bytes(b'guide')
            page.write_bytes(b'site')
            docs.git('add','--force','.')
            docs.git('-c','user.name=scope','-c','user.email=scope@example.invalid',
                     '-c','core.hooksPath=/dev/null','commit','--no-gpg-sign','-qm','fixture')
            base = docs.git('rev-parse','HEAD').decode().strip()
            guide.write_bytes(b'maintenance')
            self.assertEqual(docs.docs_only(base), [])
            page.write_bytes(b'changed')
            docs.git('add','index.html')
            page.write_bytes(b'site')
            self.assertIn('维护范围外的更改 index.html', docs.docs_only(base))
            docs.git('add','index.html')
            docs.git('update-index','--assume-unchanged','index.html')
            page.write_bytes(b'edit')
            self.assertIn('字节不同 index.html', docs.docs_only(base))
            page.write_bytes(b'site')
            docs.git('rm','--cached','-q','HANDOFF.md')
            self.assertIn('维护范围外的更改 HANDOFF.md', docs.docs_only(base))


if __name__ == '__main__':
    unittest.main()
