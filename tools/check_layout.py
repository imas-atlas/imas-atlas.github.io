"""Check resource paths in both entry pages, including the delayed bundles."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, parse_qs, unquote
import json
import re

ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT/'UPDATE-STATUS.json').read_text())['version']


def require(test, context):
    if not test:
        raise ValueError(context)


class Entry(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
        self.loaded = set()
        self.feed(file.read_text(encoding='utf-8'))
        self.close()

    def resource(self, name, version):
        u = urlsplit(name)
        require(not u.netloc and not u.scheme and not u.path.startswith('/'), name)
        path = self.file.parent / unquote(u.path)
        dest = path.resolve()
        require(dest.is_relative_to(ROOT) and path.is_file() and not path.is_symlink(), name)
        key = dest.relative_to(ROOT).as_posix()
        require(version == [VERSION], '资源缓存版本不一致 '+key)
        require(key not in self.loaded, '资源重复加载 '+key)
        self.loaded.add(key)

    def handle_starttag(self, tag, attrs):
        row = dict(attrs)
        if tag == 'template' and row.get('id') == 'extra-bundles':
            for file in row['data-files'].split():
                self.resource(file,[row['data-version']])
        elif tag == 'script' and 'src' in row or tag == 'link' and row.get('rel') in (
                'stylesheet','icon','apple-touch-icon'):
            name = row['src' if tag == 'script' else 'href']
            self.resource(name,parse_qs(urlsplit(name).query).get('v'))


def main():
    for name in ['.nojekyll','release.js','tools/build.py','data/art-sources.json','data/marks.js']:
        require((ROOT/name).is_file(),name)
    home, links = (Entry(ROOT/n).loaded for n in ('index.html','links/index.html'))
    for pattern in ('js/*.js','css/*.css','data/*.js','links/*.css','links/*.js'):
        for p in ROOT.glob(pattern):
            key = p.relative_to(ROOT).as_posix()
            if re.fullmatch(r'data/(?:marks|signs\d+)\.js',key):
                continue  # Only unpacked by the media tool and offline build.
            require(key in (links if pattern.startswith('links/') else home), '遗漏入口资源 '+key)
            require(not (ROOT/p.name).exists(), '根目录仍有旧副本 '+key)
    for p in [*ROOT.glob('css/*.css'),*ROOT.glob('links/*.css')]:
        for url in re.findall(r'url\(\s*["\']?([^)"\']+)',p.read_text(encoding='utf-8')):
            if url.startswith(('data:', '#')):
                continue
            file = (p.parent / unquote(urlsplit(url).path)).resolve()
            require(file.is_relative_to(ROOT) and file.is_file(), str(p)+' '+url)
    require('release.js' in home and 'data/discs1.js' in home and 'links/data.js' in links, '发布入口')
    print('入口与版本检查通过，主站',len(home),'项，站点目录',len(links),'项')


if __name__ == '__main__':
    main()
