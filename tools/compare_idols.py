"""Read the public directory into a review report. Never writes to the catalog."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import subprocess,json,re,html,sys,unicodedata as ud
BASE=Path(__file__).resolve().parents[1]
db=json.loads((BASE/'data/catalog.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
def text(s):
 return re.sub(r'\s','',ud.normalize('NFKC',html.unescape(re.sub('<[^>]*>','',s))))
def one(p):
 n=p['i']
 url=p.get('url') or f'https://idollist.idolmaster-official.jp/search/detail/{n}'
 row=dict(id=n,brand=p['b'],name=p['jp'],url=url)
 if not url.startswith('https://idollist.idolmaster-official.jp/'):return dict(row,status='manual')
 f=out/(str(n)+'.html')
 if not f.is_file():
  r=subprocess.run(['curl','-fsSL','--compressed','--max-time','20',url],capture_output=True)
  if r.returncode or b'idol-name' not in r.stdout:return dict(row,status='unavailable')
  f.write_bytes(r.stdout)
 src=f.read_text(encoding='utf8')
 d=dict((text(k),text(v))for k,v in re.findall(r'<dt>(.*?)</dt>\s*<dd>(.*?)</dd>',src,re.S))
 m=re.search(r'class="idol-name[^"]*">\s*<h1>\s*<span.*?>(.*?)</span>(.*?)</h1>(?:\s*<p>\s*<span>CV</span>(.*?)</p>)?',src,re.S)
 if not m:return dict(row,status='unavailable')
 fields=dict(zip(('yomi','jp','cv'),[text(s or '') for s in m.groups()]))
 for field,key in [('age','年齢'),('height','身長'),('bd','誕生日')]:
  if key in d:fields[field]=d[key].replace('歳','')
 dif={k:[p[k],v] for k,v in fields.items() if text(p[k])!=v}
 return dict(row,status='review' if dif else 'match',dif=dif,origin=d.get('出身地'),blood=d.get('血液型'))
if __name__=='__main__':
 out=Path(sys.argv[1]).resolve()
 if BASE==out or BASE in out.parents:raise SystemExit('Use a separate private cache outside the public web root')
 out.mkdir(exist_ok=True,parents=True)
 with ThreadPoolExecutor(max_workers=5) as pool:
  result=list(pool.map(one,db['idols']))
 (out/'report.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
 from collections import Counter
 print(Counter(r['status'] for r in result))
