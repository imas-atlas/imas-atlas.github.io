"""Run the full local release suites. There is deliberately no skip or retry flag."""
import argparse
import concurrent.futures as futures
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]
STATUS = json.loads((ROOT/'UPDATE-STATUS.json').read_text(encoding='utf8'))
VERSION = STATUS['version']
COUNTS = STATUS['snapshot']['counts']
STEM = f'iMAS-Atlas-V{VERSION}'
PACKAGE = Path('package')
HTML = PACKAGE/'extracted'/(STEM+'.html')
ZIP = PACKAGE/(STEM+'-offline.zip')
PAIR = [390, 1440]
FOUR = [320, 390, 768, 1440]
FIVE = [320, 390, 768, 844, 1440]
WIDE = [320, 390, 760, 761, 768, 844, 1024, 1440]
OFFLINE = [390, 768, 1440]
ALIAS_STEPS = ('suggest', 'source', 'global', 'songs')


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def read(path):
    return json.loads(path.read_text(encoding='utf8'))


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024*1024), b''):
            h.update(chunk)
    return h.hexdigest()


def plan(out):
    """Explicit inputs, width order and minimum observations for each suite.

    Some scripts resize one page or audit the whole data set on their first
    width. Only the independent profiles reports are split across workers.
    """
    tasks = []

    def add(key, script, widths=(), *, args=(), via='cli', rows=1, shots='', images=0, **env):
        cmd = ['python3' if script.endswith('.py') else 'node', 'tools/'+script, *map(str, args)]
        if via == 'cli':
            cmd.extend(map(str, widths))
        elif via == 'env':
            env['WIDTHS'] = ','.join(map(str, widths))
        else:
            require(via == 'internal', '未知视口参数')
        if shots:
            env['SHOTS'] = str(out/shots)
        tasks.append(dict(id=key, argv=cmd, env=env, widths=list(widths), rows=rows,
                          images=images, log=f'logs/{key}.log', status='PENDING',
                          seconds=None, checks=0, error=None))

    add('maintain', 'maintain.py', args=['check'])
    add('audit_versions', 'audit_versions.py')
    add('site_media', 'site_media.cjs')
    add('shows_check', 'shows/check.cjs')
    add('songs252', 'songs252.cjs')
    add('live252', 'live252.cjs', [390, 844, 760, 761, 768, 1440, 320, 390], via='internal')
    add('calendar_check', 'calendar/check.cjs')
    add('maintain_titles', 'maintain_titles.py', args=[out/'titles'])
    add('check_gallery', 'check_gallery.py')
    # package_offline runs build.py and byte-compares every extracted member.
    add('package', 'package_offline.py', args=[out/PACKAGE])
    for width in PAIR:
        add(f'profiles{width}', 'profiles.cjs', [width], via='env', REPORT=str(out/'art'))
    add('smoke', 'smoke.cjs', FIVE, shots='smoke')
    add('interface251', 'interface251.cjs', WIDE, shots='interface', images=9)
    add('calendar_flows', 'calendar/flows.cjs', FIVE, rows=3, shots='calendar', images=4)
    add('collection', 'collection.cjs', FIVE, rows=11, shots='collection', images=11)
    add('directory251', 'directory251.cjs', [320, 390, 760, 761, 768, 1024, 1440])
    add('reading', 'reading.cjs', FOUR, shots='reading', images=8, FULL_READING='1')
    add('profile23', 'profile23.cjs', FIVE, rows=9, shots='profile23')
    add('navigation', 'navigation.cjs', PAIR, rows=10)
    add('title_flows', 'title_flows.cjs', FIVE, rows=7, shots='title_flows', images=7)
    add('alias_flows', 'alias_flows.cjs', FOUR, rows=4, shots='alias_flows', images=4)
    add('search23', 'search23.cjs', FIVE, rows=7, shots='search23', images=7)
    add('songs', 'songs.cjs', PAIR, rows=11)
    add('fair_guide', 'fair_guide.cjs', PAIR, rows=3, via='env', shots='guide', images=3)
    add('shows', 'shows.cjs', FIVE, rows=6, shots='shows', images=6)
    add('directory_links', 'directory_links.cjs', [390, 1440, 320, 844], via='env', shots='directory', images=8)
    add('guide', 'guide.cjs', FIVE, rows=5, via='env')
    add('check_atlas', 'check_atlas.cjs', [390, 1440, 320, 844, 768], via='internal', shots='atlas', images=5)
    add('fair_profiles', 'fair_profiles.cjs', FOUR)
    add('music251', 'music251.cjs', FOUR)
    add('check_gallery_touch', 'check_gallery_touch.cjs', [390,730,844,320,360,430,768,390], via='internal')
    add('version_links', 'version_links.cjs')
    add('route_stability', 'route_stability.cjs', OFFLINE, rows=30)
    # Public workflows and the extracted single-file build exercise identical
    # identities and routes. The directory remains a separate online page.
    for key in ('guide265','cv265','music265','features265'):
        add(key,key+'.cjs', FOUR if key!='features265' else [320,375,390,430,768,820,844,1024,1180,1280,1440,1920])
    site = (out/HTML).as_uri()
    for key in ('guide265','cv265','music265','features265'):
        add('offline_'+key,key+'.cjs',OFFLINE,SITE=site)
    add('offline_title_flows', 'title_flows.cjs', [390], rows=7, SITE=site)
    add('offline_alias_flows', 'alias_flows.cjs', OFFLINE, rows=4, shots='offline_alias_flows', images=4, SITE=site)
    add('offline_calendar_flows', 'calendar/flows.cjs', [390], rows=3, SITE=site)
    add('offline_reading', 'reading.cjs', OFFLINE, SITE=site)
    add('offline_route_stability', 'route_stability.cjs', OFFLINE, rows=30, SITE=site)
    add('offline', 'offline.cjs', OFFLINE, via='internal', args=[out/HTML])
    require(len({t['id'] for t in tasks}) == len(tasks), '任务编号重复')
    return tasks


def package_info(out):
    z = out/ZIP
    archive_hash = digest(z)
    require(z.with_suffix('.zip.sha256').read_bytes() == f'{archive_hash}  {z.name}\n'.encode(),
            '离线 ZIP 校验文件不匹配')
    html_hash = digest(out/HTML)
    require(html_hash == digest(out/PACKAGE/'reference'/HTML.name), '离线 HTML 与本轮复建结果不符')
    return dict(zip=str(ZIP), sha256=archive_hash, bytes=z.stat().st_size,
                html=str(HTML), html_sha256=html_hash)


def gallery():
    def data(name):
        text = (ROOT/'data'/name).read_text(encoding='utf8')
        return json.loads(text.split('=', 1)[1].strip().rstrip(';'))
    images = {**data('gallery-data.js'), **data('people-data.js')['images']}
    return {k: sum(not f.get('previewOnly') for f in frames) for k, frames in images.items()}


def observations(t, out):
    """Count completed cases, not just launches or subprocess exit codes."""
    key, widths = t['id'], t['widths']
    body = (out/t['log']).read_text(encoding='utf8')
    require(body.strip(), f'{key} 无输出')
    c = COUNTS
    if key == 'package':
        p = package_info(out)
        require(f"{p['sha256']}  {ZIP.name} {p['bytes']} bytes" in body, '构建日志不符')
        return 1
    if key == 'maintain_titles':
        r = read(out/'titles/reverse-check.json')
        require(r['works'] == r['originals'] == c['songKeys'] and r['aliases'] == c['titleAliases']
                and r['queries'] == r['works'] + r['aliases'] > 0 and not r['issues'], '曲名反查未覆盖全库')
        require(r['community'] == len(read(ROOT/'tools/zh_titles/community.json')) > 0, '社区别名反查未覆盖全表')
        return r['queries']
    if key.startswith('profiles'):
        w, = widths
        rows = read(out/'art'/f'profiles-{w}.json')
        expected = gallery()
        require(len(rows) == len(expected) and {str(r['id']): r['art'] for r in rows} == expected
                and not any(r['issues'] for r in rows), '档案或立绘未全部验证')
        require(f"verified {w} {len(rows)} people {sum(expected.values())} art {c['signs']} signatures" in body
                and f'profiles {len(rows)} flags 0 []' in body, '逐人签名或档案计数不符')
        return len(rows)
    if key == 'live252':
        r = json.loads(body.split('Live ',1)[1])
        require(r['widths'] == widths and r['checks'] == len(r['cast'])*len(widths) > 0
                and r['shows'] == c['live'], 'Live 连续变宽检查缺失')
        return r['checks']
    if key == 'check_gallery_touch':
        require(f"Visited {json.dumps(widths, separators=(',', ':'))}" in body
                and 'handoff and refresh verified' in body, '图集触屏检查缺失')
        return len(widths)
    if key in ('shows_check','songs252','version_links'):
        r = json.loads(body)
        if key == 'shows_check':
            require(r['shows'] == c['live'] and r['checks'] > 0, '缺少公演检查')
            return r['checks']
        if key == 'songs252':
            require(r['tracks'] == c['track'] and r['groups'] == c['group'], '歌曲或组合检查不足')
            return r['tracks']
        require(r['works'] == c['songKeys'] and r['performances'] == c['stageSongs']
                and r['versions'] == c['track'] and not r['bad'], '版本覆盖不足')
        return r['versions'] + r['performances']
    if not widths:
        markers = {'maintain': f'缓存版本一致 {VERSION}', 'audit_versions': '版本或阵容变化 0',
                   'site_media': f"validated files, {c['signs']} signatures",
                   'check_gallery': f'{sum(gallery().values())} frames,',
                   'calendar_check': f"{c['event']} 条历史事件"}
        require(markers[key] in body, f'{key} 无完成证据')
        return 1
    if key in ('route_stability','offline_route_stability'):
        mode = 'offline' if key.startswith('offline') else 'site'
        actual = [line for line in body.splitlines() if re.match(r'^\d+ \S+ round ', line)]
        expected = [f'{w} {mode} round {i} OK' for w in widths for i in range(1,31)]
        require(sorted(actual) == sorted(expected), f'{key} 地址切换轮次、环境或宽度不符')
        return len(expected)
    if key.endswith('265'):
        suite = key.removeprefix('offline_')
        label = 'cast and profiles '+r'\{[^\n]+\}' if suite=='cv265' else suite
        seen = re.findall(r'^(\d+) '+label+r' OK$',body,re.M)
        require(seen==list(map(str,widths)),key+' 宽度、次序或完成标记不符')
        return len(seen)
    if key == 'profile23':
        require(f'Profile and group audit {{"totals":{{"persons":{c["person"]},' in body, '缺少人物和组合核查')
    if key == 'fair_profiles':
        require(f"profiles: {c['person']}," in body and 'questionTypes:' in body, '缺少公平性核查')
    if key == 'check_atlas':
        require('interrupted disc bundle and clean reload match' in body, '缺少中断重载检查')
    total = 0
    for width in widths:
        lines = set(re.findall(rf'^(?:OK )?{width} (.+)$', body, re.M))
        if key in ('navigation','songs','directory251'):
            lines = set(re.findall(rf'^OK {width} (.+)$', body, re.M))
        elif key in ('fair_profiles','fair_guide','guide'):
            lines = {s for s in lines if ' passed' in s}
        elif key == 'music251':
            result, = lines
            r = json.loads(result)
            require(r['shows'] > 0 and r['rows'] > 0 and not r['failed'], '音乐用例缺失或失败')
        elif key == 'smoke':
            lines &= {'finished []'}
        else:
            lines = {s for s in lines if s.endswith(' OK')}
        if key in ('reading','offline_reading'):
            persons = sum(c[k] for k in ('person','staff','other','real'))
            mode = 'site' if key == 'reading' else 'offline'
            require(any(s.startswith(f'{mode} {persons} / ') for s in lines), '外链模板覆盖不足')
            if key == 'reading':
                require(f'Opened {width} {persons}\n' in body, '缺少档案弹窗检查')
        if key == 'check_atlas':
            lines = {s for s in lines if 'profile share OK' in s}
        if key in ('alias_flows','offline_alias_flows'):
            mode = 'site' if key == 'alias_flows' else 'offline'
            expected = {f'{mode} {step} OK' for step in ALIAS_STEPS}
            require(expected <= lines, f'{key} {width}px 别名检查缺失 {sorted(expected-lines)}')
            for step in ALIAS_STEPS:
                image = Path(t['env']['SHOTS'])/f'{width}-{step}.png'
                require(image.is_file() and image.stat().st_size > 0, f'{key} 缺少截图 {image.name}')
        if key == 'offline':
            require(any('network notice, new tab and collection round-trip OK' in s for s in lines),
                    '缺少离线联网提示、外链或收藏往返')
        require(len(lines) >= t['rows'], f"{key} {width}px 完成 {len(lines)}/{t['rows']}")
        if t['images']:
            png = Path(t['env']['SHOTS']).glob(f'*{width}-*.png')
            count = sum(1 for f in png if re.search(rf'(^|-){width}-',f.name) and f.stat().st_size > 0)
            require(count >= t['images'], f"{key} {width}px 截图 {count}/{t['images']}")
        total += len(lines)
    return total


def evidence(task, out):
    """Bind per-profile JSON, reverse lookups and screenshots to their run."""
    files = []
    if task['images']:
        files = sorted(Path(task['env']['SHOTS']).glob('*.png'))
    elif task['id'].startswith('profiles'):
        files = [out/'art'/f"profiles-{task['widths'][0]}.json"]
    elif task['id'] == 'maintain_titles':
        files = sorted((out/'titles').glob('*.json'))
    return {str(p.relative_to(out)): digest(p) for p in files}


def child_env():
    env = os.environ.copy()
    for key in ('QUICK','FAST','GALLERY_ONLY','WIDTHS','SITE','TEST_PROXY','REPORT','SHOTS','FULL_READING',
                'PYTHONOPTIMIZE'):
        env.pop(key, None)
    env['NODE_PATH'] = os.pathsep.join(filter(None, [str(ROOT/'tools/qa/node_modules'), env.get('NODE_PATH')]))
    return env


def execute(task, out):
    log = out/task['log']
    start = time.monotonic()
    result = dict(status='FAIL')
    try:
        with log.open('xb') as stream:
            run = subprocess.run(task['argv'], cwd=ROOT, env=child_env() | task['env'],
                                 stdout=stream, stderr=subprocess.STDOUT)
        result.update(exit_code=run.returncode, log_sha256=digest(log))
        require(run.returncode == 0, f'退出码 {run.returncode}')
        count = observations(task, out)
        require(count > 0, '没有完成任何检查')
        result.update(status='PASS', checks=count, artifacts=evidence(task,out))
    except Exception as exc:
        result['error'] = str(exc)
    result['seconds'] = round(time.monotonic() - start, 3)
    return result


def schedule(tasks, jobs, out, checkpoint):
    # Never launch two embedded HTML sessions together. Preserve the current
    # tasks' logs on failure and leave unstarted tasks explicitly blocked.
    queue = list(tasks)
    running = {}
    failed = False
    with futures.ThreadPoolExecutor(max_workers=jobs) as pool:
        while running or queue:
            while queue and not failed and len(running) < jobs:
                offline_busy = any(t['id'].startswith('offline') for t in running.values())
                task = next((t for t in queue if not offline_busy or not t['id'].startswith('offline')), None)
                if task is None:
                    break
                queue.remove(task)
                task['status'] = 'RUNNING'
                print('START', task['id'], flush=True)
                running[pool.submit(execute, task, out)] = task
            checkpoint()
            if not running:
                break
            done, _ = futures.wait(running, return_when=futures.FIRST_COMPLETED)
            for future in done:
                task = running.pop(future)
                task.update(future.result())
                print(task['status'], task['id'], task['seconds'], task['log'], task['error'] or '', flush=True)
                failed |= task['status'] != 'PASS'
    for task in queue:
        task.update(status='BLOCKED', error='前序任务失败')
    checkpoint()
    return not failed


def inspect_report(out, report):
    require(report['version'] == VERSION and report['status'] == 'PASS', '版本不符或尚未通过')
    require(report['jobs'] in (1,2,3), '并发配置异常')
    expected = plan(out)
    require(len(report['tasks']) == len(expected), '验收任务数量不符')
    for t, spec in zip(report['tasks'], expected):
        key = spec['id']
        for field in ('id','argv','widths','env','rows','images','log'):
            require(t[field] == spec[field], f'{key} 计划与记录不一致 {field}')
        require(t['status'] == 'PASS' and t['exit_code'] == 0 and t['error'] is None, key+' 未通过')
        require(t['log_sha256'] == digest(out/t['log']), key+' 原始日志已改变')
        require(t['checks'] == observations(t,out) > 0, key+' 覆盖证据不符')
        require(t['artifacts'] == evidence(t,out), key+' 截图或复核文件已改变')
    require(package_info(out) == report['package'], 'ZIP 或解压 HTML 已改变')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('review', type=Path, nargs='?')
    mode = cli.add_mutually_exclusive_group()
    mode.add_argument('--plan', action='store_true', help='仅向终端输出计划')
    mode.add_argument('--check', action='store_true', help='重新核对同一报告目录的计划、日志和产物')
    args = cli.parse_args()
    if not args.plan and not args.review:
        cli.error('需要仓库外的验收目录')
    out = args.review.resolve() if args.review else Path('/REVIEW').resolve()
    target = out/'results.json'
    if args.check:
        inspect_report(out, read(target))
        print('完整验收任务、日志与包一致')
        return
    jobs = int(os.getenv('ATLAS_JOBS', '3'))
    require(jobs in (1,2,3), 'ATLAS_JOBS 只允许 1、2 或 3')
    tasks = plan(out)
    report = dict(version=VERSION, jobs=jobs, tasks=tasks, status='PENDING', seconds=None, package=None)
    if args.plan:
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return
    require(not out.is_relative_to(ROOT), '报告不能放入仓库')
    out.mkdir(parents=True,exist_ok=True)
    require(not any(out.iterdir()), '请使用新的空报告目录')
    (out/'logs').mkdir()
    start = time.monotonic()

    def checkpoint():
        report.update(seconds=round(time.monotonic()-start,3))
        tmp = target.with_suffix('.tmp')
        tmp.write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
        tmp.replace(target)

    report['status'] = 'RUNNING'
    try:
        # Build, audit and compile before browsing. No suite ever reads half
        # a ZIP. Start serial offline tasks among the last browser suites.
        index = next(i for i,t in enumerate(tasks) if t['id']=='package') + 1
        initial = [tasks[index-1], *tasks[:index-1]]
        online = [t for t in tasks[index:] if not t['id'].startswith('offline')]
        offline = [t for t in tasks if t['id'].startswith('offline')]
        require(schedule(initial, jobs, out, checkpoint), '准备阶段未通过')
        report['package'] = package_info(out)
        require(schedule(online[:-9]+offline+online[-9:], jobs, out, checkpoint), '浏览器验收未通过')
        report['status'] = 'PASS'
        inspect_report(out, report)
    except BaseException:
        report['status'] = 'FAIL'
        for task in tasks:
            if task['status'] in ('PENDING','RUNNING'):
                task.update(status='BLOCKED', error='前序任务失败或中断')
        raise
    finally:
        checkpoint()
    print(f'本地完整验收通过 {len(tasks)} 项。请继续视觉审阅与发布前检查。')


if __name__ == '__main__':
    main()
