'use strict';
const page='links',kw='',search=document.getElementById('query');
(()=>{
 const $=s=>document.querySelector(s), icon=Sky.ic, {sites,categories:legacyNames,topics,checked}=window.ATLAS_SITES;
 const html=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const base=location.protocol==='file:'?'../index.html':'../';
 const route={works:'#works',guide:'',idols:'#idols/as',songs:'#songs',relations:'#relations',live:'#live',favs:'#favs'};
 if(location.protocol==='file:')for(const link of document.querySelectorAll('a[href^="../"]'))link.href=base+link.hash;
 $('#logo').innerHTML=Sky.logo;
 $('#nav').innerHTML=skyTabs('more');
 $('#more-menu').innerHTML=icon('menu',22);
 $('[data-sky]').innerHTML=icon('search',22);
 $('[data-page="favs"]').innerHTML=icon('heart')+'<span>我的收藏</span>';
 $('.nw-more').setAttribute('aria-controls','shortcuts');
 $('#banner').insertAdjacentHTML('afterbegin',Sky.sky+'<div aria-hidden="true" class="ld-halo"></div>');
 $('#site-search').insertAdjacentHTML('afterbegin',icon('search',23));
 $('#checked').textContent='目录整理于 '+checked.replaceAll('-','.');
 let opener;
 function menu(open,source){
  $('#shortcuts').hidden=!open;
  for(const b of document.querySelectorAll('[data-act="options"]'))b.setAttribute('aria-expanded',String(open));
  if(open){opener=source;$('#shortcuts a').focus({preventScroll:true})}
 }
 const translit={'學':'学','園':'园','萬':'万','閃':'闪','現':'现','場':'场','劇':'剧','團':'团','論':'论','區':'区','資':'资','庫':'库','臺':'台','灣':'湾','動':'动','畫':'画','廣':'广','樂':'乐','會':'会','師':'师','維':'维','頻':'频','帳':'帐','號':'号','聲':'声','門':'门','專':'专','網':'网','綜':'综','應':'应','漢':'汉','譯':'译','組':'组','書':'书','頁':'页','語':'语','視':'视','圖':'图','綫':'线','線':'线','報':'报','轉':'转','戰':'战','護':'护','為':'为','歷':'历','舊':'旧','節':'节','韓':'韩','務':'务'};
 const norm=x=>AtlasLocale.fold(x).normalize('NFKC').toLowerCase().replace(/./gu,c=>translit[c]||c).replace(/@/g,'a').replace(/[\s._·/＋\-!！():（）&]/g,'');
 // Match the scope of a single destination, never inherit a sibling's project.
 const projects=[
  ['as','765 本家','765 765pro 765as 本家 allstars'],
  ['cg','灰姑娘女孩','灰姑娘 346 346pro デレマス シンデレラガールズ cinderella'],
  ['ml','百万现场','百万 millionlive ミリマス ミリオンライブ'],
  ['sm','SideM','315 315pro エムマス'],
  ['sc','闪耀色彩','闪彩 シャニマス shinycolors 283 283pro'],
  ['gk','学园偶像大师','学园 学偶 学マス gakumas gkms'],
  ['ds','876','876pro dearlystars ディアリースターズ'],['va','vα-liv','ヴイアラ valiv'],
  ['rival','961 事务所','961 961pro'],['st','星耀季节','starlit スタマス スターリットシーズン'],
  ['kr','韩剧 .KR','韩剧 idolmasterkr'],['all','全系列与跨企划','全系列 跨企划']
 ];
 const byName=new Map(projects.flatMap(([id,n,alt])=>[id,n,...alt.split(' ')].map(k=>[norm(k),id])));
 const links=sites.flatMap(d=>d.links),langs=[...new Set(links.flatMap(l=>l.languages))];
 const alias=new Map([['X（推特）','twitter'],['哔哩哔哩（B站）','bilibili b站 哔哩哔哩'],['百度贴吧','tieba'],['微博','weibo'],['YouTube','油管'],['小红书','rednote']]);
 const exactSite=new Map();
 for(const d of sites){
  for(const label of [d.name,...(alias.get(d.name)||'').split(' '),...(d.id==='x'?['x','推特']:[])]){
   if(label)exactSite.set(norm(label),d.id)
  }
 }
 for(const d of sites)for(const l of d.links){
  l.site=d.id;
  l.titles=[l.label,l.name,d.name+' · '+l.label,...(l.aliases||[])].map(norm);
  l.keywords=new Set((l.tags||[]).map(norm));
  const t=[d.name,l.name,l.label,l.group,l.category,l.section,l.description,...(l.aliases||[]),...(l.tags||[])].join(' ');
  l.blob=norm([t,l.origin,...l.languages,l.url,alias.get(d.name)||'',...projects.filter(p=>l.projects.includes(p[0])).flat()].join(' '));
 }
 const params=new URLSearchParams(location.search);
 // Each link is evaluated once. An empty selection means no restriction.
 const fields={
  project:['企划',projects.filter(([id])=>links.some(l=>l.projects.includes(id)))],
  lang:['语言',langs.map(t=>[t,t])],
  origin:['来源',[['官方','官方'],['民间','民间'],['other','媒体及其他机构']]]
 };
 const filters={};
 for(const [key,[title,items]] of Object.entries(fields)){
  const valid=params.getAll(key).flatMap(t=>t.split(','));
  filters[key]=new Set(items.map(([id])=>id).filter(id=>valid.includes(id)));
  $('#'+key).addEventListener('click',()=>openPicker(key));
 }
 const picker=$('#picker');
 let picking;
 function place(){
  const box=$('#'+picking).getBoundingClientRect();
  picker.style.setProperty('--x',Math.max(12,Math.min(innerWidth-picker.offsetWidth-12,box.left))+'px');
  picker.style.setProperty('--y',Math.max(12,Math.min(innerHeight-picker.offsetHeight-12,box.bottom+6))+'px');
 }
 function openPicker(key){
  picking=key;
  const [title,items]=fields[key];
  $('#picker-title').textContent='筛选'+title;
  $('#pick-list').innerHTML=items.map(([id,n])=>'<label><input type="checkbox" value="'+html(id)+'"'+(filters[key].has(id)?' checked':'')+'>'+html(n)+'</label>').join('');
  $('#pick-count').textContent=$('#total').textContent;
  picker.showModal();place();$('#pick-list').scrollTop=0;
  $('#pick-list input').focus({preventScroll:true});
 }
 picker.addEventListener('change',e=>{
  const el=e.target; if(el.checked)filters[picking].add(el.value);else filters[picking].delete(el.value);
  draw();
 });
 picker.addEventListener('click',e=>{
  if(e.target!==picker)return;
  const r=picker.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)picker.close();
 });
 $('#pick-done').onclick=()=>picker.close();
 $('#reset-group').onclick=()=>{
  filters[picking].clear();
  for(const el of picker.querySelectorAll('input'))el.checked=false;
  draw()
 };
 window.addEventListener('resize',()=>{if(picker.open)place()});
 function paintFilters(){
  const chips=[];
  for(const [key,[title,items]] of Object.entries(fields)){
   const n=filters[key].size,btn=$('#'+key);
   btn.innerHTML=(n?title+' · '+n:'全部'+title)+icon('next',14);
   btn.classList.toggle('chosen',!!n);
   for(const [id,t] of items)if(filters[key].has(id))chips.push('<button data-drop="'+key+'" value="'+html(id)+'" aria-label="移除'+html(t)+'">'+html(t)+' ×</button>');
  }
  $('#ld-chips').innerHTML=chips.join('');
 }
 $('#ld-chips').addEventListener('click',e=>{
  const key=e.target.dataset.drop;if(!key)return;
  filters[key].delete(e.target.value);draw();$('#'+key).focus({preventScroll:true});
 });
 // Keep keyboard traversal clear of both bars, including landscape phones.
 document.addEventListener('focusin',e=>{
  const el=e.target;
  if(!el.closest('main,footer')||picker.open||!el.matches(':focus-visible'))return;
  requestAnimationFrame(()=>{
   if(!el.isConnected||document.activeElement!==el||picker.open)return;
   const r=el.getBoundingClientRect();
   if(r.bottom>innerHeight-82||r.top<86)el.scrollIntoView({block:'center',behavior:'instant'});
  });
 });
 search.value=(params.get('q')||'').slice(0,150);
 // Numeric bookmarks refer to the seven original platform groups.
 const requested=params.get('cat');
 let legacy=legacyNames.findIndex((_,i)=>String(i+1)===requested);
 let cat=topics.some(t=>t.key===requested)?requested:'',saved=params.get('saved')==='1',pins=AtlasPins.read(),timer;
 const choices=[{key:'',title:'全部站点',hint:'浏览所有收录内容',icon:'more'},...topics];
 const compact={works:'官网、攻略与数据库',media:'B站、YouTube 与直播',news:'微博、X 与玩家专栏',community:'贴吧、Discord 与同好会',events:'Live、展会与影院直播'};
 $('#categories').innerHTML=choices.map(t=>'<button data-cat="'+t.key+'"><span>'+icon(t.icon,17)+html(t.title)+'<small></small></span><em class="ld-wide">'+html(t.hint)+'</em><em class="ld-short">'+html(compact[t.key]||t.hint)+'</em></button>').join('');
 const includes=(l,key)=>!key||l.topic===key||l.also.includes(key);
 const terms=new Map();
 for(const names of [
  ['bwiki','B Wiki'],['百科','wiki','维基'],['梗','网络梗','meme'],['汉化','翻译'],['加群','交流群','找群','群聊'],
  ['同人展','only'],['lv','live viewing','影院直播'],['应援','打call']
 ]){
  for(const name of names)terms.set(norm(name),norm(names[0]));
 }
 function matchesTerm(l,k){
  if(exactSite.has(k))return l.site===exactSite.get(k);
  if(byName.has(k))return l.projects.includes(byName.get(k));
  if(terms.has(k))return l.keywords.has(terms.get(k));
  return l.blob.includes(k);
 }
 // Preserve the published spelling of Japanese titles alongside translated labels.
 const japaneseLabels=new Set(links.filter(l=>l.labelLang==='ja').map(l=>l.label));
 const titleText=label=>label.split(' · ').map(t=>japaneseLabels.has(t)||/[ぁ-ヿ]/u.test(t)?'<span lang="ja">'+html(t)+'</span>':html(t)).join(' · ');
 const out=(url,label,cls='')=>'<a class="'+cls+'" href="'+html(url)+'" target="_blank" rel="noopener noreferrer"><span>'+titleText(label)+'</span>'+icon('ext',15)+'</a>';
 const flag=l=>['官方','民间'].includes(l.origin)?'<span class="ld-badge'+(l.origin==='官方'?' official':'')+'">'+l.origin+'</span>':'<span>'+html(l.origin)+'</span>';
 const pin=l=>'<button class="ld-pin" data-pin="'+l.id+'" aria-pressed="'+pins.has(l.id)+'" aria-label="收藏 '+html(l.name)+'">'+icon('heart',20)+'</button>';
 const notice=l=>l.notice===true?'<span class="ld-badge ld-warn">⚠ 内容提醒</span>':'';
 function entry(l,standalone=false,d){
  const label=standalone&&d.name!==l.label&&!l.label.includes(d.name)?d.name+' · '+l.label:l.label;
  const source=l.source_url&&!l.referenceOnly?out(l.source_url,l.source_label||'出处','ld-source'):'';
  return '<div class="ld-item" data-entry="'+l.id+'"><div class="ld-info"><div class="ld-title">'+out(l.url,label)+flag(l)+notice(l)+'</div><p>'+html(l.description)+'</p>'+
   '<div class="ld-meta">'+html(l.languages.join(' · '))+(l.home&&!standalone?(l.group?'　分区首页':'　站点首页'):'')+source+'</div></div>'+pin(l)+'</div>'
 }
 function card(d,rows,expand,key){
  const id=html(d.id),part='part-'+id+'-'+key;
  const wiki=d.id==='bilibili'&&key==='works';
  const name=wiki?'哔哩哔哩 · BWIKI':d.name;
  if(rows.length===1)return '<article class="ld-card" data-dir="'+id+'">'+entry(rows[0],true,d)+'</article>';
  const home=rows.find(l=>l.home&&!l.group),groups=new Map();
  for(const l of rows){if(!groups.has(l.group))groups.set(l.group,[]);groups.get(l.group).push(l)}
  const subtitle=[...new Set(rows.flatMap(l=>l.languages))].join(' / ');
  const count=rows.length;
  const preview=[...groups.keys()].filter(Boolean);
  const hint=(preview.length>1?preview:rows.map(l=>l.label)).slice(0,3).join(' · ');
  const title=home?out(home.url,name,'ld-main'):'<button data-fold class="ld-main">'+titleText(name)+'</button>';
  return '<article class="ld-card" data-dir="'+id+'"><div class="ld-head"><div class="ld-info">'+title+
   '<div class="ld-meta">'+html(subtitle)+(rows.every(l=>l.origin==='官方')?flag(rows[0]):'')+'</div></div><button class="ld-toggle" aria-controls="'+part+'" aria-label="展开或收起 '+html(name)+'" data-fold aria-expanded="'+expand+'">'+count+' 个链接 '+icon('next',17)+'</button></div>'+
   '<button data-fold class="ld-preview"'+(expand?' hidden':'')+'>'+titleText(hint)+'</button>'+
   '<div class="ld-children" id="'+part+'"'+(expand?'':' hidden')+'>'+[...groups].map(([g,ls])=>(g?'<h4>'+titleText(g)+'</h4>':'')+ls.map(l=>entry(l)).join('')).join('')+'</div></article>'
 }
 function draw(update=true){
  const q=search.value.trim(),phrase=norm(q);
  const query=(byName.has(phrase)||terms.has(phrase)||exactSite.has(phrase))?[phrase]:q.split(/\s+/u).map(norm).filter(Boolean);
  const oldGroup=legacyNames.findIndex(name=>norm(name)===phrase);
  const use=topics.find(t=>norm(t.title)===phrase)?.key;
  // Match whole titles even if a word also names a platform. Keep project queries scoped.
  function relevant(l,d){
   if(oldGroup>=0)return d.cat===oldGroup;
   if(use)return includes(l,use);
   return (!byName.has(phrase)&&l.titles.includes(phrase))||query.every(k=>matchesTerm(l,k));
  }
  const {project,lang,origin}=filters;
  const active=!!(q||lang.size||project.size||origin.size||saved);
  const matches=(l,d)=>(!saved||pins.has(l.id))&&(!lang.size||l.languages.some(k=>lang.has(k)))&&
   (!project.size||l.projects.some(k=>project.has(k)))&&
   (!origin.size||origin.has(['民间','官方'].includes(l.origin)?l.origin:'other'))&&relevant(l,d);
  paintFilters();
  const results=sites.map(d=>[d,d.links.filter(l=>matches(l,d))]).filter(([,ls])=>ls.length);
  const available=results.flatMap(([,ls])=>ls);
  for(const b of document.querySelectorAll('[data-cat]')){
   const key=b.dataset.cat;
   b.setAttribute('aria-pressed',legacy<0&&key===cat);
   b.querySelector('small').textContent=available.filter(l=>includes(l,key)).length;
  }
  // A destination appears once in the overview, even when a second use is documented.
  const dirs=new Set();
  let n=0;
  const sections=[];
  for(const topic of topics){
   if(cat&&cat!==topic.key)continue;
   const cards=[];
   for(const [d,ls] of results){
    if(legacy>=0&&legacy!==d.cat)continue;
    const rows=ls.filter(l=>cat?includes(l,cat):l.topic===topic.key);
    if(!rows.length)continue;
    dirs.add(d.id);
    n+=rows.length;
    cards.push({priority:topic.key==='works'&&d.id==='idolmaster'?0:1,
     markup:card(d,rows,saved||results.length===1||(active&&rows.length<=5),topic.key)});
   }
   if(cards.length)sections.push('<section><h2>'+Sky.spark('#36a3ff',20)+html(topic.title)+'</h2><div class="ld-grid">'+cards.sort((a,b)=>a.priority-b.priority).map(c=>c.markup).join('')+'</div></section>');
  }
  $('#cancel').hidden=!search.value;
  $('#saved').innerHTML=icon('heart',17)+'已收藏'+(pins.size?' '+pins.size:'');
  $('#saved').setAttribute('aria-pressed',saved);
  $('[data-clear]').hidden=!active&&!cat&&legacy<0;
  $('#total').textContent=(legacy>=0?'原分类「'+legacyNames[legacy]+'」 · ':'')+dirs.size+' 个目录　·　'+n+' 个链接';
  if(picker.open)$('#pick-count').textContent=$('#total').textContent;
  $('#cards').innerHTML=n?sections.join(''):'<div class="ld-empty"><h2>'+(saved&&!pins.size?'还没收藏站点':'没有匹配的站点')+'</h2><p>'+(saved&&!pins.size?'点链接旁的心形按钮，就能在这里找到它。':'试试其他语言、企划或更短的关键词。')+'</p><button data-clear>查看全部站点</button></div>';
  if(update){
   const next=new URLSearchParams();
   for(const [k,v]of Object.entries({q,cat:legacy>=0?legacy+1:cat,saved:saved?1:0}))if(v)next.set(k,v);
   for(const [key,[,items]] of Object.entries(fields)){
    for(const [id] of items)if(filters[key].has(id))next.append(key,id);
   }
   history.replaceState(null,'',location.pathname+(next.size?'?'+next:''))
  }
 }
 function notify(t){
  clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;
  timer=setTimeout(()=>$('#toast').hidden=true,1700)
 }
 function sync(){pins=AtlasPins.read();draw(false)}
 window.addEventListener('storage',e=>{if(!e.key||e.key===AtlasPins.key)sync()});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 search.addEventListener('input',()=>draw());

 document.addEventListener('keydown',e=>{
  if(picker.open)return;
  if(e.key==='Escape'&&!$('#shortcuts').hidden){menu(false);opener?.focus()}
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,select,textarea')){e.preventDefault();search.focus()}
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.dataset.act==='options'){menu($('#shortcuts').hidden,b);return}
  if(!$('#shortcuts').hidden)menu(false);
  if(!b)return;
  const v=b.dataset;
  if(b.id==='logo'||v.page||v.guide||v.sky){
   location.href=base+(v.guide?'#guide/'+v.guide:v.sky?'#find/':route[v.page]||'');return
  }
  if('fold' in v){
   const c=b.closest('article'),list=c.querySelector('.ld-children');
   list.hidden=!list.hidden;c.querySelector('.ld-toggle').setAttribute('aria-expanded',!list.hidden);
   c.querySelector('.ld-preview').hidden=!list.hidden;
   if(b.classList.contains('ld-preview'))c.querySelector('.ld-toggle').focus({preventScroll:true});
   return
  }
  if(v.pin){
   pins=AtlasPins.read();
   if(pins.has(v.pin))pins.delete(v.pin);else pins.add(v.pin);
   if(!AtlasPins.write(pins)){pins=AtlasPins.read();notify('浏览器未能保存收藏');return}
   if(saved)draw();else{
    b.setAttribute('aria-pressed',pins.has(v.pin));
    $('#saved').innerHTML=icon('heart',17)+'已收藏'+(pins.size?' '+pins.size:'')
   }
   notify(pins.has(v.pin)?'已加入我的收藏':'已取消收藏');return
  }
  if('cat' in v){cat=v.cat;legacy=-1}
  else if(b.id==='cancel'){search.value='';search.focus()}
  else if('clear' in v){search.value='';saved=false;cat='';legacy=-1;for(const f of Object.values(filters))f.clear()}
  else if(b.id==='saved')saved=!saved;
  else return;
  draw();
  if($('.ld-body').getBoundingClientRect().top<0)$('.ld-body').scrollIntoView();
 });
 draw(false);
})();
