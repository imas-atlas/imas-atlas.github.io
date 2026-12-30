"""Collect public iM@S directory entries for human review. No catalog writes."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from html import unescape
import json
import os
from pathlib import Path
import re
import subprocess
from urllib.parse import urljoin, urlsplit

SITE = Path(__file__).resolve().parents[1]
ML = 'https://www.lantis.jp/imas/'
SM = 'https://www.lantis.jp/sidem/'
SC = 'https://shinycolors.lantis.jp/'
GK = 'https://gakuen-label.idolmaster-official.jp/news'
SOURCES = {
    'portal': 'https://idolmaster-official.jp/news/',
    'columbia': 'https://columbia.jp/idolmaster/',
    'ml_news': ML + 'extra.html', 'sm_news': SM + 'extra/index.html',
    'sc_news': SC + 'extra/', 'sc_home': SC,
    'ml_release': ML + 'release.html', 'sm_release': SM + 'releaseinfo/',
    'sc_release': SC + 'releaseinfo/', 'gk': GK, 'gk_2': GK + '/page/2',
}
DATE = re.compile(r'(20\d\d)[年./-](\d{1,2})[月./-](\d{1,2})日?')
FLAGS = re.I | re.S


def clean(text):
    return ' '.join(unescape(re.sub('<[^>]+>', ' ', text)).split())


def links(source):
    for match in re.finditer(r'<a\b[^>]*?\bhref=["\']([^"\']+)["\'][^>]*>(.*?)</a>', source, FLAGS):
        yield unescape(match[1]), match[2]


def entries(name, source):
    """Yield raw relative links, printed dates, and headings. Never infer dates from paths."""
    source = re.sub(r'<!--.*?-->|<(script|style)\b.*?</\1>', '', source, flags=FLAGS)
    if name == 'sc_home':
        for day, url, text in re.findall(r'<dt[^>]*>([^<>]*)</dt>\s*<dd[^>]*>\s*<a href="([^"]+/extra/[^"]+)">(.*?)</a>', source, FLAGS):
            yield url, day, text
    elif name.endswith('_news') or name.endswith('_release'):
        titles = list(re.finditer(r'<div class="titles">\s*(.*?)<h2[^>]*>(.*?)</h2>', source, FLAGS))
        for i, m in enumerate(titles):
            prev = source[titles[i-1].end() if i else 0:m.start()]
            after = source[m.end():titles[i+1].start() if i+1 < len(titles) else None]
            if name.endswith('_news') and not name.startswith('sc'):
                # Keep fragments. Most Lantis news links point into the same HTML document.
                ids = re.findall(r'(?:id|name)="([0-9]{8}[\w-]*)"', prev + m[1], FLAGS)
                url = '#' + ids[-1] if ids else ''
            elif name.startswith('sc'):
                urls = re.findall(r'href="(https://shinycolors.lantis.jp/(?:extra|releaseinfo)/[^"]+)"', prev, FLAGS)
                url = urls[-1] if urls else ''
            else:
                urls = re.findall(r'href="((?:\./)?release_[^"]+\.html)"', after, FLAGS)
                url = urls[0] if urls else ''
            yield url, m[1], m[2]
    else:
        pattern = (r'/news/[0-9]+_[0-9]+' if name == 'portal' else
                   r'/idolmaster/imasnews/[0-9]{6}\.html' if name == 'columbia' else
                   r'/news/[a-z0-9_-]+')
        for href, inner in links(source):
            if not re.fullmatch(pattern, urlsplit(urljoin(SOURCES[name], href)).path):
                continue
            if name == 'columbia':
                heading = re.search(r'<h3[^>]*>(.*?)</h3>', inner, FLAGS)
                if not heading:
                    continue
                yield href, inner.partition('<h3')[0], heading[1]
            else:
                yield href, inner, DATE.sub('', clean(inner), count=1)


def read_page(name, out, refresh, portal_html=None):
    url = SOURCES[name]
    cache = out / (name + '.html')
    state = {'source': name, 'url': url, 'status': 'unavailable', 'cache': False}
    rows = []
    try:
        if name == 'portal' and portal_html:
            raw = portal_html.read_bytes()
            state['manual_snapshot'] = True
            stamp = datetime.fromtimestamp(portal_html.stat().st_mtime, timezone.utc)
        elif cache.is_file() and not refresh:
            raw = cache.read_bytes()
            state['cache'] = True
            stamp = datetime.fromtimestamp(cache.stat().st_mtime, timezone.utc)
        else:
            raw = subprocess.run(['curl', '-q', '-fsSL', '--compressed', '--proto', '=https',
                                  '--max-time', '45', '--retry', '1', '--max-filesize', '6000000',
                                  url], check=True, capture_output=True, timeout=100).stdout
            stamp = datetime.now(timezone.utc)
        state['retrieved'] = stamp.isoformat(timespec='seconds')
        invalid = 0
        for href, day, text in entries(name, raw.decode('utf-8-sig')):
            link = urljoin(url, href)
            title = clean(text)
            if not (href and title and urlsplit(link).netloc == urlsplit(url).netloc and link.startswith('https://')):
                invalid += 1
                continue
            match = DATE.search(clean(day))
            try:
                published = date(*map(int, match.groups())).isoformat() if match else None
            except ValueError:
                published = None
            rows.append(dict(url=link, date=published, title=title,
                             kind='release' if name.endswith('_release') else 'news'))
        dates = sorted(r['date'] for r in rows if r['date'])
        state.update(status='partial' if invalid or len(dates)<len(rows) else 'parsed',
                     parsed=len(rows), invalid=invalid, undated=len(rows)-len(dates),
                     earliest=dates[0] if dates else None, latest=dates[-1] if dates else None)
        if not rows:
            state.update(status='unparsed', reason='未解析到目录条目，请用浏览器人工检查动态页面或模板变化。')
        elif not state['cache'] and not state.get('manual_snapshot'):
            cache.write_bytes(raw)
    except (OSError, UnicodeError, subprocess.SubprocessError, ValueError) as exc:
        state.update(status='unavailable', reason=str(exc))
        rows.clear()
    return state, rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ['--since', '--through']:
        parser.add_argument(arg, type=date.fromisoformat, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--refresh', action='store_true', help='Fetch every directory again')
    parser.add_argument('--portal-html', type=Path, help='Local public portal news HTML after rendering')
    args = parser.parse_args()
    out = args.output.resolve()
    if out == SITE or SITE in out.parents:
        parser.error('请使用站点目录之外的私有输出目录')
    if args.since > args.through:
        parser.error('--since 不能晚于 --through')
    os.umask(0o077)
    out.mkdir(exist_ok=True, parents=True)
    for filename in ['review.json.tmp', 'review.json', *(k+'.html' for k in SOURCES)]:
        if (out/filename).is_symlink():
            parser.error('输出目录中已有同名符号链接，换一个私有目录')
    start, end = map(str, (args.since, args.through))
    merged, sources = {}, []
    with ThreadPoolExecutor(max_workers=5) as pool:
        for state, rows in pool.map(lambda name: read_page(name, out, args.refresh, args.portal_html), SOURCES):
            sources.append(state)
            state['candidates'] = 0
            state['check_older_pages'] = not state.get('earliest') or state['earliest'] > start
            for row in rows:
                if row['date'] and not start <= row['date'] <= end:
                    continue
                state['candidates'] += 1
                item = merged.setdefault(row['url'], dict(**row, sources=[], status='review' if row['date'] else 'date_unknown'))
                if item['date'] != row['date'] or item['title'] != row['title']:
                    item['status'] = 'check_variants'
                    item.setdefault('variants', []).append(dict(**row, source=state['source']))
                if state['source'] not in item['sources']:
                    item['sources'].append(state['source'])
    ranked = sorted(merged.values(), key=lambda r: r['date'] or '', reverse=True)
    report = dict(since=start, through=end, sources=sources, candidates=ranked,
                  deduplicated=sum(s['candidates'] for s in sources)-len(ranked))
    dest = out / 'review.json'
    tmp = out / 'review.json.tmp'
    tmp.write_text(json.dumps(report, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
    tmp.replace(dest)
    for s in sources:
        print(s['source'], s['status'], s['candidates'], '检查更早页面' if s['check_older_pages'] else '')
    print('待核候选', len(ranked), '去除重复', report['deduplicated'], dest)
    if any(s['status'] != 'parsed' for s in sources):
        print('存在缺失或解析异常，请人工核查。不能据此判定没有更新。')
        return 2
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
