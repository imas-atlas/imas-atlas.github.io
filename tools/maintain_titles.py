"""Rebuild and check search resources. Run from the site root with Playwright installed."""
from pathlib import Path
import argparse
import json
import os
import subprocess
import sys

SITE = Path(__file__).resolve().parents[1]


def run(*args,**env):
    subprocess.run([str(a) for a in args],cwd=SITE,check=True,
                   env={**os.environ,'SITE':'',**env})


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('review',type=Path,help='Working directory outside the published site')
    p.add_argument('--write',action='store_true',help='Regenerate the reviewed title bundle')
    p.add_argument('--reviewed',action='store_true',help='Confirm the reviewed collision changes')
    a=p.parse_args()
    out=a.review.resolve()
    if SITE==out or SITE in out.parents:
        p.error('Choose a folder outside the site to keep temporary data out of the release')
    if a.reviewed and not a.write:
        p.error('--reviewed must be used with --write')
    out.mkdir(parents=True,exist_ok=True)
    catalog=out/'catalog.json'
    run('node','tools/song_catalog.cjs',catalog)
    old={row[0] for f in sorted(SITE.glob('data/titles[0-9][0-9].js'))
         for chunk in [json.loads(f.read_text().splitlines()[1].split('=',1)[1].rstrip(';'))]
         if isinstance(chunk,list) for row in chunk}
    rows=json.loads(catalog.read_text())
    current={r['key'] for r in rows}
    queue={'new':[[r['key'],r['brand'],r['name'],r['url']] for r in rows if r['key'] not in old],
           'retired':sorted(old-current)}
    (out/'changes-to-review.json').write_text(json.dumps(queue,ensure_ascii=False,indent=2)+'\n')
    print('New keys:',len(queue['new']),'retired:',len(queue['retired']),flush=True)
    py=sys.executable
    run(py,'tools/alias_readings.py',catalog,out/'readings.json')
    run(py,'tools/alias_chinese.py','--catalog',catalog,'--out',out/'chinese.json')
    run(py,'tools/alias_intl.py',catalog,out/'intl.json')
    flags=(['--write'] if a.write else [])+(['--reviewed'] if a.reviewed else [])
    run(py,'tools/build_titles.py',out,'--audit',out,*flags)
    run('node','tools/check_titles.cjs',REPORT=str(out/'reverse-check.json'))


if __name__=='__main__':
    main()
