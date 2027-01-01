"""Validate the identity ledger and export verified reading links only."""
import argparse
from collections import Counter
from datetime import date
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
LEDGER = 'reviews/reading.json'
# Site, public label, language, allowed domains. Labels distinguish a profile
# from a named passage in an article or a detail in a production credit.
SITES = {
    'official': ('偶像名鉴','ja','idollist.idolmaster-official.jp'),
    'gakumas': ('学园名册','ja','gakuen.idolmaster-official.jp'),
    'valiv': ('vα-liv 人物档案','ja','idolmaster-official.jp'),
    'special': ('极月学园角色介绍','ja','idolmaster-official.jp'),
    'roster': ('作品角色名录','ja','millionlive-anime.idolmaster-official.jp imas-cinderella.com imas-sidem.com starlit-season.idolmaster.jp'),
    'crew': ('动画制作署名','ja','imas-sidem.com'),
    'story': ('动画剧情介绍','ja','millionlive-anime.idolmaster-official.jp'),
    'letter': ('总监告别信','ja','idolmaster.jp'),
    'talk': ('动画官网专访','ja','www.idolmaster-anime.jp'),
    'moegirl': ('萌娘百科','zh','zh.moegirl.org.cn'),
    'nico': ('ニコニコ大百科','ja','dic.nicovideo.jp'),
    'pixiv': ('pixiv 百科','ja','dic.pixiv.net'),
    'project-imas': ('Project iM@S Wiki','en','project-imas.wiki'),
    'jawiki': ('维基百科','ja','ja.wikipedia.org'),
    'kin': ('维基百科 · 亲属记载','ja','ja.wikipedia.org'),
    'profile': ('个人履历','ja','edu.kanki-pub.co.jp phyz.tokyo'),
    'interview': ('人物访谈','ja','www.famitsu.com news.denfaminicogamer.jp dengekionline.com www.lisani.jp realsound.jp'),
    'report': ('任职报道','ja','news.denfaminicogamer.jp'),
    'credits': ('作品署名','ja','imas-db.jp')
}
CORE = {'moegirl','project-imas','nico','pixiv','jawiki'}


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def unique(fields):
    obj = dict(fields)
    check(len(obj)==len(fields),'同一人物或来源重复')
    return obj


def data(name):
    return json.loads((ROOT/f'data/{name}.js').read_text().split('=',1)[1].strip().rstrip(';'))


def validate_url(key, site, url, person):
    u = urlsplit(url)
    check(u.scheme=='https' and u.netloc in SITES[site][2].split() and len(u.path)>1 and
          not re.search(r'[\s<>"\\\x00-\x1f]|%(?![a-fA-F0-9]{2})',url) and
          not re.search(r'[\x00-\x1f]', unquote(url)), f'非法地址 {key} {site} {url}')
    if site in ('official','valiv'):
        check(person.get('official')==url, f'原档案地址不同 {key}')
    if site in ('nico','pixiv'):
        check(u.path.startswith('/a/') and len(u.path)>3, f'必须是词条 {key}')
    if site in ('jawiki','kin'):
        check(u.path.startswith('/wiki/'), f'必须是条目 {key}')
    if site in ('moegirl','project-imas','nico','pixiv','jawiki','kin'):
        check(not u.query and not re.search(r'(?:Special:|特別:|特殊:|/search/)',unquote(u.path),re.I),
              '不能使用搜索页 '+url)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group(required=True)
    modes.add_argument('--check',action='store_true')
    modes.add_argument('--write',action='store_true')
    parser.add_argument('--base',help='检查已发布链接的保留情况')
    args = parser.parse_args()
    doc = json.loads((ROOT/LEDGER).read_text(encoding='utf8'),object_pairs_hook=unique)
    date.fromisoformat(doc['checked'])
    db = data('people-data')
    people = {str(p['i']):p for p in data('catalog')['idols']}
    people.update({p['id']:p for category in ['staff','other','real'] for p in db[category]})
    check(set(doc['people'])==set(people),'人物范围与现有图鉴不一致')
    entries, owners, counts = {}, {}, Counter()
    for key, p in people.items():
        row = doc['people'][key]
        checks = row['checks']
        check(key==row['id'] and row['name']==p['jp'] and CORE<=checks.keys()<=SITES.keys(), '身份或核查范围有误 '+key)
        links = {}
        for site, item in checks.items():
            status = item['status']
            check(status in ('verified','blocked','unknown','ambiguous') and
                  item['evidence'].strip() and ('url' in item)==(status=='verified'), f'状态有误 {key} {site}')
            if status!='verified':
                continue
            url = item['url']
            validate_url(key,site,url,p)
            if site!='interview':
                check(owners.setdefault(unquote(url),key)==key,'跨人物共用专页 '+url)
            links[site] = url
            counts[site] += 1
        if p.get('official'):
            check(p['official'] in links.values(), '遗漏已有官方资料 '+key)
        if links:
            entries[key] = links
    if args.base:
        base = subprocess.check_output(['git','rev-parse','--verify','--end-of-options',args.base+'^{commit}'],cwd=ROOT).decode().strip()
        if subprocess.run(['git','cat-file','-e',base+':'+LEDGER],cwd=ROOT,stderr=subprocess.DEVNULL).returncode==0:
            old = json.loads(subprocess.check_output(['git','show',base+':'+LEDGER],cwd=ROOT))
            for key,row in old['people'].items():
                for site,it in row['checks'].items():
                    if it['status']=='verified' and entries.get(key,{}).get(site)!=it['url']:
                        result=doc['people'][key]['checks'][site]
                        check(result.get('previous')==it['url'] and result.get('reason','').strip(),
                              f'变更须保留 previous 和 reason {key} {site}')
    dest = ROOT/'data/reading.js'
    public = dict(sites={k:v[:2] for k,v in SITES.items()},entries=entries)
    result = 'window.ATLAS_READING='+json.dumps(public,separators=(',',':'),ensure_ascii=False)+';\n'
    if args.write:
        dest.write_text(result, encoding='utf8')
    else:
        check(dest.read_text(encoding='utf8')==result, '请从审核记录重新生成 data/reading.js')
    print('延伸阅读',len(entries),'/',len(people),'人，',sum(counts.values()),'条',dict(counts))


if __name__=='__main__':
    main()
