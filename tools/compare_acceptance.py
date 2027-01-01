"""Compare finished V1.3 and V1.4 site reports for the *same* website."""
import argparse
import json
from pathlib import Path
import sys
sys.dont_write_bytecode = True
import acceptance
from atlas import ROOT, git, captures, digest, load, require, resolve, run


def paired(old, new, base, current):
    prior = load(old/'report.json')
    require(prior['head'] != current['head'], '需要独立的旧工具提交')
    require(not git('diff','--name-only',base,prior['head'],'--','tools','.github'), '旧工具与基准不符')
    # Check index, data, assets, license inputs and every non-maintenance file,
    # including newly added files. Test code and repository-only guides may differ.
    from project_docs import maintenance_file
    changes = git('diff','--name-only','--no-renames',prior['head'],current['head']).splitlines()
    # The docs-only policy also protects anything named alias_*.
    # Compare the runner separately from alias data or generator sources.
    test_only = {'tools/alias_flows.cjs'}
    unexpected=[name for name in changes if not maintenance_file(name) and name not in test_only]
    require(not unexpected, '两边的网站输入或生成器有差异 '+str(unexpected))
    require(all(prior[k] == current[k] for k in ('platform','python','node','version')),
            '运行环境或网站版本不同')
    for directory, proof in ((old,prior),(new,current)):
        head = proof['head']
        require(proof['mode']=='site' and proof['status']=='PASS' and proof['base']==base
                and proof['clean'] and proof['parents']==[base] and not proof['externalExceptions']
                and git('show','-s','--format=%T %P',head) == proof['tree']+' '+base,
                '需同一基准的独立干净报告')
        require(digest(directory/'release/results.json') == proof['releaseDigest'],'详细记录变化')
        for step in proof['steps']:
            require(step['status']=='PASS' and step['count']>0 and
                    step['sha256']==digest(directory/step['log']), '步骤或日志有异常 '+step['id'])
    before = load(old/'release/results.json')
    after = load(new/'release/results.json')
    acceptance.inspect_report(new/'release',after)
    require(before['status']=='PASS' and before['version']==after['version'] and
            acceptance.package_info(old/'release')==before['package']==after['package'],
            '旧版检查或离线 ZIP、HTML、校验值不一致')
    def by_name(rows):
        lookup={row['id']:row for row in rows}
        require(len(lookup)==len(rows), '有重复任务')
        return lookup
    for key, task in by_name(prior['steps']).items():
        updated=by_name(current['steps'])[key]
        require(updated['count']>=task['count'], '顶层覆盖减少 '+key)
    earlier=by_name(before['tasks'])
    actual=by_name(after['tasks'])
    require(len(earlier)>=38 and {'route_stability','offline_route_stability'} <= actual.keys(),
            '缺旧版任务或地址切换回归')
    for key, t in earlier.items():
        updated = actual[key]
        require(t['status']=='PASS' and t['exit_code']==0 and t['error'] is None and
                t['log_sha256']==digest(old/'release'/t['log']) and
                t['artifacts']==acceptance.evidence(t,old/'release') and
                updated['checks']>=t['checks']==acceptance.observations(t,old/'release')>0,
                '旧版证据不全或覆盖减少 '+key)
        for field in ('widths','env','argv','images','rows'):
            require(json.dumps(t[field]).replace(str(old),str(new))==json.dumps(updated[field]),
                    '旧任务参数不同 '+key+' '+field)
    print(f"旧版 {len(earlier)} 项 {prior['seconds']} 秒，新版 {len(actual)} 项 {current['seconds']} 秒。")
    return after


def compare(old, new, base):
    # Require the original base, unchanged site bytes and an independent old run.
    require(old!=new and not any(p.is_relative_to(ROOT) for p in [old,new]), '需要独立的站外报告')
    run(sys.executable,'tools/project_docs.py','--check')
    report = load(new/'report.json')
    require(report['mode']=='site' and report['status']=='PASS' and report['base']==base
            and report['head']==resolve('HEAD') and report['clean'], '缺少本版完整报告')
    require(load(old/'preservation.json')==load(new/'preservation.json')==
            dict(base=base,changes=[],pending=0),'资料保护结果不一致')
    result = paired(old, new, base, report)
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
