"""Review Chinese title metadata against the catalog. Writes only to a separate review directory."""
from collections import defaultdict
from html import unescape
from pathlib import Path
from urllib.parse import quote, urlencode
import argparse
import json
import re
import subprocess
import unicodedata

ROOT = Path(__file__).resolve().parent
DOMAIN = 'https://zh.moegirl.org.cn/'


def key(label):
    # A loose candidate filter only. Never use this result as the song ID.
    text = unicodedata.normalize('NFKC', label).casefold()
    return ''.join(ch for ch in text if ch.isalnum())


def nav(markup):
    version = re.search(r'wgRevisionId":(\d+)', markup)
    if not version or '偶像大师系列收录曲目' not in markup:
        raise ValueError('未取得完整曲目导航')
    links = []
    for attrs, raw in re.findall(r'<a\b([^>]+)>(.*?)</a>', markup, re.S):
        title = re.search('title="([^"]+)"', attrs)
        if not title:
            continue
        target = unescape(title[1]).strip()
        label = unescape(re.sub('<[^>]*>', '', raw)).strip()
        target = re.sub(r'（页面不存在）| \(页面不存在\)|（頁面不存在）', '', target)
        if label and target and not re.match(r'(?:Template|Template talk|[Uu]ser|Special|模板|Category|File|帮助|Portal|Talk|MediaWiki|Module|分类|cm):', target):
            links.append([label, target, 'class="new"' in attrs])
    if len(links) < 5:
        raise ValueError('未获取曲目链接')
    return {'oldid': int(version[1]), 'links': links}


def get(url):
    if not url.startswith(DOMAIN):
        raise ValueError('来源异常')
    return subprocess.check_output(['curl', '-fsS', '--max-time', '45',
        '--retry', '1', quote(url, safe=':/?=&%_!')]).decode('utf8')


def fetch_pages(ids):
    # MediaWiki title and redirect metadata only. No article body is requested.
    result = {}
    for i in range(0, len(ids), 40):
        args = dict(format='json', action='query', pageids='|'.join(ids[i:i+40]),
                    prop='redirects', rdnamespace=0, rdlimit=500)
        while True:
            data = json.loads(get(DOMAIN+'api.php?'+urlencode(args)))
            for pid, page in data['query']['pages'].items():
                if 'title' not in page:
                    continue
                docs = result.setdefault(pid, [page['title']])
                docs.extend(x['title'] for x in page.get('redirects', []))
            if 'continue' not in data:
                break
            args.update(data['continue'])
    return result


def js(path):
    return json.loads(path.read_text(encoding='utf-8'))


def put(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=1)+'\n', encoding='utf-8')


def audit(catalog, cache, records):
    matches = defaultdict(list)
    for d in catalog:
        matches[key(d['name'])].append([d['key'], d['name'], d['brand'], d['artists']])
    reviewed = defaultdict(set)
    for row in records:
        reviewed[row[0]].add(key(row[4]))
    candidates, removed, changed, excluded = [], [], [], []
    reasons = {tuple(row[:3]): row[3] for row in js(ROOT/'excluded.json')}
    for code, origin in js(ROOT/'sources.json').items():
        data = cache['navigation'][code]
        if origin['oldid'] != data['oldid']:
            changed.append([code, origin['oldid'], data['oldid']])
        links = {(jp, target) for jp, target, _ in data['links']}
        for _, title, brand, _, alias, source, label, ref in records:
            if source == code and (label, ref) not in links:
                removed.append([code, title, brand, alias, label, ref])
        for label, ref, red in data['links']:
            short = re.sub(r'\(.*\)$', '', ref).strip()
            ids = matches.get(key(label), [])
            if not ids or key(short) == key(label):
                continue
            if any({key(short), key(ref)} & reviewed[k] for k, *_ in ids):
                continue
            reason = reasons.get((code, label, ref))
            if reason and len(ids) == 1:
                excluded.append([code, label, ref, reason])
                continue
            candidates.append([code, label, ref, red, ids])
    for _, title, brand, _, alias, source, _, target in records:
        if not source.startswith('@'):
            continue
        names = cache['pages'].get(source[1:], [])
        if not names or target != names[0] or not any(s == alias or s.startswith(alias+'(') for s in names):
            removed.append([source, title, brand, alias, target, names])
    return dict(changed=changed, removed=removed, candidates=candidates, excluded=excluded)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--catalog', type=Path, required=True)
    cli.add_argument('--review', type=Path, required=True)
    cli.add_argument('--refresh', action='store_true', help='只查询导航、标题及重定向')
    args = cli.parse_args()
    out = args.review.resolve()
    if out.is_relative_to(ROOT.parents[1]):
        cli.error('请在站点目录外保存核对记录')
    out.mkdir(parents=True, exist_ok=True)
    cache = out/'zh-sources.json'
    records = [x.split('\t') for f in ROOT.glob('*.tsv')
               for x in f.read_text(encoding='utf8').splitlines()[1:]]
    if args.refresh:
        templates = {code: nav(get(ref['url'])) for code, ref in js(ROOT/'sources.json').items()}
        pages = fetch_pages(sorted({t[5][1:] for t in records if t[5].startswith('@')}))
        put(cache, {'navigation': templates, 'pages': pages})
    else:
        if not cache.exists():
            cli.error('请先使用 --refresh 获取来源元数据')
    result = audit(js(args.catalog), js(cache), records)
    put(out/'zh-review.json', result)
    print('中文来源复核', {k: len(v) for k, v in result.items()})


if __name__ == '__main__':
    main()
