"""Compare finished V1.2 and V1.3 site reports for the *same* website."""
import argparse
import json
from pathlib import Path
import sys
sys.dont_write_bytecode = True
import acceptance
from atlas import ROOT, captures, digest, load, require, resolve, run


def compare(old, new, base):
    # Require the original base, unchanged site bytes and an independent old run.
    require(old!=new and not any(p.is_relative_to(ROOT) for p in [old,new]), '需要独立的站外报告')
    run(sys.executable,'tools/project_docs.py','--check','--docs-base',base)
    report = load(new/'report.json')
    require(report['mode']=='site' and report['status']=='PASS' and report['base']==base
            and report['head']==resolve('HEAD') and report['clean'], '缺少本版完整报告')
    require(load(old/'preservation.json')==load(new/'preservation.json')==
            dict(base=base,changes=[],pending=0),'资料保护结果不一致')
    result = load(new/'release/results.json')
    acceptance.inspect_report(new/'release',result)
    require(digest(old/'release/offline.html')==result['package']['html_sha256'],'单文件内容不一致')
    for key in ('catalog','new-risks','collisions','changed','unmapped','evidence','reverse-check'):
        a,b=(load(p/'release/titles'/(key+'.json')) for p in (old,new))
        if key=='reverse-check':
            for r in (a,b):
                r.pop('ms',None)
        require(a==b,'曲库或命中结果不一致 '+key)
    def images(path):
        return {str(p.relative_to(path)) for p in path.rglob('*.png')}
    missing=images(old)-images(new)
    require(not missing,'遗漏截图 '+str(sorted(missing)))
    require(captures(old,True)==captures(new,True),'视觉视口变化')
    # Compare all new supplemental captures against the same-environment baseline.
    comparison=run(sys.executable,'tools/compare_visual.py',str(old/'visual'),str(new/'visual'))
    print(comparison)
    for width in (390,1440):
        name=f'release/art/profiles-{width}.json'
        a,b=(load(p/name) for p in (old,new))
        def counts(rows):
            return [(r['id'],r['art'],r['signatures'],r['issues']) for r in rows]
        require(counts(a)==counts(b),'逐人结果不一致 '+name)
    print(json.dumps(dict(oldScreens=len(images(old)),newScreens=len(images(new)),
              tasks=len(result['tasks']),queries=built_queries(new),html=result['package']['html_sha256'])))


def built_queries(p):
    return load(p/'release/titles/reverse-check.json')['queries']


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base')
    parser.add_argument('old',type=Path)
    parser.add_argument('new',type=Path)
    args=parser.parse_args()
    compare(args.old.resolve(),args.new.resolve(),resolve(args.base))
