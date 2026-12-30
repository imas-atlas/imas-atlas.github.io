"""Check every recording and stage against its own cast and reviewed metadata.
Run from the site root. No external downloads or writes by default.
"""
import argparse
import json
from collections import Counter, defaultdict
from datetime import date
from urllib.parse import urlparse
from maintain import ROOT, load, discs, require, fingerprint, save

REVIEW = ROOT/'tools'/'version-review.json'
LABELS = {'columbia.jp','idolmaster-official.jp','www.lantis.jp','shinycolors.lantis.jp',
          'gakuen-label.idolmaster-official.jp','asobinotes.bn-ent.net'}


def collect():
    albums, tracks = discs()
    archive = load('archive.js')
    ids = {p['i'] for p in load('catalog.js')['idols']} | set(map(int,archive['guests']))
    origins = load('origins.js')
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
