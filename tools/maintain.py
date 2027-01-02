"""Offline release ledger for iM@S Atlas. No network access or automatic publishing."""
import argparse
import base64
from collections import Counter
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
LEDGER = ROOT/'tools'/'registry.json'
META = ROOT/'UPDATE-STATUS.json'

def require(ok, message):
    if not ok:
        raise ValueError(message)

def read(f):
    return (ROOT/f).read_text(encoding='utf-8')

def load(f):
    return json.loads(read(f).split('=',1)[1].strip().rstrip(';'))

def save(f, obj, indent=None):
    out = f.with_suffix('.new')
    out.write_text(json.dumps(obj, ensure_ascii=False, indent=indent,
                              separators=None if indent else (',',':'))+'\n', encoding='utf-8')
    out.replace(f)

def fingerprint(record):
    raw = json.dumps(record,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
    return hashlib.sha256(raw).hexdigest()[:16]

def marks(ids, groups):
    data = load('data/marks.js')
    for path in sorted(ROOT.glob('data/signs*.js')):
        content = read(path)
        head = 'Object.assign(window.NAVI_MARKS.signs,'
        require(content.startswith(head) and content.strip().endswith(');'),path.name)
        part = json.loads(content[len(head):].strip()[:-2])
        require(not (part.keys() & data['signs'].keys()),'签名重复 '+path.name)
        data['signs'].update(part)
    require(set(data['signs']) <= ids, '签名未对应到角色')
    require(set(data['groups']) <= {g['name'] for g in groups},'组合标识未对应到组合')
    rows = [(key,f) for key,arr in data['signs'].items() for f in arr]
    rows += [(key,f) for kind in ['brands','logos','groups'] for key,f in data[kind].items()]
    for key,f in rows:
        require(f['label'] and f['width']>0 and f['height']>0 and f['url'].startswith('https://')
                and f.get('page',f['url']).startswith('https://'), '标志或签名来源缺失 '+key)
        prefix,encoded=f['src'].split(',',1)
        raw=base64.b64decode(encoded,validate=True)
        require(prefix=='data:image/webp;base64' and raw[:4]==b'RIFF' and raw[8:12]==b'WEBP',key)
        if raw[12:16]==b'VP8X':
            size=[1+int.from_bytes(raw[i:i+3],'little') for i in (24,27)]
            require(size==[f['width'],f['height']], '素材尺寸变化 '+key)
    return data

def discs():
    albums,tracks=[],[]
    for i,p in enumerate(sorted(ROOT.glob('data/discs*.js')),1):
        raw=read(p)
        if i==1:
            a,raw=raw.split(',tracks:[]};\n',1)
            albums=json.loads(a.split('albums:',1)[1])
        tracks.extend(json.loads(raw.split('push(...',1)[1].strip()[:-2]))
    return albums,tracks

def calendar_profiles(profiles,extra):
    """Check every character against a separate reviewed month-day or pending ID."""
    index=json.loads(read('tools/calendar/baseline.json'))
    lookup={}
    for r in load('data/calendar-data.js')['birthdays']:
        require(r['id'] not in lookup and r['note'] and r['source'].startswith('https://'),'生日补充来源或重复 '+str(r['id']))
        lookup[r['id']]=r['md']
    expected={}
    for md,ids in index['days'].items():
        date.fromisoformat('2000-'+md)
        for key in ids:
            require(key not in expected,'重复生日 '+str(key))
            expected[key]=md
    pending=set()
    actual={}
    counts={}
    for cat,rows in [('idol',profiles),('staff',extra['staff']),('other',extra['other'])]:
        waiting=index['unconfirmed'][cat]
        require(set(waiting)<={p.get('i',p.get('id')) for p in rows} and len(set(waiting))==len(waiting),'待查清单 '+cat)
        pending.update(waiting)
        n=0
        for p in rows:
            key=p.get('i',p.get('id'))
            match=re.fullmatch(r'(\d{1,2})月(\d{1,2})日',p.get('bd',''))
            md=lookup.get(key)
            if match:
                require(md is None,'已有明确生日，勿覆盖 '+str(key))
                md='%02d-%02d'%tuple(map(int,match.groups()))
            if md is None:
                require(key in waiting,'未复核人物 '+str(key))
            else:
                require(key not in pending and expected.get(key)==md,'生日变动或未审核 '+str(key))
                actual[key]=md
                n+=1
        counts['birthday'+cat.title()]=n
    require(actual==expected and lookup.keys()<=actual.keys(),'生日基准与在册人物不一致')
    counts.update(birthdayPending=len(pending),birthdayDates=len(index['days']))
    return {str(k):v for k,v in actual.items()},counts


def directory_links():
    payload=load('links/data.js')
    date.fromisoformat(payload['checked'])
    topics=[t['key'] for t in payload['topics']]
    require(topics==['works','media','news','community','events'],'站点用途与分享链接不一致')
    require(all(t['hint'] and t['title'] and t['icon'] for t in payload['topics']),'用途缺说明')
    require(len(payload['categories'])==7,'旧分类链接需要保留')
    sites=payload['sites']
    ids={}
    require(len({d['id'] for d in sites})==len(sites),'站点目录重复')
    for d in sites:
        require(0<=d['cat']<len(payload['categories']) and d['links'] and d['name'],d['id'])
        require(sum(bool(l.get('home') and not l.get('group')) for l in d['links'])<=1,d['id'])
        for l in d['links']:
            # Keep existing bookmarks when a destination moves (e.g. a forum's old filtered view).
            original=l.get('original_url',l['url'])
            key=hashlib.sha256(original.encode()).hexdigest()[:16]
            require(l['id']==key and key not in ids and original.startswith('https://'),original)
            require(l['url'].startswith('https://') and l['url'] not in ids.values(),l['url'])
            require(isinstance(l.get('notice',False),bool),l['name'])
            require(not l.get('referenceOnly') or l.get('source_url'),l['name'])
            require(all(l.get(k) for k in ('label','name','description','languages','origin')),l['name'])
            require(not l.get('source_url') or l['source_url'].startswith('https://'),key)
            require(isinstance(l['projects'],list) and set(l['projects'])<=set('as cg ml sm sc gk ds va rival st kr all'.split()),key)
            use=[l['topic'],*l['also']]
            require(l['section'] and set(use)<=set(topics) and len(use)==len(set(use)),key+' 用途')
            require(re.fullmatch(r'[^。；\n]+。',l['description']) is not None,key+' 简介须为一句')
            ids[key]=l['url']
    return sites,ids

def collect():
    db=load('data/catalog.js')
    profiles=db['idols']
    groups=sorted(db['groups'], key=lambda g:g['uid'])
    require([g['uid'] for g in groups]==list(range(len(groups))),'组合永久编号不连续或重复')
    ids={str(p['i']) for p in profiles}
    for p in profiles:
        require(p.get('state') in (None,'wait','announced','play','stream','guest'),str(p['i']))
        for announcement in p.get('upcoming',[]):
            require(announcement['title'] and announcement['url'].startswith('https://') and announcement['dates'],p['cn'])
            for value in announcement['dates']:
                date.fromisoformat(value)
        if p.get('playableFrom'):
            date.fromisoformat(p['playableFrom'])
            require(p.get('state','play')=='play','实装日与状态不符 '+p['cn'])
    extra=load('data/people-data.js')
    guide=load('data/guide-data.js')
    events=guide['events']
    art=load('data/gallery-data.js')
    require(set(art)==ids and all(any(not f.get('previewOnly') for f in a) for a in art.values()),'缺少全图')
    live=load('data/archive.js')['shows']
    shows={s['id']:s for s in live}
    require(len(shows)==len(live),'公演 ID 重复')
    for s in live:
        require(set(s.get('external',{}))<={str(track[0]) for track in s['tracks']},'合唱曲序错位 '+s['id'])
    brands={p['b'] for p in profiles}
    require(len({e['id'] for e in events})==len(events),'历史编号重复')
    for e in events:
        require(re.fullmatch(r'h[a-zA-Z0-9_-]+',e['id']), e['id'])
        require(set(map(str,e.get('people',[])))<=ids and set(e.get('showLinks',[]))<=shows.keys(),e['title'])
        for key in ['lineup','guests','songBrands']:
            require(set(e.get(key,[]))<=brands,e['title'])
        require(all(u.startswith('https://') for _,u in e.get('extra',[])),e['title'])
    images=marks(ids,groups)
    albums,tracks=discs()
    for title,label,lineup,url,*fields in db['tracks']:
        if len(fields)<2: continue
        guests,row=fields
        track=tracks[row]
        require(track[0]==title and track[5] in ('cd','digital') and track[6]==lineup and
                track[7]==guests and url in albums[track[2]][3:] and not any(track[9:]),'人物录音指向有误 '+label)
    authors,signatures,urls,stats=load('data/creators-data.js')
    # Numeric positions in the compact music archive are durable identifiers.
    # Keep labels here only as a check against reordering and ID reuse.
    birthdays,calendar_counts=calendar_profiles(profiles,extra)
    identities={
        'birthday':birthdays,
        'person':{str(p['i']):p['jp'] for p in profiles},
        'directory':{p['id']:p.get('jp',p.get('node')) for k in ('staff','other','real','org') for p in extra[k]},
        'event':{e['id']:e['date'] for e in events},
        'live':{s['id']:s['d'] for s in live},
        'group':{str(g['uid']):g['name'] for g in groups},
        'track':[fingerprint(t[:6]) for t in tracks],
        'album':[fingerprint(a[:3]) for a in albums],
        'author':[a[0] for a in authors],
        'signature':[fingerprint(a) for a in signatures],
        'creditSource':[fingerprint(s) for s in urls]
    }
    counts={k:len(v) for k,v in identities.items()}
    counts.update(calendar_counts)
    counts.update({k:len(extra[k]) for k in ('staff','other','real','org')})
    counts.update({k:len(v) for k,v in images.items() if k!='groups'})
    counts.update(groupLogos=len(images['groups']),stories=len(load('data/stories.js')),nodes=len(guide['nodes']),
        glossary=len(guide['terms']),stageSongs=sum(len(s['tracks']) for s in live),
        gallery=sum(not f.get('previewOnly') for a in art.values() for f in a),
        releases=sum(t[5] not in ('game','gamecast') for t in tracks),
        credits=stats['mapped'],creditedPeople=stats['people'],versions=stats['versions'])
    sites,links=directory_links()
    counts.update(siteDirectories=len(sites),siteLinks=len(links),recordingNotes=len(load('data/archive.js')['recordings']),
                  stageNotes=sum(len(show.get('trackNotes',{})) for show in live))
    sources={}
    for pattern in ['data/*.js','assets/works/*.webp','reviews/works-art.json','reviews/store-icons.json','reviews/store-archive.json','data/art-sources.json','js/*.js','css/*.css','links/*.css','index.html','links/index.html','tools/profile-genders.tsv','tools/build_locale.py','links/*.js','assets/icons/*.png','tools/calendar/*.json','tools/home-previews.json','tools/version-review.json','tools/shows/*.json','tools/titles/*.json','tools/readings/*.tsv','tools/zh_titles/*.tsv','tools/zh_titles/*.json','tools/intl_titles/*.json','tools/alias_*.py','tools/build_titles.py']:
        for f in sorted(ROOT.glob(pattern)):
            sources[f.relative_to(ROOT).as_posix()]=hashlib.sha256(f.read_bytes()).hexdigest()
    summaries=json.loads(read('tools/titles/summary.json'))
    counts.update(verifiedOriginals=len(load('data/origins.js')),songKeys=summaries['works'],titleAliases=summaries['aliases'])
    snapshot={'counts':counts,'byProject':dict(sorted(Counter(p['b'] for p in profiles).items())),
              'lastIncluded':{'show':max(s['d'] for s in live),'release':max(a[1] for a in albums),
              'event':max(e['date'] for e in events)},'dataFiles':sources}
    return identities,snapshot,{'preview':[(day,p['i'],a['title']) for p in profiles for a in p.get('upcoming',[]) for day in a['dates']],'show':[(s['d'],s['id'],s['n']) for s in live],
        'release':[(a[1],i,a[0]) for i,a in enumerate(albums)],'event':[(e['date'],e['id'],e['title']) for e in events]}

def inspect(old,current):
    for kind,values in old.items():
        new=current[kind]
        seq=isinstance(values,list)
        for k,previous in enumerate(values) if seq else values.items():
            if (seq and k>=len(new)) or (not seq and k not in new) or new[k]!=previous:
                yield f'{kind}/{k}'

def public_metadata(info):
    data={k:info[k] for k in ['version','checkedThrough']}
    data.update({k:v for k,v in info['snapshot'].items() if k!='dataFiles'})
    return 'window.NAVI_RELEASE='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'

def release(action='check',until=None,since=None,allow=(),version=None):
    info=json.loads(read(META))
    if action=='bump':
        require(version and re.fullmatch(r'\d+\.\d+\.\d+',version),'需要 x.y.z 版本号')
        html=read('index.html')
        (ROOT/'index.html').write_text(re.sub(r'(?<=\?v=)[\d.]+',version,
            re.sub(r'(?<=data-version=")[\d.]+',version,html)),encoding='utf-8')
        links=ROOT/'links/index.html'
        links.write_text(re.sub(r'(?<=\?v=)[\d.]+',version,read(links)),encoding='utf-8')
        info['version']=version
        save(META,info,2)
        (ROOT/'release.js').write_text(public_metadata(info),encoding='utf-8')
        return
    old=json.loads(read(LEDGER)) if LEDGER.exists() else {}
    _,site_ids=directory_links()
    pins=ROOT/'js/site-pins.js'
    expected=' const known=new Set('+json.dumps(sorted(site_ids),separators=(',',':'))+');'
    if action=='record':
        pins.write_text(re.sub(r'(?m)^ const known=new Set.*$',expected,read(pins)),encoding='utf-8')
    elif action=='check':
        require(expected in read(pins),'请同步收藏编号')
    now,status,recent=collect()
    errors=list(inspect(old,now))
    prior=info.get('snapshot',{})
    changes=[k for k,v in status['dataFiles'].items() if prior.get('dataFiles',{}).get(k)!=v]
    print('数据变动',', '.join(changes) or '无','旧编号冲突',len(errors),errors[:15])
    for k,n in status['counts'].items():
        was=prior.get('counts',{}).get(k,0)
        if was!=n: print(k,was,'→',n)
    if action=='diff':
        lo=since or date.fromisoformat(info['checkedThrough'])
        hi=until or date.max
        require(lo<=hi,'起止日期倒置')
        for kind,entries in recent.items():
            matches=[x for x in entries if x[0] and lo<=date.fromisoformat(x[0])<=hi]
            print('已入库',kind,len(matches),'条')
            for day,key,title in sorted(matches):print(day,key,title)
        return
    require(set(errors)==set(allow),'禁止自动重排旧编号，逐条核对 registry.json '+str(errors[:10]))
    v=info['version']
    html=read('index.html')
    require(set(re.findall(r'(?:\?v=|data-version=")([\d.]+)',html))=={v},'缓存版本不统一')
    require(set(re.findall(r'\?v=([\d.]+)',read('links/index.html')))=={v},'站点目录缓存版本不统一')
    require(re.findall(r'data-news-version="([\d.]+)"',read('js/sky.js'))==[v],'请同步站内版本摘要 js/sky.js')
    if action=='record':
        require(all(date.fromisoformat(day)>until for day,_,_ in recent['preview']) if until else False,'预告已到期，核查实际出演或延期后再发布')
        require(old or not prior,'缺少旧版 registry.json，先从上个版本恢复')
        for kind,records in old.items():
            values=now[kind]
            require(set(records)<=values.keys() if isinstance(values,dict) else len(records)<=len(values),'禁止删除已发布编号 '+kind)
        require(until and until>=date.fromisoformat(info['checkedThrough']),'补录须提供核对截止日')
        info.update(checkedThrough=until.isoformat(),snapshot=status)
        save(LEDGER,now)
        save(META,info,2)
        (ROOT/'release.js').write_text(public_metadata(info),encoding='utf-8')
    else:
        require(read('release.js')==public_metadata(info),'请同步网页版本信息')
        require(old==now and prior==status,'数据有变动，请先 diff 和审校，再 record')
        require(max(status['lastIncluded'].values())<=info['checkedThrough'],'预告不得混入已发生记录')
        print('编号、标识、签名、时间线、发布快照及缓存版本一致',v)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('action',choices=['check','diff','record','bump'],nargs='?',default='check')
    ap.add_argument('--since',type=date.fromisoformat)
    ap.add_argument('--through',type=date.fromisoformat)
    ap.add_argument('--version')
    ap.add_argument('--reviewed',action='append',default=[],help='record only, e.g. author/123')
    a=ap.parse_args()
    if a.action!='record' and a.reviewed:ap.error('--reviewed is allowed only when recording reviewed changes')
    release(a.action,a.through,a.since,a.reviewed,a.version)
