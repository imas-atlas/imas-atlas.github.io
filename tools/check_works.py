#!/usr/bin/env python3
"""Offline integrity checks for the works catalog, review queue and episode index."""
from collections import Counter
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
# Original census IDs remain accounted for when entries move between lists.
CENSUS = dict(B=128, G=52, R=174, S=64, V=88, X=21)
APPS = {
    'G020': ('1016318735', 'jp.co.bandainamcoent.BNEI0242'),
    'G025': ('1238569156', 'com.bandainamcoent.imas_millionlive_theaterdays'),
    'G028': ('1448666290', 'com.bandainamcoent.shinycolors'),
    'G036': ('1669389369', 'com.bandainamcoent.shinycolorsprism'),
    'G037': ('6446659989', 'com.bandainamcoent.idolmaster_gakuen'),
}
SERIES = {
    'V001': (1, 26, 'XENOGLOSSIA'), 'V004': (1, 25, '765 本家'),
    'V017': (1, 13, '灰姑娘女孩'), 'V018': (14, 25, '灰姑娘女孩'),
    'V057': (1, 12, '灰姑娘女孩'), 'V061': (1, 13, 'SideM'),
    'V069': (1, 12, '百万现场'), 'V071': (1, 12, '闪耀色彩'),
    'V073': (1, 12, '闪耀色彩'),
}
OFFICIAL = ('idolmaster.jp', 'idolmaster-official.jp', 'idolmaster-anime.jp',
            'imas-cinderella.com', 'imas-sidem.com', 'bandainamco-am.co.jp',
            'bandainamco.co.jp', 'bandainamcoent.co.jp', 'asobistore.jp')
TYPES = {'官方', '出版发行／制作', '公告／账号', '新闻／报道', '流通平台', '百科／资料库', '社区／其他'}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def read(path):
    return (ROOT / path).read_text(encoding='utf-8')


def data(name):
    assignment, payload = read('data/' + name + '.js').split('=', 1)
    if name == 'works':
        require(assignment.strip() == 'window.ATLAS_WORKS', 'bad works global')
    return json.loads(payload.strip().removesuffix(';'))


def strings(row, keys, label):
    for k in keys.split():
        require(isinstance(row.get(k), str) and row[k].strip(), f'{label}: missing {k}')


def host(url, http=False):
    p = urlsplit(url)
    require(p.scheme in (('https', 'http') if http else ('https',)) and p.hostname
            and '.' in p.hostname and not p.username and not p.password and not p.port
            and not re.search(r'[\s\\<>\x00-\x1f]', url), f'invalid source {url!r}')
    return p.hostname.removeprefix('www.')


def trusted(domain, roots):
    return any(domain == root or domain.endswith('.' + root) for root in roots)


def catalog(items, hold):
    rows = items + hold
    index = {x['id']: x for x in rows}
    live = {x['id']: x for x in items}
    require(len(rows) == len(index), 'duplicate ID within or across catalog and hold')
    require(len({(x['brand'], x['category'], x['title'].strip()) for x in rows}) == len(rows),
            'duplicate work within the same brand and medium')
    original = {f'{k}{num:03}' for k, last in CENSUS.items() for num in range(1, last + 1)}
    require(original <= index.keys(), f'missing census IDs {sorted(original - index.keys())}')
    for key, x in index.items():
        require(re.fullmatch('[A-Z][0-9]{3}', key), f'bad ID {key}')
        strings(x, 'title brand category kind scope note yearBasis', key)
        require(x['brand'] == '／'.join(x['brands']) and len(set(x['brands'])) == len(x['brands']),
                f'{key}: inconsistent brands')
        if key not in live:
            strings(x, 'reason', key)
            require(not x.get('eventIds'), f'{key}: held item owns a history link')
        elif x.get('year') is None:
            require(x['yearBasis'] == '日期未定', f'{key}: undated work')
        else:
            require(type(x['year']) is int and 2000 <= x['year'] < 2100, f'{key}: year')
        refs = x['sources']
        require(refs and len({r['url'] for r in refs}) == len(refs), f'{key}: missing/duplicate source')
        for ref in refs:
            domain = host(ref['url'])
            require(domain == ref['host'] and ref['type'] in TYPES, f'{key}: source metadata {ref}')
            if ref['type'] == '官方':
                require(trusted(domain, OFFICIAL), f'{key}: unofficial host {domain}')
        if key in live and all(s['type'] in {'百科／资料库', '社区／其他'} for s in refs):
            require(len({s['host'] for s in refs}) >= 2, f'{key}: no independent corroboration')
        targets = live if key in live else index
        related = x.get('related', [])
        require(len(set(related)) == len(related) and key not in related and set(related) <= targets.keys(),
                f'{key}: bad related links {related}')
        visited = {key}
        while 'parentId' in x:
            parent = x['parentId']
            require(parent in targets and parent not in visited, f'{key}: bad parent chain at {parent}')
            visited.add(parent)
            x = targets[parent]
    for key, parent in {'V002':'V001', 'G018':'G010', 'G029':'G025', 'G030':'G025',
                        'V058':'V057', 'V072':'V071', 'V074':'V073'}.items():
        require(live[key].get('parentId') == parent, f'{key}: incorrect edition parent')
    return live


def stores(live):
    require({k for k, r in live.items() if 'stores' in r} == APPS.keys(), 'wrong store coverage')
    for key, (apple, package) in APPS.items():
        r = live[key]
        s = r['stores']
        require(r['category'] == '游戏' and '停服' not in r.get('status', '') and s['region'] == 'JP'
                and s['appleId'] == apple and s['packageId'] == package
                and s['appStore'] == f'https://apps.apple.com/jp/app/id{apple}'
                and s['googlePlay'] == f'https://play.google.com/store/apps/details?id={package}&hl=ja&gl=JP',
                f'{key}: wrong store, region or app identity')
        require(date.fromisoformat(s['checkDate']).year >= r['year'], f'{key}: store check date')


def history(live):
    ids = [e['id'] for e in data('guide-data')['events'] if e['type'] in {'游戏', '动画'}]
    assigned = [i for r in live.values() for i in r.get('eventIds', [])]
    require(len(ids) == len(set(ids)) == 65 and Counter(assigned) == Counter(ids),
            f'history mismatch: missing {set(ids)-set(assigned)}, extra {Counter(assigned)-Counter(ids)}')
    for key, event in [('G001','h20050726'), ('V001','h20070402'), ('G033','h20211014b'),
                       ('V071','h20240405'), ('V073','h20241004')]:
        require(event in live[key]['eventIds'], f'{event}: wrong owner')


def art(live):
    records = json.loads(read('reviews/works-art.json'))
    folder = ROOT / 'assets/works'
    keys = {r['art'] for r in live.values() if 'art' in r}
    require(keys == records.keys() == {f.stem for f in folder.glob('*.webp')}, 'art inventory mismatch')
    for k in SERIES.keys() | APPS.keys() | {'G033','G038','V016'}:
        require(live[k]['art'] == k, f'{k}: wrong art')
    for k, r in records.items():
        domain = host(r['page'])
        require(k in live and trusted(domain, OFFICIAL + ('sunrise-inc.co.jp',))
                and domain == host(r['source'], http=True), f'{k}: art provenance')
        image = (folder / (k + '.webp')).read_bytes()
        require(image[:4] == b'RIFF' and image[8:12] == b'WEBP' and sha256(image).hexdigest() == r['sha256'],
                f'{k}: artwork file or SHA-256 mismatch')


def episode_source(k, n):
    # The broadcaster uses opaque anchors instead of episode numbers.
    tv = (234322,234451,234499,234553,234597,234642,234679,234743,234828,234873,234935,234994)
    if k == "V057" and n == 12:
        return "https://idolmaster-official.jp/cinderellagirls/u149_anime/story/"
    if k == 'V069':
        path = 'index_2.html' if n <= 2 else ''
        return f'https://www.tv-tokyo.co.jp/anime/idolmaster-millionlive/episodes/{path}#{tv[n-1]}'
    page = '' if n <= 6 else f'story0{min(4, (n-1)//6 + 1)}.php'
    return 'https://' + {
        'V001': f'www.sunrise-inc.co.jp/idolmaster/story/{page}#{n:02}',
        'V004': f'www.idolmaster-anime.jp/tv/yokoku/ep{n:02}.html',
        'V017': f'imas-cinderella.com/story/{n:02}.html',
        'V018': f'imas-cinderella.com/story/{n:02}.html',
        'V057': f'idolmaster-official.jp/cinderellagirls/u149_anime/story/story_{n:02}.html',
        'V061': f'imas-sidem.com/story/{n:02}.html',
        'V071': f'www.b-ch.com/titles/8496/{n:03}',
        'V073': f'shinycolors-anime2nd.idolmaster-official.jp/story/story-{n}/',
    }[k]


def episodes(live, rows):
    require(len(rows) == 137 and {e['work'] for e in rows} == SERIES.keys(), 'episode coverage')
    idols = data('catalog')['idols']
    staff = {p['jp'] for p in data('people-data')['staff']}
    brands = dict(V004={'as','sm'}, V017={'cg'}, V018={'cg'}, V057={'cg'}, V061={'sm'},
                  V069={'ml','as'}, V071={'sc'}, V073={'sc'})
    cast = {k: {p['jp'] for p in idols if p['b'] in allowed} for k, allowed in brands.items()}
    cast['V004'] |= staff & {'音無小鳥'}
    cast['V001'] = set('ジョセフ・真月 リファ 三浦あずさ 双海亜美 双海真美 天海春香 如月千早 朔響 水瀬伊織 秋月律子 菊地真 萩原雪歩 高槻やよい'.split())
    for k, (start, end, brand) in SERIES.items():
        require(live[k]['brand'] == brand and live[k]['category'] == '动画', f'{k}: episode parent')
        require([e['no'] for e in rows if e['work'] == k] == list(range(start, end + 1)), f'{k}: episode order')
    music = {}
    for e in rows:
        k, n = e['work'], e['no']
        label = f'{k} #{n}'
        strings(e, 'title summary scene', label)
        names = set(e['people'])
        require(names and len(names) == len(e['people']) and names <= cast[k], f'{label}: cast {names-cast[k]}')
        refs = e['sources']
        require(refs[0] == episode_source(k, n) and len(refs) == len(set(refs))
                and len({host(url) for url in refs}) >= 2, f'{label}: episode sources')
        require(e['songs'], f'{label}: missing music')
        for s in e['songs']:
            strings(s, 'title use', label)
            if 'version' in s:
                strings(s, 'version', label)
            require(s['use'] in {'片头','片尾','插曲','剧中演唱','背景音乐'}, f'{label}: song use')
            token = (k, n, s['use'], s['title'])
            require(token not in music and isinstance(s['credit'], str), f'{token}: duplicate or bad credit')
            version = s.get('version', '')
            if s['use'] in ('片头','剧中演唱'):
                require(s['credit'].strip(), f'{token}: credit required')
            if re.search('Instrumental|Off Vocal|器乐', version, re.I):
                require(not s['credit'], f'{token}: instrumental has vocal credit')
            music[token] = s['credit'], version
    checkpoints = [
        ('V001',26,'插曲','微熱S.O.S!!','橋本みゆき',''),
        ('V001',26,'片尾','残酷よ希望となれ','結城アイラ',''),
        ('V004',13,'剧中演唱','マリオネットの心','星井美希',''),
        ('V017',6,'片尾','Star!!','','Piano Instrumental Version'),
        ('V018',19,'剧中演唱','ØωØver!!','＊（Asterisk）','Heart Beat Version'),
        ('V018',24,'片尾','S(mile)ING!','島村卯月','TV Version'),
        ('V057',11,'片尾','to you for me','橘ありす',''),
        ('V061',13,'片尾','DRIVE A LIVE','315 STARS',''),
        ('V069',5,'剧中演唱','Thank You!','MILLIONSTARS','Acoustic ver.'),
        ('V069',12,'剧中演唱','Sentimental Venus','豊川風花、望月杏奈、横山奈緒',''),
        ('V071',1,'剧中演唱','想像のつばさ','櫻木真乃（関根瞳）','真乃のハミングVer.'),
        ('V073',7,'片头','プリズムフレア','シャイニーカラーズ','-23 colors-'),
        ('V073',12,'片尾','想像のつばさ','','Off Vocal'),
    ]
    for k, n, use, title, credit, version in checkpoints:
        token = (k, n, use, title)
        require(music.get(token) == (credit, version), f'{token}: missing song, wrong version or credit')
    return len(music)


def main():
    works = data('works')
    queue = json.loads(read('reviews/works-hold.json'))
    live = catalog(works['items'], queue)
    moments = works['moments']
    shows = {s['id']:s for s in data('archive')['shows']}
    terms = {t['term'] for t in data('guide-data')['terms']}
    require(len({m['show'] for m in moments}) == len(moments) >= 4, 'Live moments')
    for m in moments:
        strings(m, 'show text label source', 'Live moment')
        host(m['source'])
        show=shows[m['show']]
        if 'term' in m:
            require(m['term'] in terms, 'Glossary moment')
        else:
            matches=[e for e in works['episodes'] if e['work']==m['work'] and e['no']==m['no']]
            require(len(matches)==1 and m['song'] in {s['title'] for s in matches[0]['songs']}
                    and m['song'] in {row[1] for row in show['tracks']}, 'Episode moment')
    stores(live)
    history(live)
    art(live)
    songs = episodes(live, works['episodes'])
    print(f'Works OK: {len(live)} published, {len(queue)} held, 65 history links, 137 episodes, {songs} music uses')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, IndexError, TypeError, OSError) as exc:
        sys.exit(f'Works check failed: {exc}')
