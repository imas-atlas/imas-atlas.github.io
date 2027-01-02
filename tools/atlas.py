"""Local iM@S Atlas verification. Never pushes, tags, uploads or accepts a change."""
import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import platform
import re
import subprocess as sp
import sys
import time

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
MODES = ('docs', 'ci', 'site')
DEV = ('check', 'test')
PRIMARY = 'home map relations song live calendar profile search works episode starlit links'.split()
EXTRA = 'offices schools intro history terms staff other org real creators gallery author'.split()
SCREENS = dict(desktop=1440, mobile=390, tablet=768, compact=320, landscape=844, wide=1920)
REVIEWS = ('scope', 'sources', 'fairness', 'desktop', 'phone', 'tablet', 'screenshots',
           'offline', 'independent', 'authorization')
REPO = 'https://github.com/imas-atlas/imas-atlas.github.io'


def require(ok, why):
    if not ok:
        raise ValueError(why)


def load(p):
    return json.loads(p.read_text(encoding='utf8'))


def save(p, data):
    temp = p.with_suffix('.part')
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
    temp.replace(p)


def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def run(*cmd):
    return sp.check_output(cmd, cwd=ROOT, text=True).strip()


def git(*args):
    return run('git', *args)


def resolve(ref):
    return git('rev-parse', '--verify', '--end-of-options', ref+'^{commit}')


def identity(base):
    head = resolve('HEAD')
    git('merge-base', '--is-ancestor', base, head)
    return dict(base=base, head=head, tree=git('rev-parse', 'HEAD^{tree}'),
                parents=git('show', '-s', '--format=%P', head).split(),
                clean=not git('status', '--porcelain', '--untracked-files=all'),
                version=load(ROOT/'UPDATE-STATUS.json')['version'])


def clean_env():
    env = os.environ.copy()
    for name in 'PYTHONOPTIMIZE WIDTHS QUICK FAST GALLERY_ONLY REPORT SHOTS FULL_READING SITE TEST_PROXY'.split():
        env.pop(name, None)
    env['NODE_PATH'] = os.pathsep.join(filter(None, (str(ROOT/'tools/qa/node_modules'), env.get('NODE_PATH'))))
    env['PYTHONDONTWRITEBYTECODE'] = '1'
    return env


def commands(mode, base, out, exceptions=None):
    """Keep development feedback separate from the three acceptance modes."""
    flags = ['--docs-base', base] if mode == 'docs' else []
    yield 'documents', ['python3','tools/project_docs.py','--check',*flags]
    yield 'snapshot', ['python3','tools/maintain.py','check']
    if mode not in DEV and load(ROOT/'UPDATE-STATUS.json')['version'] != json.loads(git('show',base+':UPDATE-STATUS.json'))['version']:
        yield 'release-notes', ['python3','tools/ship.py','--check-notes',base]
    yield 'fonts', ['python3','tools/check_fonts.py']
    yield 'layout', ['python3','tools/check_layout.py']
    yield 'works-data', ['python3','tools/check_works.py']
    yield 'store-icons', ['node','tools/test_store_icons.cjs']
    yield 'reading-data', ['python3','tools/reading.py','--check','--base',base]
    for name in ('preservation','acceptance','evidence','scope','atlas','ship','works271'):
        yield 'test-'+name, ['python3','tools/test_'+name+'.py']
    default = ROOT/'reviews/corrections'/(base+'.json')
    options = ['--exceptions',str(exceptions or default)] if exceptions or default.exists() else []
    yield 'preservation', ['python3','tools/check_preservation.py','--base',base,
                           '--json',str(out/'preservation.json'),*options]
    queue = ['--base',base] if git('ls-tree',base,'--','reviews/idols.json') else []
    yield 'queue', ['node','tools/review_queue.cjs',*queue]
    if mode in DEV:
        return
    yield 'readme', ['node','tools/check_readme.cjs',str(out/'readme')]
    if mode == 'site':
        yield 'release', ['bash','tools/acceptance.sh',str(out/'release')]
        yield 'works', ['node','tools/works.cjs',str(out/'release')]
    else:
        yield 'works', ['node','tools/works.cjs']
        yield 'credits', ['python3','tools/audit_versions.py']
        for key in ('shows/check','songs252','live252','calendar/check','site_media','check_atlas','interface251','reading'):
            widths = ['390','768','1440'] if key in ('interface251','reading') else []
            yield key.replace('/','-'), ['node','tools/'+key+'.cjs',*widths]
    yield 'works271', ['node','tools/works271.cjs',*([str(out/'release'),str(out/'catalog')] if mode=='site' else [])]
    yield 'visual', ['node','tools/visual_baseline.cjs','--output',str(out/'visual'),'--check',
                     *([] if mode=='site' else ['--quick'])]


def captures(out, full):
    folder = out/'visual'
    manifest = load(folder/'index.json')
    expected = {f'{key}-{name}.png':width for name,width in SCREENS.items()
                if full or name in ('desktop','mobile')
                for key in (PRIMARY+EXTRA if full and name in ('desktop','mobile') else PRIMARY)}
    items = manifest['captures']
    require(not manifest['failures'] and len(items)==len(expected) and
            {i['filename']:i['width'] for i in items}==expected, '视觉场景缺失或重复')
    for i in items:
        require(i['sha256']==digest(folder/i['filename']), '截图已改变 '+i['filename'])
    return len(items)


def count(name, log, out, mode, base):
    require(log.strip(),name+' 未产生执行记录')
    if name=='visual':
        size = captures(out, mode=='site')
        require(f'Compared {len(PRIMARY)*2} references' in log and f'{size} captures in ' in log, '缺少视觉比较')
        return size
    if name=='works271':
        modes=['site','offline'] if mode=='site' else ['site']
        expected={(m,lang,str(w)) for m in modes for lang in ('hans','hant')
                  for w in (320,375,390,430,565,566,700,701,768,844,900,901,1024,1150,1151,1440)}
        require({tuple(line.split()[:3]) for line in log.splitlines() if line.endswith(' cards OK')}==expected,
                '缺少分季检索或卡片尺寸检查')
        for label in modes:
            perf=json.loads(next(x.split(' performance ')[1] for x in log.splitlines() if x.startswith(label+' performance ')))
            require(perf['coldMs']>0 and perf['sampledPeakHeap']>0 and len(perf['switchMs'])==10 and len(perf['scrollMs'])==30,'缺少性能记录')
        return len(expected)
    if name=='works':
        variants=['site','offline'] if mode=='site' else ['site']
        expected={(v,str(w)) for v in variants for w in (320,390,768,1440)}
        passed={tuple(line.split()[:2]) for line in log.splitlines() if line.endswith(' OK')}
        require(passed==expected,'作品库跨端检查不全')
        return len(expected)
    if name=='release':
        sub = load(out/'release/results.json')
        require(sub['status']=='PASS' and sub['tasks'] and
                all(t['status']=='PASS' and t['checks']>0 for t in sub['tasks']), '完整验收未完成')
        return len(sub['tasks'])
    if name=='readme':
        for w in (320,390,768,1440):
            for stage in ('open','closed'):
                require(f'README {w} {stage}' in log and
                        (out/f'readme/{w}-{stage}.png').stat().st_size, '仓库首页截图不全')
        return 8
    if name in ('interface251','reading','check_atlas'):
        widths = [390,768,1440] if name!='check_atlas' else [390,1440,320,844,768]
        suffix = {'interface251':'statement OK','reading':'script, ZIP OK','check_atlas':'profile share OK'}[name]
        require(all(re.search(rf'^{w} .*{suffix}$',log,re.M) for w in widths), name+' 视口缺失')
        return len(widths)
    if name.startswith('test-'):
        n = re.search(r'Ran ([1-9]\d*) tests? in',log)
        require(n and re.search('^OK$',log,re.M),name+' 测试未执行或被跳过')
        return int(n[1])
    if name=='preservation':
        data = load(out/'preservation.json')
        require(data['base']==base and data['pending']==0, '仍有待解释差异')
    return 1


def report(out, data):
    save(out/'report.json',data)
    lines = ['# 本地检查 '+data['mode']+' · '+data['status'],'',
             '基准 '+data['base'],'','候选 '+data['head'],'','文件树 '+data['tree'],'',
             '耗时 '+str(data['seconds'])+' 秒。仅记录自动检查，发布前仍需核实证据与远端。','',
             '|检查|状态|完成数|秒|记录|','|---|---|---:|---:|---|']
    for t in data['steps']:
        lines.append('|{id}|{status}|{count}|{seconds}|{log}|'.format(**t))
    if data['mode']=='site' and (out/'release/results.json').exists():
        lines.extend(['','[逐项命令、宽度、检查数与 ZIP 校验值](release/results.json)'])
        tasks=load(out/'release/results.json')['tasks']
        lines.extend(['','耗时最长的五项可能并行执行，耗时不能直接相加。',''])
        for t in sorted(tasks,key=lambda t:t['seconds'] or 0,reverse=True)[:5]:
            lines.append(f"- [{t['id']}](release/{t['log']}) · {t['status']} · {t['seconds']} 秒")
    if data.get('error'):
        lines.extend(['', data['error']])
    (out/'report.md').write_text('\n'.join(lines)+'\n',encoding='utf8')


def verify(mode, base, out, exceptions=None):
    require(not out.is_relative_to(ROOT),'请把报告放在仓库外')
    out.mkdir(exist_ok=True,parents=True)
    require(not any(out.iterdir()), '报告目录必须为空')
    start = time.monotonic()
    env = clean_env()
    state = identity(base)
    rows = [dict(id=k,argv=v,log=k+'.log',count=0,status='PENDING',seconds=0)
            for k,v in commands(mode,base,out,exceptions)]
    data = dict(**state, mode=mode, status='PENDING', steps=rows, seconds=0,
                start=dt.datetime.now(dt.timezone.utc).isoformat(), platform=platform.platform(),
                python=platform.python_version(),node=run('node','-v'),cpu=os.cpu_count(),
                externalExceptions=str(exceptions) if exceptions else None)
    report(out,data)
    try:
        for t in rows:
            then = time.monotonic()
            t['status']='RUNNING'
            report(out,data)
            print('START', t['id'],flush=True)
            path = out/t['log']
            with path.open('x') as log:
                result=sp.run(t['argv'],cwd=ROOT,env=env,stdout=log,stderr=sp.STDOUT)
            t.update(seconds=round(time.monotonic()-then,3),sha256=digest(path))
            body=path.read_text(encoding='utf8',errors='replace')
            print(body[-3000:],flush=True)
            require(result.returncode==0,t['id']+' 失败，详见 '+t['log'])
            t.update(count=count(t['id'], body,out,mode,base),status='PASS')
            data['seconds']=round(time.monotonic()-start,2)
            report(out,data)
        require(identity(base)==state,'验收时提交或工作区状态发生变化')
        if mode=='site':
            data['releaseDigest']=digest(out/'release/results.json')
        data['status']='PASS'
    except BaseException as exc:
        data['status']='BLOCKED' if isinstance(exc,(OSError,KeyboardInterrupt)) else 'FAIL'
        data['error']=str(exc) or type(exc).__name__
        if t['status']=='RUNNING':
            t['status']=data['status']
            t['seconds']=round(time.monotonic()-then,3)
        for row in rows:
            if row['status']=='PENDING':
                row['status']='BLOCKED'
        raise
    finally:
        data['seconds']=round(time.monotonic()-start,2)
        report(out,data)
    if mode in ('docs','site'):
        save(out/'review.json',dict(base=base,tree=state['tree'],report=digest(out/'report.json'),
                                    review={k:dict(status='PENDING',evidence='') for k in REVIEWS}))
    print('已完成',mode,'自动检查，继续审阅',out/'report.md')


def manual(form, state, report_hash, mode):
    require((form['base'],form['tree'],form['report']) ==
            (state['base'],state['tree'],report_hash),'人工审阅与候选或报告不一致')
    for key in REVIEWS:
        entry=form['review'][key]
        allowed=['PASS']
        if mode=='docs' and key in ('offline','sources'):
            allowed.append('N/A')
        require(entry['status'] in allowed and isinstance(entry['evidence'],str)
                and entry['evidence'].strip(), '待人工核实 '+key)


def inspect(out, base, mode):
    state=identity(base)
    data=load(out/'report.json')
    require(state['clean'] and all(data[k]==v for k,v in state.items()),'工作区或候选已变')
    require(data['mode']==mode and data['status']=='PASS' and not data['externalExceptions'],
            '正式候选需对应模式的成功记录，纠错依据须随仓库一起提交')
    expected=list(commands(mode,base,out))
    require(len(data['steps'])==len(expected),'缺少检查')
    for t,(k,cmd) in zip(data['steps'], expected):
        path=out/(k+'.log')
        require(t['id']==k and t['argv']==cmd and t['status']=='PASS'
                and t['sha256']==digest(path) and t['count']==count(k,path.read_text(),out,mode,base)>0,
                '任务或日志证据不符 '+k)
    if mode=='site':
        require(digest(out/'release/results.json')==data['releaseDigest'],'详细结果有变')
        sp.run(['python3','tools/acceptance.py','--check',str(out/'release')],check=True)
    manual(load(out/'review.json'),state,digest(out/'report.json'),mode)
    return state


def remote_proof(state, candidate, workflow, refs, commit_tree, parents):
    branch='release-verify/'+candidate
    require(re.fullmatch('[0-9a-f]{40}',candidate) and parents==state['parents']
            and state['tree']==commit_tree,'远端父提交或文件树不一致')
    require(refs.get('refs/heads/main')==state['base'] and refs.get('refs/heads/'+branch)==candidate,
            '主分支或候选分支有变')
    require(workflow['head_sha']==candidate and workflow['head_branch']==branch
            and workflow['status']=='completed' and workflow['conclusion']=='success'
            and workflow['event']=='push' and workflow['name']=='Atlas verification'
            and workflow['html_url']==REPO+'/actions/runs/'+str(workflow['id']),
            '缺少本轮候选的成功 Actions 记录')


def gate(args):
    base=resolve(args.base)
    state=inspect(args.out.resolve(),base,args.mode)
    require(state['parents']==[base], '仅支持直接基于本轮基准的单一候选提交')
    if args.mode=='docs':
        files=git('diff','--name-only',base,'HEAD').splitlines()
        if any(n.startswith(('tools/','.github/workflows/')) and not n.endswith('.md') for n in files):
            require(args.full,'验证工具或工作流变更还需 --full 完整 site 报告')
            inspect(args.full.resolve(),base,'site')
    if args.remote:
        candidate=resolve(args.remote)
        require(args.workflow and candidate==args.remote,'请提供候选完整 SHA 和 --workflow 记录')
        refs = {ref:sha for sha,ref in (s.split() for s in git('ls-remote','--heads',REPO+'.git',
                'refs/heads/main','refs/heads/release-verify/'+candidate).splitlines())}
        remote_proof(state,candidate,load(args.workflow),refs,git('rev-parse',candidate+'^{tree}'),
                     git('show','-s','--format=%P',candidate).split())
        print('远端复查通过',candidate,'。写入前仍须核实用户授权和最新主分支。')
    else:
        require(not args.workflow,'请同时使用 --remote')
        print('本地候选复查通过。尚未校验远端，不能据此快进。')


def main():
    os.chdir(ROOT)
    if sys.argv[1:2] and sys.argv[1] in ('audit','handoff','package'):
        args=sys.argv[1:]
        cmd=['tools/package_offline.py',*args[1:]] if args[0]=='package' else ['tools/evidence.py',*args]
        return sp.call([sys.executable,*cmd])
    p=argparse.ArgumentParser(description=__doc__)
    subs=p.add_subparsers(dest='op', required=True)
    for name in ('status','doctor','audit','handoff','package'):
        subs.add_parser(name)
    plan=subs.add_parser('plan')
    plan.add_argument('mode',choices=MODES)
    plan.add_argument('base')
    for action in ('verify','check'):
        parser=subs.add_parser(action)
        if action=='verify':
            parser.add_argument('mode',choices=MODES)
        parser.add_argument('base')
        parser.add_argument('out',type=Path)
        parser.add_argument('exceptions',type=Path,nargs='?')
    targeted=subs.add_parser('test', help='仅用于开发排查，不能发布')
    targeted.add_argument('scope',choices=['titles','versions','layout'])
    targeted.add_argument('out',type=Path)
    release=subs.add_parser('release-check')
    release.add_argument('mode',choices=['site','docs'])
    release.add_argument('base')
    release.add_argument('out',type=Path)
    release.add_argument('--full',type=Path)
    release.add_argument('--remote')
    release.add_argument('--workflow',type=Path)
    a=p.parse_args()
    if a.op=='release-check':
        gate(a)
    elif a.op=='plan':
        target=Path('/REPORT')
        items=dict(commands(a.mode,resolve(a.base),target))
        if a.mode=='site':
            items['details']=json.loads(run(sys.executable,'tools/acceptance.py','--plan'))['tasks']
        print(json.dumps(items,ensure_ascii=False,indent=2))
    elif a.op=='test':
        out=a.out.resolve()
        require(not out.is_relative_to(ROOT),'请选择站外目录')
        out.mkdir(parents=True,exist_ok=True)
        require(not any(out.iterdir()),'目录需为空')
        cmd={'titles':['maintain_titles.py',str(out/'titles')], 'versions':['audit_versions.py'],
             'layout':['check_layout.py']}[a.scope]
        with (out/'development.log').open('x') as log:
            sp.run(['python3','tools/'+cmd[0],*cmd[1:]],env=clean_env(),stdout=log,stderr=sp.STDOUT,check=True)
        print('仅完成专项检查',a.scope)
    elif a.op in ('verify','check'):
        verify(getattr(a,'mode','check'),resolve(a.base),a.out.resolve(),a.exceptions)
    else:
        print(json.dumps(identity(resolve('HEAD')),ensure_ascii=False,indent=2))
        if a.op=='doctor':
            print(platform.platform(),platform.python_version(), run('node','-v'),run('git','--version'))
            import PIL, fontTools
            print('Pillow',PIL.__version__,'fonttools',fontTools.__version__)
            sp.run(['node','-e',"""const {chromium}=require('playwright'); require('sharp');require('marked');
            (async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
            console.log('Chromium',b.version());await b.close()})()"""],check=True,env=clean_env())
    return 0


if __name__=='__main__':
    try:
        sys.exit(main())
    except (ValueError,KeyError,TypeError,OSError,sp.CalledProcessError) as e:
        sys.exit('BLOCKED '+str(e))
