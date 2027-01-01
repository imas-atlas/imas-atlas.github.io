"""Build static lookup tables for iM@S Atlas. No network, no changes to music data."""
from collections import Counter, defaultdict
from pathlib import Path
import argparse
import hashlib
import json
import re
import unicodedata as ud
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'tools' / 'titles'
TYPES = ['intl', 'zhOfficial', 'zh', 'zhAlt', 'en', 'loan', 'fan', 'kana', 'romaji']
FILES = ['readings', 'chinese', 'intl']
def dump(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
def load(p):
    return json.loads(p.read_text(encoding='utf-8'))
def norm(s):
    return ' '.join(ud.normalize('NFKC',s).lower().split())
def require(ok, message):
    if not ok:
        raise ValueError(message)
def make(catalog, path, write=False, audit=None, review=False):
    data = load(catalog)
    by_key = {s['key']:s for s in data}
    require(len(data)==len(by_key) and all(x['i']==i for i,x in enumerate(data)), 'Unstable catalog')
    chars = load(BASE/'han.json')
    table = str.maketrans({a:b for a,b in chars.split()})
    def form(s):
        v = norm(s).replace('@','a').translate(table)
        v = ''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in v)
        v = ud.normalize('NFC',re.sub('[\u0300-\u036f]','',ud.normalize('NFD',v)))
        return ''.join(c for c in v if not c.isspace() and not ud.category(c).startswith(('P','S')) and c not in '\u200b\ufe0f\ufe0e')
    grouped = defaultdict(list)
    omit={(k,n) for k,n,reason in load(BASE/'omit.json') if reason}
    raw=defaultdict(set)
    for f in FILES:
        for i,kind,name,source in load(path/(f+'.json')):
            require(isinstance(i,int) and 0<=i<len(data) and kind in TYPES,(f,i,kind))
            name=' '.join(name.split())
            require(name and len(name)<=256 and not re.search(r'[\x00-\x1f]|</?script',name,re.I),(f,i,kind,name))
            src=urlsplit(source)
            require((src.scheme in ('https','http') and src.hostname and not src.username) or
                    (kind in ('kana','romaji','loan') and source.startswith(('规则:','校读:','规则：','校读：'))),
                    (i,source))
            if (data[i]["key"],name) in omit:continue
            raw[i].add(kind)
            if norm(name)!=norm(data[i]['name']):
                grouped[i].append((kind,name,source))
    rows=[];sources={};counts=Counter();collisions=defaultdict(set)
    brands=defaultdict(Counter);pending=[];all_names=[];missing=Counter()
    for i,s in enumerate(data):
        b=brands[s['brand']];b['total']+=1
        k=s['key'];original=s['name'];seen=set();ns=[];types=set()
        if form(original):collisions[form(original)].add(k)
        for typ,n,source in sorted(grouped[i],key=lambda x:(TYPES.index(x[0]),not x[2].startswith('https'),x[1],x[2])):
            if norm(n) in seen:continue
            seen.add(norm(n));types.add(typ);counts[typ]+=1
            # Full provenance stays in the versioned language tables. Link the
            # public reference directly when a translation is displayed.
            ref=-1
            if typ not in ('kana','romaji') and source.startswith(('https://','http://')):
                ref=sources.setdefault(source,len(sources))
            ns.append([typ,n,ref])
            if form(n):collisions[form(n)].add(k)
            all_names.append([k,original,s['brand'],typ,n,source])
        rows.append([k,ns])
        if ns:b['extra']+=1
        if 'intl' in raw[i]:b['intl']+=1
        if 'romaji' in raw[i]:b['roman']+=1
        if 'kana' in raw[i]:b['kana']+=1
        gaps=[]
        for label,kinds in [('zh',{'zh','zhAlt','zhOfficial','fan'}),('western',{'intl','loan','en'}),('reading',{'kana','romaji'})]:
            if (raw[i] if label=='reading' else types)&kinds:b[label]+=1
            else:gaps.append(label);missing[label]+=1
        if gaps:pending.append([k,original,s['brand'],gaps])
    conflicts={n:sorted(keys) for n,keys in sorted(collisions.items()) if len(keys)>1}
    fingerprint=hashlib.sha256(dump([[s['key'],s['name'],s['brand']] for s in data]).encode()).hexdigest()
    summary={'catalog':fingerprint,'works':len(rows),'extra':sum(bool(n) for _,n in rows),
             'aliases':sum(counts.values()),'entries':dict(sorted(counts.items())),
             'byBrand':dict(sorted(brands.items())),'missing':missing,'collisions':len(conflicts)}
    riskfile=BASE/'reviewed.json'
    prior=load(riskfile) if riskfile.exists() else {}
    risk_delta={q:[prior.get(q),conflicts.get(q)] for q in sorted(prior.keys()|conflicts.keys()) if prior.get(q)!=conflicts.get(q)}
    if audit:
        previous={}
        for js in sorted(ROOT.glob('data/titles[0-9][0-9].js')):
            payload=json.loads(js.read_text().splitlines()[1].split('=',1)[1].rstrip(';'))
            if isinstance(payload,list):previous.update(payload)
        current=dict(rows)
        def names(v):
            return [[t,x] for t,x,_ in v] if v is not None else None
        changed={k:[names(previous.get(k)),names(current.get(k))] for k in sorted(previous.keys()|current.keys())
                 if names(previous.get(k))!=names(current.get(k))}
        audit.mkdir(parents=True,exist_ok=True)
        for fn,obj in [('changed',changed),('new-risks',risk_delta),('collisions',conflicts),('unmapped',pending),('evidence',all_names)]:
            (audit/(fn+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=1)+'\n')
    if risk_delta and not review:
        raise ValueError(f'{len(risk_delta)} collision changes. Review new-risks.json, then use --reviewed with --write.')
    def split(items):
        chunks=[];a=[];size=0
        for row in items:
            n=len(dump(row).encode())+1
            if size+n>76000:
                chunks.append(a);a=[];size=0
            a.append(row);size+=n
        if a:chunks.append(a)
        return chunks
    pieces=[{'count':len(rows),'han':chars}]+[{'sources':s} for s in split(list(sources))]+split(rows)
    files={'tools/titles/reviewed.json':json.dumps(conflicts,ensure_ascii=False,indent=1)+'\n'}
    for n,part in enumerate(pieces):
        fn='data/titles%02d.js'%n
        files[fn]='window.NAVI_TITLES??=[];\nwindow.NAVI_TITLES[%d]='%n+dump(part)+';\n'
    changed=[];manifest=ROOT/'index.html'
    old=manifest.read_text()
    html=re.sub(r'(?<=js/relations\.js )(?:(?:data/titles\d+|js/title-search)\.js )*(?=js/search\.js)',lambda m:' '.join(k for k in files if k.endswith('.js'))+' js/title-search.js ',old)
    require('js/title-search.js js/search.js' in html,'Missing manifest')
    files['index.html']=html
    files['tools/titles/summary.json']=json.dumps(summary,ensure_ascii=False,indent=2)+'\n'
    prev=BASE/'summary.json'
    if prev.exists():
        last=load(prev);print('Delta:',{k:summary[k]-last[k] for k in ['works','extra','aliases','collisions']})
    for name,body in files.items():
        f=ROOT/name
        if not f.exists() or f.read_text()!=body:
            changed.append(name)
            if write:f.write_text(body)
    for f in ROOT.glob('data/titles[0-9][0-9].js'):
        if f.relative_to(ROOT).as_posix() not in files and f.read_text().startswith('window.NAVI_TITLES??=[];'):
            changed.append(f.relative_to(ROOT).as_posix())
            if write:f.unlink()
    print('Catalog:',dump(summary));print('Changed:',changed)
    if not write:require(not changed,'Regenerate title tables with --write after review.')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path,help='catalog.json, readings.json, chinese.json and intl.json')
    p.add_argument('--audit',type=Path)
    p.add_argument('--write',action='store_true')
    p.add_argument('--reviewed',action='store_true',help='Record reviewed same-name sets')
    a=p.parse_args()
    make(a.folder/'catalog.json',a.folder,a.write,a.audit,a.reviewed)
