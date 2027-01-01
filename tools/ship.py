"""Atlas release. Only the trusted main workflow may publish or remove its exact candidate."""
from contextlib import contextmanager
import filecmp
import json
import os
from pathlib import Path
import re
import subprocess as sp
import sys
import time
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
REPO = 'imas-atlas/imas-atlas.github.io'
WEB = 'https://github.com/' + REPO
SITE = 'https://imas-atlas.github.io/'
MAIN = 'refs/heads/main'
WIDTHS = ('390', '768', '1440')
TOKEN = None


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def report(message):
    print(message)
    if 'GITHUB_STEP_SUMMARY' in os.environ:
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf8') as f:
            print(message, end='\n\n', file=f)


@contextmanager
def stage(name):
    start = time.monotonic()
    report('开始'+name+'。')
    try:
        yield
    except Exception:
        report(f'{name} 中止，用时 {time.monotonic()-start:.1f} 秒。')
        raise
    report(f'{name} 完成，用时 {time.monotonic()-start:.1f} 秒。')


def git(*args):
    return sp.check_output(['git', *args], cwd=ROOT, text=True).strip()


def curl(url, *args, authenticated=False):
    # No secrets in command lines or in the environment of tests and public downloads.
    auth = ['--header', '@-'] if authenticated else []
    header = f'Authorization: Bearer {TOKEN}\n'.encode() if authenticated else None
    return sp.check_output(['curl', '--disable', '--fail', '--silent', '--show-error',
                            '--proto', '=https', '--max-time', '240', *auth, *args, url], input=header)


def api(path, method='GET', data=None, *, upload=None, download=None):
    host = 'api' if upload is None else 'uploads'
    url = f'https://{host}.github.com/repos/{REPO}/{path}'
    if download is not None:
        curl(url, '--location', '-H', 'Accept: application/octet-stream', '-o', download, authenticated=True)
        return
    args = ['-X', method]
    if data is not None:
        args += ['--json', json.dumps(data)]
    if upload is not None:
        args += ['-H', 'Content-Type: application/octet-stream', '--data-binary', '@'+str(upload)]
    return json.loads(curl(url, *args, authenticated=True))


def identity(env, event, head, parents):
    require(env.get('GITHUB_ACTIONS') == 'true' and env.get('GITHUB_REPOSITORY') == REPO
            and env.get('GITHUB_REF') == MAIN and env.get('GITHUB_SHA') == head
            and re.fullmatch('[0-9a-f]{40}', head) and len(parents) == 1, '仅限 main 单父提交')
    if env.get('GITHUB_EVENT_NAME') == 'push':
        require(event.get('before') == parents[0] and event.get('after') == head
                and not event.get('forced') and not event.get('deleted'), '仅限已核对基准的单次快进')
    else:
        require(env.get('GITHUB_EVENT_NAME') == 'workflow_dispatch'
                and event.get('inputs', {}).get('sha') == head, '恢复时须填写当前 main 的完整 SHA')


def version(value):
    require(re.fullmatch(r'(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}', value), '版本号异常')
    return tuple(map(int, value.split('.')))


def notes(v, cutoff, text, sha):
    heading, _, body = text.partition('\n')
    require(heading.startswith(f'# iM@S Atlas V{v} · ') and heading.split(' · ', 1)[1].strip(),
            '核对发布标题、版本、更新重点')
    require(all(x in body for x in (cutoff, SITE, WEB+'/blob/{commit}/CHANGELOG.md',
                                    f'iMAS-Atlas-V{v}-offline.zip', '.sha256')), '发布说明不完整')
    return dict(tag_name='v'+v, target_commitish=sha, name=heading[2:].strip(),
                body=body.strip().replace('{commit}', sha)+f'\n\n<!-- atlas-release {sha} -->')


def plan(sha, base):
    previous = json.loads(git('show', base+':UPDATE-STATUS.json'))['version']
    status = json.loads((ROOT/'UPDATE-STATUS.json').read_text())
    v = status['version']
    if version(v) == version(previous):
        sp.run(['python3', 'tools/project_docs.py', '--check', '--docs-base', base], cwd=ROOT, check=True)
        return None
    require(version(v) > version(previous), '版本回退不能自动发布')
    release = json.loads((ROOT/'release.js').read_text().split('=', 1)[1].strip().rstrip(';'))
    require(all(status[k] == release[k] for k in ('version', 'checkedThrough')), '发布快照不一致')
    first = re.search(r'^## (.+)$', (ROOT/'CHANGELOG.md').read_text(), re.M)
    require(first and first[1].startswith('V'+v+' · '), '首条变更记录与版本不符')
    path = ROOT/f'docs/releases/v{v}.md'
    require(path.is_file() and not path.is_symlink(), '缺少本版说明 '+path.name)
    return notes(v, status['checkedThrough'], path.read_text(), sha)


def candidate(sha):
    return 'release-verify/'+sha


def evidence(runs, sha):
    """Only push verification counts. A manual run, PR or older success cannot mask a failure."""
    def find(branch, event, name):
        rows = [r for r in runs if r['head_sha'] == sha and r['head_branch'] == branch
                and r['event'] == event and r['name'] == name and r['head_repository']['full_name'] == REPO
                and (event == 'dynamic' or r['path'] == '.github/workflows/verify.yml')]
        row = max(rows, key=lambda r: r['id'], default=None)
        if row and row['status'] == 'completed':
            require(row['conclusion'] == 'success', f"{branch} {name} 未通过，运行 {row['id']}")
            return row
    verified = find(candidate(sha), 'push', 'Atlas verification')
    require(verified, '缺少本次候选的成功 push 检查')
    main = find('main', 'push', 'Atlas verification')
    pages = find('main', 'dynamic', 'pages build and deployment')
    if main and pages:
        require(verified['updated_at'] <= main['created_at'], '候选未在主线检查前通过')
        return verified, main, pages


def gate(sha, wait=False):
    deadline = time.monotonic() + 46*60
    while True:
        require(api('branches/main')['commit']['sha'] == sha, '远端 main 已变化')
        response = api('actions/runs?head_sha='+sha+'&per_page=100')
        require(response['total_count'] == len(response['workflow_runs']), '验证记录不完整')
        result = evidence(response['workflow_runs'], sha)
        if result:
            if wait:
                for r in result:
                    report(f"[{r['head_branch']} · {r['name']}]({WEB}/actions/runs/{r['id']}) 通过，{r['updated_at']}")
            return
        require(wait and time.monotonic() < deadline, 'main 或 Pages 同提交验证未完成')
        print('等待同一提交的主线检查和 Pages 部署')
        time.sleep(20)


def browser(source, script, site, *args):
    output = sp.check_output(['node', 'tools/'+script+'.cjs', *args], cwd=source, text=True,
                             env={**os.environ, 'SITE': site})
    print(output)
    for width in WIDTHS:
        rows = [s for s in output.splitlines() if s.startswith(width+' ') and s.endswith(' OK')]
        require(rows, f'{script} 缺少 {width}px 回归结果')
        if script == 'alias_flows':
            require(all(f'{width} offline {step} OK' in rows for step in ('suggest','source','global','songs')),
                    '离线别名场景不全')
        if script == 'reading':
            mode = 'offline' if site.startswith('file:') else 'site'
            require(any(s.startswith(width+' '+mode+' ') and s.endswith('script, ZIP OK') for s in rows),
                    '阅读或下载入口检查不全')


def online(base):
    changed = git('diff', '--name-only', '-z', '--no-renames', '--diff-filter=AM', base, 'HEAD',
                  '--', 'js', 'css', 'links', 'data', 'assets')
    files = {'index.html', 'links/index.html', 'release.js', 'UPDATE-STATUS.json'}
    files.update(filter(None, changed.split('\0')))
    for path in sorted(files):
        url = SITE + quote(path.removesuffix('index.html') if path in ('index.html','links/index.html') else path)
        for attempt in range(13):
            if curl(url, '--retry', '2') == (ROOT/path).read_bytes():
                break
            require(attempt < 12, '线上文件不同 '+path)
            time.sleep(10)
    browser(ROOT, 'check_atlas', SITE)
    browser(ROOT, 'reading', SITE, *WIDTHS)
    report(f'[正式站]({SITE}) {len(files)} 个文件逐字节一致，多端深链接、阅读与下载入口通过。')


def exercise(source, folder, v, verify=False):
    cmd = ['python3', 'tools/package_offline.py', folder]
    sp.run(cmd+(['--verify'] if verify else []), cwd=source, check=True)
    html = folder/'extracted'/f'iMAS-Atlas-V{v}.html'
    browser(source, 'offline', html.as_uri(), html)
    for script in ('reading', 'alias_flows'):
        browser(source, script, html.as_uri(), *WIDTHS)
    report(('标签与公开下载' if verify else '候选构建')+'的解压、禁网、阅读及歌曲别名检查通过（390、768、1440 px）。')


def refs():
    # Include peeled annotated tags as well as the original tag objects.
    lines = git('ls-remote', '--heads', '--tags', WEB+'.git').splitlines()
    return {ref: sha for sha, ref in (line.split() for line in lines)}


def snapshot(sha, tag=None, *, published=False):
    current = refs()
    require(current.get(MAIN) == sha, 'main 已改变')
    branch = 'refs/heads/'+candidate(sha)
    require(branch not in current or current[branch] == sha, '候选已改变')
    if tag:
        key = 'refs/tags/'+tag
        target = current.get(key+'^{}', current.get(key))
        require(target == sha or (not target and not published), '标签冲突或缺失 '+tag)
    return current


def release(spec, expected=None, *, propagating=False):
    """List drafts too. Never adopt somebody else's draft or promote a prerelease."""
    tag = spec['tag_name']
    releases, page = [], 1
    while True:
        rows = api(f'releases?per_page=100&page={page}')
        releases.extend(rows)
        if len(rows) < 100:
            break
        page += 1
    matches = [r for r in releases if r['tag_name'] == tag]
    require(len(matches) <= 1, '同一版本有多个 Release')
    for row in releases:
        if expected is not None and row['id'] == expected:
            require(row['tag_name'] == tag, 'Release 标签已改变')
        if not row['draft'] and not row['prerelease'] and re.fullmatch(r'v[0-9]+\.[0-9]+\.[0-9]+', row['tag_name']):
            require(version(row['tag_name'][1:]) <= version(tag[1:]), '已有较新正式版，保留 Latest')
    if not matches:
        require(expected is None or propagating, 'Release 已消失')
        return None
    item, = matches
    require(expected is None or item['id'] == expected, 'Release ID 改变')
    body = (item['body'] or '').replace('\r\n', '\n').strip()
    same_notes = body == spec['body'] or (not item['draft'] and body == spec['body'].rsplit('\n\n<!--', 1)[0])
    require(not item['prerelease'] and item['name'] == spec['name'] and same_notes, '已有不同说明或预发布')
    if item['draft']:
        require(item['author']['login'] == 'github-actions[bot]'
                and item['target_commitish'] == spec['target_commitish'], '非本次自动草稿')
    return item


def assets(item, files):
    result = {}
    for asset in item['assets']:
        name = asset['name']
        require(name in files and name not in result and asset['state'] == 'uploaded'
                and asset['size'] == files[name].stat().st_size, '附件不完整、冲突或出现额外文件')
        result[name] = asset['id']
    return result


def writable(spec):
    sha = spec['target_commitish']
    gate(sha)
    require('refs/heads/'+candidate(sha) in snapshot(sha, spec['tag_name']), '候选已不存在，停止写入')


def acknowledged(spec, rid, files, verified, uploaded):
    # POST can be visible on the writer before the paginated list is up to date.
    # Never replay a mutation, never wait for changed identities or lost evidence.
    for attempt in range(19):
        item = release(spec, rid, propagating=True)
        if item:
            require(item['draft'], '草稿已被其他操作发布')
            present = assets(item, files)
            require(verified.items() <= present.items(), '草稿附件发生变化')
            for name, asset_id in uploaded.items():
                require(name not in present or present[name] == asset_id, '同名附件 ID 已改变')
            if uploaded.items() <= present.items():
                return present
        if attempt == 18:
            raise ValueError(f'Release {rid} 或上传结果尚未同步，请核实后恢复')
        if not attempt:
            report(f'等待 GitHub 返回草稿 {rid} 及对应附件，仅重查读取结果。')
        time.sleep(5)


def publish(spec, files, temp):
    """Only add missing draft assets. Compare every upload with an authenticated download."""
    item = release(spec)
    if item and not item['draft']:
        return item['id'], assets(item, files)
    if not item:
        writable(spec)
        require(release(spec) is None, '创建前出现同版 Release，请重新核实')
        item = api('releases', 'POST', dict(**spec, draft=True, prerelease=False))
        report(f"已创建 {spec['tag_name']} 草稿，Release ID {item['id']}。")
    rid = item['id']
    verified, uploaded = {}, assets(item, files)
    while True:
        present = acknowledged(spec, rid, files, verified, uploaded)
        for name, asset_id in present.items():
            if name not in verified:
                destination = temp/name
                api(f'releases/assets/{asset_id}', download=destination)
                require(filecmp.cmp(files[name], destination, shallow=False), '已上传附件字节不同 '+name)
                verified[name] = asset_id
        writable(spec)
        current = release(spec, rid)
        require(current['draft'] and assets(current, files) == verified, '草稿已变化')
        missing = sorted(files.keys()-verified.keys())
        if not missing:
            api(f'releases/{rid}', 'PATCH', dict(draft=False, prerelease=False, make_latest='true'))
            report('草稿双附件逐字节回读通过，已提交正式发布与 Latest 请求。')
            return rid, verified
        name = missing[0]
        upload = api(f'releases/{rid}/assets?name={name}', 'POST', upload=files[name])
        require(upload['name'] == name and upload['state'] == 'uploaded', '上传未完成 '+name)
        uploaded[name] = upload['id']


def public(spec, rid, files, pinned, wait=False):
    """Only propagation delays are retried. A conflicting tag, release or asset stops the run."""
    tag, sha = spec['tag_name'], spec['target_commitish']
    deadline = time.monotonic() + 90
    while True:
        remote = snapshot(sha, tag)
        item = release(spec, rid, propagating=wait)
        if item is None:
            require(time.monotonic() < deadline, '已确认的 Release 未在时限内同步')
            time.sleep(5)
            continue
        present = assets(item, files)
        require(present.keys() == files.keys(), '正式版附件缺失')
        require(present == pinned, '公开附件 ID 已改变')
        if 'refs/tags/'+tag in remote and not item['draft']:
            latest = api('releases/latest')
            if latest['id'] == rid:
                return present
            require(latest['tag_name'].startswith('v') and version(latest['tag_name'][1:]) < version(tag[1:]),
                    'Latest 冲突')
        require(wait and time.monotonic() < deadline, '正式版、远端标签或 Latest 未生效')
        time.sleep(5)


def download(url, path, landing=None):
    deadline = time.monotonic()+90
    while True:
        try:
            result = curl(url, '--location', '-w', '%{http_code} %{url_effective}', '-o', path).decode()
        except sp.CalledProcessError as exc:
            if exc.returncode != 22 or not (exc.output or b'').startswith(b'404 '):
                raise
        else:
            status, final = result.split(' ', 1)
            require(status == '200', '公开地址响应异常')
            if not landing or landing == final:
                return
            prefix = WEB+'/releases/tag/v'
            require(final.startswith(prefix) and version(final[len(prefix):]) < version(landing[len(prefix):]),
                    '公开 Latest 地址冲突')
        require(time.monotonic() < deadline, '公开地址尚未生效 '+url)
        time.sleep(5)


def deliver(spec, temp):
    tag, sha = spec['tag_name'], spec['target_commitish']
    v = tag[1:]
    build, fetched, source = (temp/key for key in ('build', 'download', 'tag'))
    with stage('候选打包和三端禁网回归'):
        exercise(ROOT, build, v)
    archive = f'iMAS-Atlas-V{v}-offline.zip'
    files = {name: build/name for name in (archive, archive+'.sha256')}
    with stage('Release 与附件核对'):
        rid, pinned = publish(spec, files, temp)
        public(spec, rid, files, pinned, wait=True)
    landing = WEB+'/releases/tag/'+tag
    download(WEB+'/releases/latest', os.devnull, landing)
    git('fetch', '--no-tags', WEB+'.git', 'refs/tags/'+tag)
    require(git('rev-parse', 'FETCH_HEAD^{commit}') == sha, '标签实际提交不符')
    git('worktree', 'add', '--detach', source, 'FETCH_HEAD')
    fetched.mkdir()
    for name, reference in files.items():
        url = f'{WEB}/releases/download/{tag}/{name}'
        download(url, fetched/name)
        require(filecmp.cmp(reference, fetched/name, shallow=False), '公开附件字节不同 '+name)
        report(f'[{name}]({url}) · {reference.stat().st_size} 字节，公开下载一致。')
    with stage('标签复建和三端禁网复验'):
        exercise(source, fetched, v, verify=True)
    report(f'[{tag}]({landing}) · Latest · SHA-256 `{(fetched/(archive+".sha256")).read_text().split()[0]}`')

    def recheck():
        public(spec, rid, files, pinned)
    return recheck


def cleanup(sha, recheck):
    branch = candidate(sha)
    ref = 'refs/heads/'+branch
    gate(sha)
    recheck()
    before = snapshot(sha)
    if ref not in before:
        report('同名候选已不存在，无需清理。')
        return
    info = api('branches/'+quote(branch, safe=''))
    require(info['name'] == branch and info['commit']['sha'] == sha and info['protected'] is False,
            '候选已变化或受保护')
    for query in ('head='+quote('imas-atlas:'+branch, safe=''), 'base='+quote(branch, safe='')):
        require(not api('pulls?state=open&'+query), '候选关联打开的 PR')
    runs = api('actions/runs?branch='+quote(branch, safe='')+'&per_page=100')
    require(runs['total_count'] == len(runs['workflow_runs']) > 0 and
            all(r['status'] == 'completed' for r in runs['workflow_runs']), '仍有候选检查进行中或记录不全')
    require(snapshot(sha) == before, '删除前远端引用已改变')
    # Exact equality with main proves reachability. No wildcard, no unguarded delete.
    sp.run(['git', '-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential',
            'push', '--force-with-lease='+ref+':'+sha, WEB+'.git', ':'+ref], check=True,
           env={**os.environ, 'GH_TOKEN': TOKEN, 'GIT_TERMINAL_PROMPT': '0'})
    del before[ref]
    require(snapshot(sha) == before, '清理后分支或标签清单不符，请核查')
    recheck()
    report(f'已清理 `{branch}`，回读其余分支、标签一致。')


def main():
    global TOKEN
    env = os.environ
    TOKEN = env.pop('GH_TOKEN')
    sha = git('rev-parse', 'HEAD')
    parents = git('show', '-s', '--format=%P', 'HEAD').split()
    identity(env, json.loads(Path(env['GITHUB_EVENT_PATH']).read_text()), sha, parents)
    require(TOKEN and not git('status', '--porcelain'), '检查授权和工作区')
    report(f'## Atlas release · [提交 {sha}]({WEB}/commit/{sha})')
    spec = plan(sha, parents[0])
    with stage('候选、主线、Pages 验证'):
        gate(sha, wait=True)
    with stage('在线文件与浏览器回归'):
        online(parents[0])
    if spec:
        temp = Path(env['RUNNER_TEMP'])/'atlas-release'
        temp.mkdir()
        recheck = deliver(spec, temp)
    else:
        report('纯维护范围已核实，保留原网站版本、标签、Latest 和附件。')
        recheck = lambda: None
    with stage('候选清理与引用复核'):
        cleanup(sha, recheck)


if __name__ == '__main__':
    try:
        if len(sys.argv)==3 and sys.argv[1]=='--check-notes':
            base=git('rev-parse','--verify','--end-of-options',sys.argv[2]+'^{commit}')
            spec=plan(git('rev-parse','HEAD'),base)
            print(spec['name'] if spec else '纯维护，无需发布')
        else:
            require(len(sys.argv)==1, '未知参数')
            main()
    except Exception as error:
        detail = str(error) if isinstance(error, ValueError) else type(error).__name__
        report(f'自动发布停止。{detail}。请核对日志与已完成步骤，保留未清理的候选及附件。')
        raise
