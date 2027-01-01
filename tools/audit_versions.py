"""Check every recording and stage against its own cast and reviewed metadata.
Run from the site root. No external downloads or writes by default.
"""
import argparse
import json
from collections import Counter, defaultdict
from datetime import date
from urllib.parse import urlparse
if __package__:
    from .maintain import ROOT, load, discs, require, fingerprint, save
else:
    from maintain import ROOT, load, discs, require, fingerprint, save

REVIEW = ROOT/'tools'/'version-review.json'
LABELS = {'columbia.jp','idolmaster-official.jp','www.lantis.jp','shinycolors.lantis.jp',
          'gakuen-label.idolmaster-official.jp','asobinotes.bn-ent.net','imas-cinderella.com'}


def check_contexts(archive, catalog, albums, tracks):
    """Validate the same background and stage references for both release checks and offline builds."""
    def nonempty(value):
        return isinstance(value, str) and value.strip()

    backgrounds = archive.get('recordings')
    require(isinstance(backgrounds, dict) and backgrounds, '缺少歌曲背景')
    sources = defaultdict(set)
    for title, _, _, url, *_ in catalog['tracks']:
        sources[title].add(url)
    for title, _, album, *_ in tracks:
        if title in backgrounds:
            sources[title].update(albums[album][3:])
    for title, credit in backgrounds.items():
        require(title in sources and isinstance(credit, dict) and nonempty(credit.get('text')), '歌曲背景 '+title)
        links = credit.get('links')
        require(isinstance(links, list) and links, '缺少录音来源 '+title)
        urls = set()
        for link in links:
            require(isinstance(link, list) and len(link)==2 and all(map(nonempty,link)), '录音来源格式 '+title)
            url = link[1]
            ref = urlparse(url)
            require(ref.scheme=='https' and ref.hostname and not any(c.isspace() for c in url)
                    and url not in urls, '录音来源无效或重复 '+title)
            urls.add(url)
        require(urls & sources[title], '录音来源未对应同名歌曲 '+title)
        if 'show' in credit:
            require(any(s['id']==credit['show'] and any(r[1]==title for r in s['tracks'])
                        for s in archive['shows']), '演出对照 '+title)
    total = 0
    shows = {s['id']:s for s in archive['shows']}
    for group in catalog['groups']:
        links = group.get('musicLinks')
        if not links:
            continue
        require(nonempty(links['note']), '组合版本说明 '+group['name'])
        for row in links.get('versions', []):
            require(0 <= row < len(tracks) and tracks[row][5] in ('cd','digital')
                    and set(tracks[row][6]).intersection(group['members']), '组合录音版本 '+group['name'])
        for show_id,number in links.get('stages', []):
            live = shows[show_id]
            selected = [r for r in live['tracks'] if r[0] == number]
            require(len(selected)==1 and set(selected[0][2]).intersection(group['members']), '组合演出版本 '+group['name'])
    for show in archive['shows']:
        numbers = Counter(str(row[0]) for row in show['tracks'])
        cast = set(show['cast'])
        for role,people in show.get('roles', {}).items():
            require(nonempty(role) and people and set(people)<=cast, '公演分工 '+show['id'])
        for number,parts in show.get('parts', {}).items():
            require(numbers[number]==1 and parts, '支援曲序不唯一 '+show['id'])
            row = next(r for r in show['tracks'] if r[0]==number)
            ids = [i for role,people in parts.items() for i in people]
            require(all(nonempty(role) and people for role,people in parts.items())
                    and len(ids)==len(set(ids)) and set(ids)<=cast and not set(ids).intersection(row[2]),
                    '支援署名与本曲演唱或公演名单冲突 '+show['id']+'/'+number)
        notes = show.get('trackNotes', {})
        require(isinstance(notes, dict), '曲目注记格式 '+show['id'])
        if notes:
            for number, text in notes.items():
                require(numbers[number]==1 and nonempty(text), f"曲目注记缺失或曲序不唯一 {show['id']}/{number}")
            total += len(notes)
    print(f'歌曲背景 {len(backgrounds)}，现场曲目注记 {total}')


def collect():
    albums, tracks = discs()
    archive = load('data/archive.js')
    catalog = load('data/catalog.js')
    ids = {p['i'] for p in catalog['idols']} | set(map(int,archive['guests']))
    origins = load('data/origins.js')
    approved, discs_by_id, checks = {}, defaultdict(list), {}
    by_brand = Counter()
    for row in origins:
        i, name, code, number, people, url, note = row
        require(type(i) is int and 0 <= i < len(tracks) and i not in approved, '原唱编号 '+str(i))
        t = tracks[i]
        a = albums[t[2]]
        require([name,code,number,people] == [t[0],a[2],t[3],t[6]], '原唱与发行署名不符 '+name)
        require(t[5] in ('cd','digital') and people and not t[7] and not any(t[9:]), '原唱类型 '+name)
        ref = urlparse(url)
        require(ref.scheme=='https' and ref.hostname in LABELS and ref.path and note, '官方证据 '+name)
        approved[i] = row
    for i,t in enumerate(tracks):
        song, variant, album, no, brand, kind, cast, guests, printed, *flags = t
        require(0 <= album < len(albums) and song and printed, '发行资料 '+str(i))
        require(set(cast)<=ids and len(set(cast))==len(cast) and len(guests)==len(set(guests)), '录音署名 '+str(i))
        discs_by_id[album].append([i,t,approved.get(i)])
        by_brand[brand] += 1
    for i,a in enumerate(albums):
        require(i in discs_by_id and a[3].startswith('https://'), '唱片来源 '+str(i))
        checks['album/'+str(i)] = fingerprint([a,discs_by_id[i]])
    stage = Counter()
    for show in archive['shows']:
        k = 'live/'+show['id']
        cast = set(show['cast'])
        date.fromisoformat(show['d'])
        require(k not in checks and cast <= ids and len(cast)==len(show['cast']), '公演署名 '+k)
        require(set(show.get('pre',[])) <= ids and show['v'] and show['tracks'], '预录或场地 '+k)
        for pos,r in enumerate(show['tracks']):
            # Some MASTER EXPO blocks restart at 1. Never use printed number as a unique ID.
            ref = k+'/'+str(pos)
            require(r[0] and r[1] and (r[2] or len(r)>3 and r[3]), '曲目或原署名缺失 '+ref)
            require(set(r[2]) <= cast and len(r[2])==len(set(r[2])), '单曲演唱与公演名单冲突 '+ref)
            stage[show['b']] += 1
        checks[k] = fingerprint({x:y for x,y in show.items() if x not in ('art','alias')})
    check_contexts(archive, catalog, albums, tracks)
    print(f'原唱证据 {len(approved)}，发行及游戏版本 {len(tracks)}',dict(sorted(by_brand.items())))
    print(f'公演 {len(archive["shows"])}，曲序 {sum(stage.values())}',dict(sorted(stage.items())))
    return checks


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--approve',nargs='+',metavar='album/编号或live/场次')
    p.add_argument('--baseline',action='store_true',help='Only when the initial ledger does not exist')
    args=p.parse_args()
    checks=collect()
    if args.baseline:
        require(not REVIEW.exists() and not args.approve, '已存在基线，禁止重置')
        save(REVIEW,checks,2)
        return
    old=json.loads(REVIEW.read_text(encoding='utf8'))
    require(old.keys()<=checks.keys(), '缺少旧编号 '+str(sorted(old.keys()-checks.keys())[:20]))
    changes=[k for k,v in checks.items() if v!=old.get(k)]
    print('版本或阵容变化',len(changes),*changes[:60])
    require(set(changes)==set(args.approve or []), '逐条对照来源，用 --approve 精确指定本次已核查的编号')
    if changes:
        save(REVIEW,checks,2)


if __name__=='__main__':
    main()
