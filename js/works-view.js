'use strict';
// All indexes here are derived. Never infer a cast credit from a song match.
window.AtlasWorks=(()=>{
 const {items:works,episodes,moments}=window.ATLAS_WORKS;
 const byId=new Map(works.map(w=>[w.id,w])),byEvent=new Map(),series=new Map(),roles=new Map(),cues=new Map();
 const families={'游戏':['游戏'],'动画':['动画'],'漫画':['漫画'],'小说与故事':['小说','网络故事'],'广播与音声':['广播与节目','有声作品'],'影视与舞台':['真人影视','舞台剧','其他影像'],'其他出版物':['其他出版物']};
 const projects=['765 本家','灰姑娘女孩','百万现场','SideM','闪耀色彩','学园偶像大师','Dearly Stars','Jupiter','XENOGLOSSIA','.KR','vα-liv','跨企划'];
 const nodes={'765 本家':'as','灰姑娘女孩':'cg','百万现场':'ml','SideM':'sm','闪耀色彩':'sc','学园偶像大师':'gk','Dearly Stars':'ds','vα-liv':'va'};
 const label=w=>w.cn||w.title;
 const fold=x=>String(window.AtlasLocale?.fold(String(x||''))??x).normalize('NFKC').toLowerCase().replace(/@/g,'a').replace(/[\s\p{P}\p{S}]/gu,'');
 const clean=x=>String(x).normalize('NFKC').replace(/\s/g,'');
 const link=(slug,content,cls='')=>`<button type="button" class="${cls}" data-work="${safe(slug)}">${content}</button>`;
 const ext=(url,title)=>`<a target="_blank" rel="noopener noreferrer" href="${safe(url)}">${safe(title)} ${Sky.ic('ext',14)}</a>`;
 const nameOf=e=>`${label(byId.get(e.work))} · 第 ${e.no} 集`;
 const episodeLink=e=>link(e.work+'/'+e.no,safe(nameOf(e)));
 const rows=(m,k)=>m.get(k)||[];
 function add(m,k,v){if(!m.has(k))m.set(k,[]);const a=m.get(k);if(!a.includes(v))a.push(v)}
 for(const w of works)for(const id of w.eventIds||[])byEvent.set(id,w);
 for(const e of episodes)add(series,e.work,e);
 const formatYear=w=>w.year?String(w.year)+(w.yearBasis==='影院先映'?' 先映':['单行本首发','连载决定公告','增订版发行'].includes(w.yearBasis)?' '+w.yearBasis:['现存早期记录','可追溯年份'].includes(w.yearBasis)?' 有记录':''):'日期未定';
 const group=w=>Object.keys(families).find(k=>families[k].includes(w.category));
 const info=w=>[...new Set([formatYear(w),w.kind,w.scope==='作品与系列'||w.scope==='分季'?'':w.scope].filter(Boolean))].join(' · ');
 let indexed=false,profileMap=new Map(),tokens=new Map(),themeSongs=new Map();
 const castKey=(e,s)=>byId.get(e.work)?.brands.includes('XENOGLOSSIA')?null:profileMap.get(clean(s));
 function songKey(s){
  const api=Live.network,k=api.songKey(s.title);
  return api.music.has(k)?k:null
 }
 // One parser for the catalogue, global results and autocomplete. Season offsets
 // belong to a specific series. URL fragments always retain the official number.
 const unitTerms=['イルミネーションスターズ','アンティーカ','放課後クライマックスガールズ','アルストロメリア','ストレイライト','ノクチル'];
 const unitNames=id=>[units[id]?.name,units[id]?.cn,unitTerms[id]].filter(Boolean);
 const unitButtons=ids=>(ids||[]).map(id=>'<button data-unit="'+id+'"><span translate="no">'+safe(tag(units[id]))+'</span>'+((units[id].cn&&units[id].cn!==tag(units[id]))?' · '+safe(units[id].cn):'')+'</button>').join('');
 const partsFor=e=>[e.title,...e.people.flatMap(n=>[n,castKey(e,n)?.cn]),...e.songs.map(s=>s.title),...(e.groups||[]).flatMap(unitNames)].filter(Boolean).map(fold);
 const epTerms=new Map(),personWorks=new Map(),unitEpisodes=new Map(),unitWorks=new Map();
 const namesFor=w=>[w.title,w.cn,...w.aliases||[]].filter(Boolean).map(fold);
 const matchesAll=(fields,parts)=>parts.every(x=>fields.some(n=>n.includes(x)));
 function query(raw){
  index();
  const text=String(raw).normalize('NFKC').trim(),key=fold(text);
  // Validate numerical syntax before punctuation folding can erase signs.
  if(/(?:第|ep(?:isode)?\.?|#)\s*[\p{Pd}+−]|[\p{Pd}+−]\s*\d+\s*(?:集|話|话)$|\d[.,]\d+\s*(?:集|話|话)$/iu.test(text)||
     /\s[\p{Pd}+−]\s*\d+$/u.test(text)&&!works.some(w=>[w.title,w.cn,...w.aliases||[]].some(v=>v&&clean(v)===clean(text))))
   return {found:new Map(),hits:[],numbered:true};
  const episode=text.match(/(?:第\s*|ep(?:isode)?\.?\s*|#\s*)(\d{1,4})\s*(?:集|話|话)?$|(\d{1,3})\s*(?:集|話|话)$|\s+(\d{1,3})$/i);
  const prefix=episode?text.slice(0,episode.index).trim():text;
  const suffix=/(?:第?([12一二])季|([12])(?:st|nd)season|season([12])|第([12一二])期|s([12]))$/;
  const season=fold(prefix).match(suffix);
  const base=season?fold(prefix).slice(0,season.index):fold(prefix);
  const seasonNo=season?('1一'.includes(season.slice(1).find(Boolean))?1:2):0;
  const families=[['V017','V018'],['V071','V073']];
  const pair=season&&base&&families.find(ids=>ids.some(id=>
   namesFor(byId.get(id)).some(t=>t===base||t.replace(suffix,'')===base)));
  const typedSeason=!!pair;
  const numericTitle=episode?.[3]&&works.some(w=>namesFor(w).includes(key));
  const numbered=episode&&(!episode[3]||typedSeason||!numericTitle&&
     [...series.keys()].some(id=>namesFor(byId.get(id)).includes(fold(prefix))));
  const term=numbered?prefix:text,q=fold(term);
  // Keep literal titles intact. Joint searches accept the same separators as global search.
  const terms=term.split(/\s*(?:×|\+|\s&\s|、|,|，)\s*/u);
  const joint=terms.length>1&&terms.length<=6&&terms.every(t=>fold(t))&&!works.some(w=>namesFor(w).includes(key));
  const parts=typedSeason?[]:numericTitle?[key]:(joint?terms:term.split(/\s+/)).map(fold).filter(Boolean);
  const epNo=numbered?Number(episode[1]||episode[2]||episode[3]):null;
  const hits=[],found=new Map();
  for(const w of works){
   const names=namesFor(w), fields=tokens.get(w.id);
   if(typedSeason&&w.id!==pair[seasonNo-1])continue;
   if(numbered&&!series.has(w.id))continue;
   const exact=names.includes(key),complete=names.some(x=>x.includes(key));
   if(!numbered&&!typedSeason&&(complete||matchesAll(fields,parts)))found.set(w,exact?0:complete?2:4);
   const scope=[...names,fold(w.brand),fold(w.kind)];
   for(const e of rows(series,w.id)){
    if(numbered){
     const n=w.id==='V018'&&typedSeason&&epNo>=1&&epNo<=12?epNo+13:epNo;
     if(e.no!==n)continue
    }
    const local=epTerms.get(e);
    if(!numbered&&!typedSeason&&!parts.some(x=>local.some(t=>t.includes(x)))&&!local.includes(key))continue;
    if(!local.includes(key)&&!names.includes(q)&&!matchesAll([...scope,...local],parts))continue;
    if(!found.has(w))found.set(w,numbered||typedSeason?1:4);
    hits.push({id:e.work+'/'+e.no,title:nameOf(e),sub:e.title,rank:numbered?-3:local.includes(key)?1:4})
   }
  }
  return {found,hits,numbered:!!numbered}
 }
 function forGroup(id){
  index();
  return linked('相关作品与分集',rows(unitWorks,id).map(w=>link(w.id,safe(label(w)))).join('')+rows(unitEpisodes,id).map(episodeLink).join(''))
 }
 const localImage=key=>window.WORK_ART?.[key]||'assets/works/'+key+'.webp';
 function iconFor(id,platform='appStore'){
  const w=byId.get(id),key=w?.icons?.[platform]||w?.archiveIcon;
  return key?'<img class="wk-icon" width="28" height="28" decoding="async" alt="" src="'+localImage(key)+'">':''
 }
 document.addEventListener('error',event=>{
  const el=event.target;
  if(el.matches?.('.wk-art img')){
   const box=el.parentNode;box.classList.remove('wk-image');box.textContent=box.dataset.medium
  }else if(el.matches?.('.wk-icon'))el.remove()
 },true);

 function index(){
  if(indexed)return;
  for(const p of [...people.values(),...Directory.all]){
   const key=clean(p.jp||p.cn);
   if(profileMap.has(key))profileMap.set(key,null);
   else profileMap.set(key,p)
  }
  for(const e of episodes){
   epTerms.set(e,partsFor(e));
   for(const id of e.groups||[])add(unitEpisodes,id,e);
   for(const n of e.people){
    const p=castKey(e,n);
    if(p)add(roles,p.i??p.id,e)
   }
   if(e.work!=='V001')for(const s of e.songs){
    const k=songKey(s);if(k)add(cues,k,e)
   }
  }
  for(const w of works){
   const values=[...(w.groups||[]).flatMap(unitNames),...(w.songs||[]),w.title,w.cn,w.brand,w.kind,w.category,w.year,...w.aliases||[]];
   for(const e of rows(series,w.id)){
    values.push(...(e.groups||[]).flatMap(unitNames),e.title,...e.people.flatMap(n=>[n,castKey(e,n)?.cn]),...e.songs.map(s=>s.title))
   }
   for(const h of eventsFor(w)){
    const k=h.song&&songKey({title:h.song});
    if(k)add(themeSongs,k,w)
   }
   for(const n of w.people||[]){
    const p=castKey({work:w.id},n);
    values.push(n,p?.cn);
    if(p)add(personWorks,p.i??p.id,w)
   }
   for(const id of w.groups||[])add(unitWorks,id,w);
   for(const title of w.songs||[]){const k=songKey({title});if(k)add(themeSongs,k,w)}
   tokens.set(w.id,values.filter(Boolean).map(fold))
  }
  indexed=true
 }
 const eventsFor=w=>(w.eventIds||[]).map(id=>window.NAVI.events.find(e=>e.id===id)).filter(Boolean);
 function linked(title,content){return content?`<details class="wk-linked"><summary>${safe(title)}</summary><div class="wk-pills">${content}</div></details>`:''}
 function forPerson(id){
  index();const list=rows(roles,id);
  return linked('主要出场动画 · '+list.length+' 集',list.map(episodeLink).join(''))+linked('相关作品',rows(personWorks,id).map(w=>link(w.id,safe(label(w)))).join(''))
 }
 function forEvent(id){const w=byEvent.get(id);return w?'<div class="wk-pills">'+link(w.id,'作品 · '+safe(label(w)))+'</div>':''}
 function forSong(k){
  index();const a=rows(cues,k),b=rows(themeSongs,k);
  return linked('动画用曲 · '+a.length+' 集',a.map(e=>link(e.work+'/'+e.no,safe(nameOf(e)+' · '+e.songs.filter(s=>songKey(s)===k).map(s=>s.use).join(' / ')))).join(''))+
   linked('关联作品',b.filter(w=>!a.some(e=>e.work===w.id)).map(w=>link(w.id,safe(label(w)))).join(''))
 }
 function moment(m,inLive){
  const s=LIVE_DB.shows.find(x=>x.id===m.show);
  const target=m.term?`<button data-guide="terms/all/${encodeURIComponent(m.term)}">词条 · ${safe(m.term)}</button>`:episodeLink(series.get(m.work).find(e=>e.no===m.no));
  return `<details class="wk-linked"><summary>${inLive?'现场回顾':'相关现场 · '+s.d} · 含剧透</summary><p>${safe(m.text)}</p><div class="wk-pills">${inLive?target:Live.network.trigger(s,'查看这场 Live ›')}${ext(m.source,m.label)}</div></details>`
 }
 function forTerm(term){return moments.filter(m=>m.term===term).map(m=>moment(m,false)).join('')}
 function forLive(s){
  index();const seen=new Set(),out=[];
  for(const r of s.tracks){
   if(!r.key||seen.has(r.key)||r[5]||!cues.has(r.key))continue;
   seen.add(r.key);
   out.push(`<div><strong>${safe(r[1])}</strong><div class="wk-pills">${rows(cues,r.key).map(episodeLink).join('')}</div></div>`)
  }
  return moments.filter(m=>m.show===s.id).map(m=>moment(m,true)).join('')+(out.length?`<details class="wk-linked"><summary>动画中出现的同名曲 · ${out.length} 首</summary><p>动画与现场的演唱者、编曲可能不同。</p>${out.join('')}</details>`:'')
 }
 const initial=()=>({q:'',group:'',brand:'',year:'',scope:'',order:'desc',limit:24});
 let f=initial(),slug='';
 function read(hash){
  const [s,query]=hash.slice(6).split('?'),q=new URLSearchParams(query||'');
  slug=s.replace(/^\//,'');f=initial();
  for(const k of ['q','group','brand','year','scope'])f[k]=(q.get(k)||'').slice(0,100);
  if(q.get('order')==='asc')f.order='asc';
  f.limit=Math.max(24,Math.min(480,Math.floor(Number(q.get('limit'))||24)))
 }
 function path(next=slug){
  const q=new URLSearchParams(),base=initial();
  for(const k of Object.keys(base))if(f[k]!==base[k])q.set(k,f[k]);
  return '#works'+(next?'/'+next:'')+(q.size?'?'+q:'')
 }
 function open(next){
  const dest=next.startsWith('#works')?next:'#works'+(next?'/'+next:'');
  NaviHistory.push('page');if(modal.open)hide();Guide.exit();reset();page='works';
  read(dest);all();pageTop();NaviHistory.save()
 }
 function mast(w,detail=false){
  const art=w.art?(window.WORK_ART?.[w.art]||'assets/works/'+w.art+'.webp'):'';
  return `<span class="wk-art${art?' wk-image':''}" data-medium="${group(w)}">${art?`<img ${detail?'':'loading="lazy" decoding="async"'} alt="" src="${art}">`:`${Sky.ic(w.category==='游戏'?'star':w.category==='动画'?'works':'book',30)}<b>${safe(w.category)}</b>`}</span>`
 }
 const badge=w=>series.has(w.id)?rows(series,w.id).length+' 集':w.stores?'日区商店':w.status||w.category;
 function cardTitle(w){
  // A full-width at sign is treated as an East Asian break opportunity by browsers.
  return safe(label(w)).replace(/[A-Za-z]+＠[A-Za-z]+/g,'<span class="wk-word">$&</span>')
 }
 function card(w){
  return link(path(w.id),mast(w)+`<span class="wk-meta"><small>${iconFor(w.id)}${safe(w.brand)}<i>${safe(badge(w))}</i></small><strong${w.cn?'':' translate="no"'}>${cardTitle(w)}</strong><span>${safe(info(w))}</span></span>`,'wk-card')
 }
 const btn=(k,v,title,on=false)=>`<button type="button" data-wk="${k}" data-value="${safe(v)}" aria-pressed="${on}">${safe(title)}</button>`;
 const choose=(k,title,choices)=>`<select aria-label="${title}" data-wk="${k}"><option value="">${title}</option>${choices.map(v=>`<option value="${safe(v)}" ${String(v)===f[k]?'selected':''}>${safe(v)}</option>`).join('')}</select>`;
 function catalog(){
  return `<div class="wk-title"><div><h1>作品库</h1><p>${works.length} 条作品与版本 · ${episodes.length} 集动画</p></div>
   <label>${Sky.ic('search',20)}<input id="wk-q" type="search" placeholder="作品名、人物、组合、歌曲或集号" aria-label="在作品库中搜索" maxlength="100" value="${safe(f.q)}"></label></div>
   <div class="wk-types">${['',...Object.keys(families)].map(g=>btn('group',g,g||'全部',g===f.group)).join('')}</div>
   <div class="wk-filters">${choose('brand','所有企划',projects)}${choose('year','所有年份',[...new Set(works.map(w=>w.year).filter(Boolean))].sort().reverse())}
   ${choose('scope','全部范围',['动画分集','日区商店',...new Set(works.map(w=>w.scope))])}
   ${btn('order',f.order==='desc'?'asc':'desc',f.order==='desc'?'从新到旧':'从旧到新')}${btn('clear','','重置')}</div>
   <div id="wk-content">${results()}</div>`
 }
 function results(){
  const q=f.q.trim(),match=q?query(q):null;
  const a=works.filter(w=>(!f.group||group(w)===f.group)&&(!f.brand||w.brands.includes(f.brand))&&(!f.year||String(w.year)===f.year)&&
   (!f.scope||w.scope===f.scope||f.scope==='动画分集'&&series.has(w.id)||f.scope==='日区商店'&&w.stores)&&(!match||match.found.has(w)));
  a.sort((a,b)=>(match?.found.get(a)-match?.found.get(b))||(a.year&&b.year?(a.year-b.year)*(f.order==='asc'?1:-1)||a.id.localeCompare(b.id):Number(!a.year)-Number(!b.year)));
  const allowed=new Set(a.map(w=>w.id));
  const hits=(match?.hits||[]).filter(x=>allowed.has(x.id.split('/')[0]));
  const matching=hits.length?`<section class="wk-matches"><h2>相关分集 <span>${hits.length}</span></h2><div class="wk-pills">${hits.slice(0,8).map(e=>link(path(e.id),safe(e.title))).join('')}</div>
   ${hits.length>8?linked('其余 '+(hits.length-8)+' 集',hits.slice(8).map(e=>link(path(e.id),safe(e.title))).join('')):''}</section>`:'';
  const featured=!q.length&&!f.group&&!f.brand&&!f.year&&!f.scope;
  return matching+(featured?`<section class="wk-strip"><div><h2>动画分集</h2>${btn('scope','动画分集','查看全部 '+series.size+' 项 ›')}</div>
   <div class="wk-rail">${[...series.keys()].map(id=>card(byId.get(id))).join('')}</div></section>`:'')+
   `<div class="wk-count"><h2>${safe(f.scope||f.group||'作品目录')} <span>${a.length}</span></h2>${!f.scope?btn('scope','日区商店','日区手游商店'):''}</div>
   <div class="wk-grid">${a.slice(0,f.limit).map(card).join('')}</div>`+
   (a.length>f.limit?`<div class="wk-more">${btn('limit',f.limit+24,'继续显示 · 还有 '+(a.length-f.limit)+' 条')}</div>`:'')+
   (!a.length?`<p class="wk-empty">暂无符合条件的作品。${btn('clear','','清除筛选')}</p>`:'')
 }
 function handle(el){
  const k=el.dataset.wk;
  if(k==='clear')f=initial();
  else if(k==='limit')f.limit+=24;
  else{
   f.limit=24;f[k]=el.tagName==='SELECT'?el.value:el.dataset.value;
   if(k==='group'||k==='scope'&&['动画分集','日区商店'].includes(f.scope)){
    if(k==='group')f.scope='';else f.group=f.scope==='动画分集'?'动画':'游戏'
   }
  }
  const last=k==='limit'&&document.querySelector('.wk-grid .wk-card:last-child')?.dataset.work;
  render();NaviHistory.save();
  if(last)document.querySelector(`.wk-grid [data-work^="#works/${last.split('/')[1].split('?')[0]}"]`)?.nextElementSibling?.focus({preventScroll:true});
  else if(el.tagName==='SELECT')document.querySelector(`select[data-wk="${k}"]`)?.focus({preventScroll:true})
 }
 document.addEventListener('click',e=>{const el=e.target.closest('button[data-wk]');if(el)handle(el)});
 document.addEventListener('change',e=>{if(e.target.matches('select[data-wk]'))handle(e.target)});
 function find(e){
  if(e.target.id!=='wk-q'||e.isComposing)return;
  f.q=e.target.value;f.limit=24;$('#wk-content').innerHTML=results();NaviHistory.save()
 }
 document.addEventListener('input',find);document.addEventListener('compositionend',find);


 function refs(sources){
  const labels={'ja.wikipedia.org':'日本维基百科','zh.moegirl.org.cn':'萌娘百科','www.sunrise-inc.co.jp':'日昇','imas-db.jp':'アイマスDB'};
  const list=sources.map((s,i)=>{
   const url=s.url||s,host=s.host||new URL(url).host;
   return ext(url,(i+1)+' · '+(s.type?s.type+' · ':'')+(labels[host]||host))
  });
  return `<details class="wk-sources"><summary>资料来源 · ${list.length}</summary>${list.join('')}</details>`
 }
 function chapters(w){
  const all=rows(series,w.id);
  if(!all.length)return '';
  return `<section class="wk-block"><h2>分集目录 <span>${all.length} 集</span></h2>
   <div class="wk-chapters">${all.map(e=>link(path(w.id+'/'+e.no),`<b>${String(e.no).padStart(2,'0')}</b><span lang="ja">${safe(e.title)}</span>${Sky.ic('next',16)}`)).join('')}</div></section>`
 }
 function work(w){
  const stores=w.stores,events=eventsFor(w),rel=[...new Set([w.parentId,...w.related||[],...works.filter(x=>x.parentId===w.id||x.related?.includes(w.id)).map(x=>x.id)])].filter(id=>byId.has(id));
  const quick=w.brands.filter(b=>nodes[b]).map(b=>`<button data-guide="map/${nodes[b]}">${safe(b)} · 企划</button>`).join('');
  const timeline=events.map(h=>`<button data-guide="history/${h.date.slice(0,4)}/any/any/${h.id}">${safe(h.date)}　${safe(h.title)}</button>`).join('');
  const again=events.map(h=>h.song).filter(Boolean).filter((s,i,a)=>a.indexOf(s)===i).map(title=>{
   const k=songKey({title});return k?Live.network.songButton(k,'年表关联曲 · '+safe(title)):''
  }).join('');
  return `<article class="wk-head">${mast(w,true)}<div>
   <small>${safe(w.brand)}　/　${safe(w.category)}</small><h1${w.cn?'':' translate="no"'}>${iconFor(w.id)}${safe(label(w))}</h1>
   ${w.cn?`<p class="wk-native" lang="ja">${safe(w.title)}</p>`:''}
   <p class="wk-facts">${safe(info(w))}${w.status&&!stores&&w.scope!==w.status?' · '+safe(w.status):''}</p>
   ${w.intro?`<p>${safe(w.intro)}</p>`:''}${w.detail?`<p>${safe(w.detail)}</p>`:''}${w.spoiler?`<details class="wk-scene"><summary>后续剧情 · 含剧透</summary><p>${safe(w.spoiler)}</p></details>`:''}
   ${w.note?`<p>${safe(w.note)}</p>`:''}
   ${stores?`<div class="wk-store">${['appStore','googlePlay'].map((p,i)=>'<a target="_blank" rel="noopener noreferrer" href="'+safe(stores[p])+'">'+iconFor(w.id,p)+(i?'Google Play':'App Store')+' · 日本 '+Sky.ic('ext',14)+'</a>').join('')}</div><small>商店页面和下载资格可能因地区、账号或设备而异。</small>`:''}
   <div class="wk-pills">${quick}${w.id==='G033'?'<button data-starlit="initial">Project LUMINOUS · 成员</button>':''}${series.has(w.id)?link(path(w.id+'/'+rows(series,w.id)[0].no),'阅读分集 ›'):''}</div>
   ${w.people?.length||w.groups?.length?'<div class="wk-pills">'+(w.people||[]).map(n=>role({work:w.id},n)).join('')+unitButtons(w.groups)+'</div>':''}
   ${w.songs?.length?'<div class="wk-pills">'+w.songs.map(title=>{const k=songKey({title});return k?Live.network.songButton(k,'关联曲 · '+safe(title)):safe(title)}).join('')+'</div>':''}
   ${w.archiveIcon?'<p class="wk-native">标题旁为韩国 Google Play 最后收录的图标（2.1.000 版）。</p>':''}
   ${w.artCaption?'<p class="wk-native">'+safe(w.artCaption)+'</p>':''}
   ${refs(w.sources)}</div></article>
   ${chapters(w)}
   ${timeline?`<section class="wk-block"><h2>发展时间线</h2><div class="wk-pills">${timeline}${again}</div></section>`:''}
   ${rel.length?`<section class="wk-block"><h2>相关作品与版本</h2><div class="wk-grid">${rel.map(id=>card(byId.get(id))).join('')}</div></section>`:''}`
 }
 function role(e,n){
  const p=castKey(e,n);
  return p?`<button ${p.i?'data-id="'+p.i+'"':'data-person="'+safe(p.id)+'"'}>${safe(p.cn)}</button>`:`<span>${safe(n)}</span>`
 }
 function cue(e,s){
  const k=e.work==='V001'?null:songKey(s),d=k&&Live.network.music.get(k);
  const text=`<span translate="no">${safe(s.title)}</span>`;
  return `<li><span>${safe(s.use)}</span><div>${d?Live.network.songButton(k,text+' ›'):'<b>'+text+'</b>'}
   ${s.version?`<small translate="no">${safe(s.version)}</small>`:''}${s.credit?`<p translate="no">${safe(s.credit)}</p>`:''}
   ${d?.live.length?`<details><summary>同曲 Live · ${d.live.length} 条</summary>
    <div class="wk-pills">${d.live.map(({s,r,j})=>Live.network.trigger(s,safe(s.d+' · '+Live.network.fullName(s)),j)).join('')}</div></details>`:''}</div></li>`
 }
 function episode(w,e){
  const order=rows(series,w.id),i=order.indexOf(e);
  const jump=(n,text)=>order[n]?link(path(w.id+'/'+order[n].no),text):'<span></span>';
  return `<section class="wk-episode">
   <div class="wk-turn">${jump(i-1,'‹ 上一集')}${link(path(w.id),'分集目录')}${jump(i+1,'下一集 ›')}</div>
   <small>${safe(label(w))}　/　第 ${e.no} 集</small><h1 lang="ja">${safe(e.title)}</h1><p class="wk-story">${safe(e.summary)}</p>
   <h2>主要人物</h2><div class="wk-pills">${e.people.map(n=>role(e,n)).join('')}</div>
   ${e.groups?.length?'<div class="wk-pills">'+unitButtons(e.groups)+'</div>':''}
   ${e.scene?`<details class="wk-scene"><summary>场面回顾 · 含剧透</summary><p>${safe(e.scene)}</p></details>`:''}
   ${e.songs.length?`<h2>本集用曲</h2><ul>${e.songs.map(s=>cue(e,s)).join('')}</ul>`:''}
   ${moments.filter(m=>m.work===e.work&&m.no===e.no).map(m=>moment(m,false)).join('')}
   ${refs(e.sources)}
   <div class="wk-turn">${jump(i-1,'‹ 上一集')}${link(path(w.id),'分集目录')}${jump(i+1,'下一集 ›')}</div>
   </section>`
 }
 function render(){
  index();
  const [id,no,extra]=slug.split('/'),w=byId.get(id),e=rows(series,id).find(t=>String(t.no)===no);
  const body=!slug?catalog():`<div class="wk-crumb">${link(path(''),'‹ 作品库')}${w&&no?link(path(id),safe(label(w))):''}</div>`+
   (!w||extra!==undefined||no&&!e?'<p class="wk-empty">没有找到这部作品或分集。</p>':e?episode(w,e):work(w));
  const list=$('#list');list.className='wk-shell';list.innerHTML=body;
 }
 return {items:()=>works,query,iconFor,forGroup,render,path,open,read,forPerson,forEvent,forSong,forLive,forTerm}
})();
