#!/usr/bin/env python3
"""Synchronize derived documentation. Never rewrite site data or a test baseline."""
import argparse
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
START, END = '<!-- atlas:begin -->', '<!-- atlas:end -->'
PAGES = ['README.md', 'HANDOFF.md']
CORE = ['AGENTS.md','docs/PROJECT-PRINCIPLES.md','docs/DESIGN-SYSTEM.md','.github/CONTRIBUTING.md',
        'docs/MAINTENANCE.md','CLAUDE.md','GEMINI.md','reviews/README.md']
QA = {'tools/qa/'+name for name in ('package.json','package-lock.json','requirements.txt')}
# These also check data, but can write the site, its sources, or a release.
# Changes to them follow the website review path even if no output changed.
GENERATORS = {'tools/'+name for name in (
    'build.py','build_locale.py','build_titles.py','package_offline.py',
    'maintain.py','maintain_titles.py','reading.py','audit_versions.py',
    'site_media.cjs','check_gallery.py','shows/check.cjs','calendar/icons.cjs')}


def maintenance_file(p):
    # Included verbatim in the offline archive, despite its extension.
    if p == 'tools/OpenCC-LICENSE.md':
        return False
    if p in PAGES+CORE or p in QA:
        return True
    if p.startswith('tools/'):
        return (p.endswith(('.md','.cjs','.sh','.py')) and p not in GENERATORS
                and not p.startswith('tools/alias_'))
    if p.startswith(('docs/','reviews/')):
        return p.endswith('.md')
    return p.startswith('.github/') and p.endswith(('.yml','.yaml','.md'))


def git(*args):
    return subprocess.check_output(['git',*args], cwd=ROOT)


def generated():
    status = json.loads((ROOT/'UPDATE-STATUS.json').read_text(encoding='utf-8'))
    data = (ROOT/'links/data.js').read_text(encoding='utf-8').split('=',1)[1]
    links = json.loads(data.strip().rstrip(';'))
    c = status['snapshot']['counts']
    counts = ' · '.join(f'{c[key]:,} {label}' for key,label in [
        ('person','位偶像'),('group','个分组'),('songKeys','首歌曲'),('live','场 Live')])
    version = f"**网站 V{status['version']}** · 主资料核查至 {status['checkedThrough']}<br>\n站点与社群整理于 {links['checked']}"
    line = f"共收录 {c['album']:,} 张唱片、{c['stories']:,} 篇手记、{c['siteDirectories']:,} 个站点目录与 {c['siteLinks']:,} 个入口。"
    return f'{START}\n{version}\n\n{counts}\n\n{line}歌曲按曲目键统计，录音版本与舞台场次分开记录。[查看统计口径](UPDATE-STATUS.json)\n{END}'


def verify_links():
    errors = []
    pages = sorted({ROOT/f for f in PAGES+CORE+['CHANGELOG.md','.github/PULL_REQUEST_TEMPLATE.md']}
                   | set((ROOT/'docs').rglob('*.md')) | set((ROOT/'tools').glob('*.md'))
                   | set((ROOT/'tools').glob('*/*.md')))
    for p in pages:
        if not p.is_file():
            errors.append('缺少 '+str(p.relative_to(ROOT)))
            continue
        body = re.sub(r'^```.*?^```', '',p.read_text(encoding='utf-8'),flags=re.M|re.S)
        for target in re.findall(r'(?:\]\(|(?:src|href)=")([^)"\s]+)',body):
            u = urlsplit(target)
            if u.scheme in ('http','https','mailto') or target.startswith('#'):
                continue
            dest = (p.parent/unquote(u.path)).resolve()
            if u.scheme or u.netloc or not dest.is_relative_to(ROOT) or not dest.exists():
                errors.append(f'{p.relative_to(ROOT)} → {target}')
    return errors


def docs_only(base):
    base = git('rev-parse','--verify','--end-of-options',base+'^{commit}').strip().decode()
    tree = {path.decode():header.split()[-1].decode() for header,path in
        (item.split(b'\t',1) for item in git('ls-tree','-rz',base).split(b'\0') if item)}
    # HEAD and index can mask staged edits. Check both plus actual bytes on disk.
    names = {p.decode() for p in git('ls-files','-oz','--exclude-standard').split(b'\0') if p}
    invalid = set()
    for args in [(base,), ('--cached',base), (base,'HEAD')]:
        fields = git('diff','--name-status','--no-renames','-z',*args).split(b'\0')
        for flag,raw in zip(fields[::2],fields[1::2]):
            names.add(raw.decode())
            # A recreated working copy must not hide a staged deletion or type change.
            if flag not in (b'A',b'M'):
                invalid.add(raw.decode())
    errors = ['维护范围外的更改 '+p for p in sorted(names)
              if p in invalid or not maintenance_file(p) or not (ROOT/p).is_file() or (ROOT/p).is_symlink()]
    protected = sorted(p for p in tree if not maintenance_file(p))
    # Compare raw contents, even if a checkout/filter made Git report a clean tree.
    import hashlib
    for name in protected:
        file = ROOT/name
        if not file.is_file() or file.is_symlink():
            errors.append('原文件缺失 '+name)
            continue
        data = file.read_bytes()
        if hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()!=tree[name]:
            errors.append('字节不同 '+name)
    if not errors:
        print(f'维护范围通过，{len(protected)} 份受保护文件逐字节一致，基线 {base}')
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--check',action='store_true')
    mode.add_argument('--write',action='store_true')
    parser.add_argument('--docs-base',help='for maintenance-only changes, compare against an approved commit')
    args = parser.parse_args()
    errors = []
    block = generated()
    for name in PAGES:
        file = ROOT/name
        old = file.read_text(encoding='utf-8')
        if old.count(START)!=1 or old.count(END)!=1 or old.index(START)>old.index(END):
            raise SystemExit('请恢复唯一的统计标记区 '+name)
        new = old[:old.index(START)]+block+old[old.index(END)+len(END):]
        if name=='README.md':
            v = json.loads((ROOT/'UPDATE-STATUS.json').read_text(encoding='utf-8'))['version']
            prefix = 'https://github.com/imas-atlas/imas-atlas.github.io/releases/download/v'
            package = prefix+v+'/iMAS-Atlas-V'+v+'-offline.zip'
            pattern = re.escape(prefix)+r'[\d.]+/iMAS-Atlas-V[\d.]+-offline\.zip'
            new = re.sub(pattern, package, new)
            if new.count(package+')')!=2 or new.count(package+'.sha256)')!=1:
                errors.append('请核对首页两处离线包和一处 SHA-256 文件链接')
        if old != new:
            if args.write:
                file.write_text(new,encoding='utf-8')
                print('更新统计区',name)
            else:
                errors.append(name+' 统计已过期，运行 python3 tools/project_docs.py --write')
    errors.extend(verify_links())
    if args.docs_base:
        errors.extend(docs_only(args.docs_base))
    if errors:
        raise SystemExit('\n'.join(errors))
    print('首页、交接页的统计与维护文档相对路径检查通过')


if __name__=='__main__':
    main()
