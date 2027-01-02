'use strict';
// Landing page, project atlas and newcomer tools. All catalog joins use the existing IDs.
function createGuide(data,api){
 const {events,terms}=data, nodes=new Map(data.nodes.map(n=>[n.id,n])),shows=window.LIVE_DB?.shows||[], light=!!window.ONBOARDING_LIGHT||!api?.music;
 const showMap=new Map(shows.map(s=>[s.id,s])), esc=safe, labels={map:'企划全景图',history:'发展时间线',start:'新人入坑',terms:'制作人辞典'};
 const tones={as:'#e95379',cg:'#4175dc',ml:'#e39b05',sm:'#0b9e83',sc:'#208ce6',gk:'#f0783f',ds:'#8159d8',va:'#c05291',all:'#6175bc'};
 const projects=Directory.primary, offices={as:'765',ml:'765',cg:'346',sm:'315',sc:'283',gk:'school',va:'876',ds:'876'};
 const picks={as:[10002,10005,10011],cg:[20084,20083,20146],ml:[30004,30034,30001],sm:[40034,40026,40015],sc:[50011,50007,50017],gk:[60001,60002,60003]};
 const songs={as:'自分REST@RT',cg:'お願い！シンデレラ',ml:'Brand New Theater!',sm:'DRIVE A LIVE',sc:'Spread the Wings!!',gk:'初',stella:'GR@TITUDE',voy:'VOY@GER'};
 const stageIDs={moiw:'idolmaster_idolworld2023_day1~0',pj7:'shinycolors_refrac7ions_sb~0',va:'idolmaster_876pro_fes_day3~0',ds:'idolmaster_876pro_fes_day3~1'};
 const unique=a=>[...new Set(a)],one=(id)=>people.get(+id), label=id=>nodes.get(id)?.name||brands[id]?.[0]||'全系列';
 const btn=(route,html,cls='',attrs='')=>`<button data-guide="${esc(route)}" class="${cls}" ${attrs}>${html}</button>`;
 const arrow=()=>icon('next',15), flag=(txt)=>`<span class="ng-label">${esc(txt)}</span>`;
 const source=([txt,url])=>`<a class="ng-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(txt)} ${icon('out',12)}</a>`;
 const refs=a=>`<div class="ng-refs">${a.map(source).join('')}</div>`;
 const person=(id,name=true,suffix='')=>`<button class="ng-person" data-id="${id}" aria-label="查看${esc(one(id).cn+suffix)}">${picture(one(id),'small',undefined,1,false)}${name?esc(one(id).cn+suffix):''}</button>`;
 const faces=(ids,limit=6)=>`<span class="ng-faces">${ids.filter(one).slice(0,limit).map(i=>picture(one(i),'small',undefined,1,false)).join('')}</span>`;
 // A displayed title is not a unique identifier. Keep old title URLs
 // readable; all new links store the exact song key and optional version.
 function songDoc(s){
  if(light||!s)return null;
  if(typeof s==='object')return api.music.get(s.key);
  return s.startsWith('@')?api.music.get(s.slice(1).split('|')[0]):api.music.get(api.songKey(s))
 }
 function songParam(d,v){
  const suffix=v?.s&&v?.r?'|s'+api.rowToken(v):Number.isInteger(v?.row)?'|r'+v.row:'';
  return '@'+d.key+suffix
 }
 // Keep the record, not just the title, when a route represents an exact cast.
 const featured=new Map();
 for(const [s,code,count] of [[songs.stella,'COCC-17914',29],[songs.voy,'COCC-17911',15]]){
   const d=songDoc(s),r=d?.records.find(t=>t.code===code&&+t.no===1&&t.ids.length===count&&!t.partial);
   if(r)featured.set(d.key,r);
 }
 const guideSong=s=>{const d=songDoc(s);return d?featured.get(d.key):null};
 const workSong=(s,title)=>{const r=guideSong(s);return r?tune(s,title||s+' · '+r.ids.length+' 人版',r):''};
 const linkedWork=d=>d?.records.find(r=>r.album.includes('STARLIT SEASON'))?'stella':d?.key===api.songKey(songs.voy)?'voy':'';
 function tune(s,name,version){const d=songDoc(s);return d?api.songButton(d.key,icon('music',16)+esc(name||d.name)+arrow(),'ng-chip',version):''}
 function gig(id,name,song){
  const s=showMap.get(id);if(light||!s)return '';
  const j=song?s.tracks.findIndex(r=>r.key===api.songKey(song)):-1;
  return api.trigger(s,icon('live',16)+esc(name|| (j>=0?'跳到第 '+s.tracks[j][0]+' 首':'查看当日歌单'))+arrow(),j>=0?j:'','ng-chip')
 }
 const chip=(path,t,ic)=>btn(path,(ic?icon(ic,16):'')+esc(t)+arrow(),'ng-chip');
 const section=(title,info,extra='')=>`<div class="ng-head"><div><h2>${title}</h2>${info?`<p>${info}</p>`:''}</div>${extra}</div>`;
 const kindDot=b=>`<i class="ng-dot" style="--dot:${tones[b]||'#607eb8'}"></i>`;
 const logo=b=>b==='as'?`<img class="ng-office" alt="765 Production" src="${NAVI_MARKS.logos['765'].src}">`:`<img alt="" src="${src('map-'+b)}">`;
 Object.assign(glyphs,{
  compass:'<circle cx="12" cy="12" r="9.6"/><path d="M16.8 7.2 14 14l-6.8 2.8L10 10z"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  map:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
  route:'<path d="M6 18h10.8a3.3 3.3 0 1 0 0-6.6H7a3 3 0 1 1 0-6h12M16 2l3 3.4-3 3.2"/><circle cx="4.6" cy="18" r="2.5"/>',
  tv:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
  game:'<path d="M6 6h12c3 0 5 11 4 12s-2 2-6-2H8c-4 4-5 3-6 2S3 6 6 6ZM6 11h4M8 9v4m7-1h.2m2.4-2h.2"/>'
 });
 const localKey='imasAtlas.continue.1';
 let route='map',via='',resume='',searchQ='',glossQ='',eventQ='';
 try{resume=localStorage.getItem(localKey)||''}catch{}
 const valid=r=>typeof r==='string'&&Object.hasOwn(labels,r.split('/')[0])&&r.length<900;
 if(!valid(resume))resume='';
 const decode=s=>{try{return decodeURIComponent(s||'')}catch{return ''}};
 const canonical=()=>typeof location==='undefined'?'':location.hash;
 let pendingView,previousView;
 function nestedView(){
  const plane=$('.ng-plane'),list=$('#ch-list'),years=$('#ch-years');
  return {route,plane:plane?.view?.(),list:list?.scrollTop,years:years?.scrollLeft}
 }
 function snapshot(){
  return {...nestedView(),via,previousView,searchQ,glossQ,eventQ}
 }
 function restoreSnapshot(s){
  if(!s||!valid(s.route))return;
  ({route,via,previousView,searchQ,glossQ,eventQ}=s);pendingView=s
 }
 function address(){
  const q=route.startsWith('terms')?glossQ:route.startsWith('start/')?searchQ:route.startsWith('history/')?eventQ:'';
  return (route==='map'?'#guide':'#guide/'+route)+(q?'?'+new URLSearchParams({find:q}):'')
 }
 function replace(path=address()){
  try{if(location.hash!==path)history.replaceState(history.state,'',location.pathname+location.search+path)}catch{}
 }
 function readHash(){
  const h=canonical().slice(1).split('?')[0];
  if(h&&h!=='guide'&&!h.startsWith('guide/')&&!/^(idols|groups|favs|people)(\/|$)/.test(h))return;
  if(modal.open)hide();reset();via='';previousView=pendingView=null;glossQ='';searchQ='';eventQ='';
  if(h&&!h.startsWith('guide')){
   const [tab,b,n]=h.split('/');page=tab;if(tab==='people')Directory.fromPath(h.split('/'));else if(Object.hasOwn(brands,b))brand=b;
   if(page==='idols'&&units[+n]?.brand===brand)unit=+n;
  }else{page='guide';const r=h.slice(6),parts=r.split('/');
   if(parts[0]==='history'&&parts[3])parts[3]=decode(parts[3]);
   if(parts[0]==='terms'&&parts[1])parts[1]=decode(parts[1]);
   route=valid(r)?parts.join('/'):'map';
   const q=new URLSearchParams(canonical().split('?')[1]).get('find')||'';
   if(parts[0]==='history')eventQ=q;
   if(parts[0]==='terms')glossQ=q;
   if(parts[0]==='start')searchQ=q
  }
 }
 function init(){
  readHash();
  if(typeof window.addEventListener!=='function')return;
  window.addEventListener('hashchange',e=>{
   // Live may already have resolved a legacy address to a profile URL.
   if(/^#(songs|live|relations)(\/|$)/.test(e.newURL?new URL(e.newURL).hash:canonical()))return;
   readHash();
   NaviHistory.renderHash(location.hash,()=>locate(route==='map'||page!=='guide'))
  });
  wordEvents();
  document.addEventListener('input',e=>{
   const el=e.target;
   if(el.id==='ng-history-input'){eventQ=el.value;route=route.split('/').slice(0,4).join('/');matchEvent()}
   else if(el.id==='ng-term-input'){glossQ=el.value;route=route.split('/').slice(0,2).join('/');$('#ng-term-results').innerHTML=termsList(route.split('/')[1])}
   else if(el.id==='ng-route-input'){
    searchQ=el.value;
    if(route.startsWith('start/stage'))route='start/stage';
    if(route.startsWith('start/intro/'))route=route.split('/').slice(0,5).join('/');
    updateResults()
   }
   else return;
   replace()
  });
  document.addEventListener('change',e=>{
   const el=e.target;if(el.dataset.ngSelect!==undefined){
    const bits=el.value.split('/');
    if(bits[2]==='people'&&bits.length===5){const id=bits.pop();go(bits.join('/'));profile(+id)}
    else{
     if(el.id==='ng-intro-brand')searchQ='';
     go(el.value);
     if(el.id)document.getElementById(el.id)?.focus({preventScroll:true})
    }
   }
  })
 }
 function locate(top){
  if(top||['history','start'].includes(route.split('/')[0]))return pageTop();
  const nav=$(route==='map'?'.ng-content':'.ng-tabs');if(nav)nav.scrollIntoView({block:'start'})
 }
 function go(r,top=false,clear=false){
  if(!valid(r))r='map';
  const local=page==='guide'&&!kw&&!modal.open;
  const returning=via===r&&previousView?.route===r?previousView:null;
  const timeline=local&&!!$('#ng-history-input')&&r.startsWith('history/')&&r!=='history/branches';
  const selected=timeline&&r.split('/')[4];
  const list=$('#ch-list'),scroll=list?.scrollTop,yearTop=$('.ch-years')?.getBoundingClientRect().top;
  const move=clear||r!==route||!local;
  if(move)window.NaviHistory?.push('guide');
  if(modal.open)hide();
  if(r.split('/')[1]!==route.split('/')[1]||!r.startsWith('start/'))searchQ='';
  if(!r.startsWith('terms/')||!local&&!returning)glossQ='';
  if(!timeline&&!returning||clear)eventQ='';
  previousView=null;pendingView=returning;
  via='';route=r;page='guide';reset();
  replace();
  all();
  if(returning)window.scrollTo({top:returning.y,behavior:'instant'});
  else if(timeline&&$('.ch-years')){
   if(selected){
    const box=$('#ch-list'),row=box?.querySelector('[aria-pressed=true]');
    if(box&&row&&scroll!=null&&row.offsetTop>=scroll&&row.offsetTop+row.offsetHeight<=scroll+box.clientHeight)box.scrollTop=scroll;
    const grid=$('#ch-results'),bounds=grid.getBoundingClientRect();
    if(bounds.top<0||bounds.top>window.innerHeight*.5)grid.scrollIntoView({block:'start'})
   }else if(yearTop!=null)window.scrollBy(0,$('.ch-years').getBoundingClientRect().top-yearTop)
  }else if(r.startsWith('terms/')&&r.split('/')[2])$('#ng-term-focus')?.scrollIntoView({block:'start'});
  else if(NaviCalendar?.recent&&r.startsWith('history/')&&r.split('/')[4]&&$('#ch-results')){
   $('#ch-results').scrollIntoView({block:'start',behavior:'instant'})
  }else locate(top)
 }
 function depart(){
  previousView={...nestedView(),y:window.scrollY,calendar:route==='map'&&NaviCalendar?.recent};via=route;
 }
 function exit(){
  via='';previousView=null
 }
 function sync(){
  if(page==='guide'&&!kw&&/^#(live|songs|relations)(?:$|\/)/.test(canonical())){
   replace()
  }
  const n=$('#ng-return');
  n.hidden=!via||page==='guide'||!!kw;
  n.innerHTML=n.hidden?'':via.startsWith('start/')?btn('!previous',icon('back',16)+'返回上一步','ng-text'):btn(via,icon('back',16)+'返回'+(previousView?.calendar?'日历':labels[via.split('/')[0]]),'ng-text');
 }
 function heroArt(){return '<div class="ng-hero">'+resumeText()+'</div>'}
 function render(){
  const [tab,...args]=route.split('/');
  const root=route==='map';
  if(tab==='start')saveStep(route);
  else if(!root&&args.length&&tab!=='terms'){
   resume=route;try{localStorage.setItem(localKey,resume)}catch{}
  }
  const nav=tab==='start'?newcomerNav(args[0]):`<div class="ng-tabs" role="group" aria-label="图鉴导航">${['map','history','terms'].map((k,j)=>btn(k,icon(['map','clock','book'][j],19)+labels[k],'',`aria-pressed="${tab===k}"`)).join('')}</div>`;
  const body=tab==='map'?atlas(...args):tab==='history'?timeline(...args):tab==='terms'?dictionary(...args):guideRoute(...args);
  $('#list').innerHTML=(root?heroArt():'')+`${nav}<div class="ng-content">${body}</div>`+(root?`<div id="ng-daily">${daily()}</div>`:'');
  if(tab==='map')wireMap();
  if(tab==='history'){focusTrack()}
  if(pendingView?.route===route){
   if(pendingView.list!=null&&$('#ch-list'))$('#ch-list').scrollTop=pendingView.list;
   if(pendingView.years!=null&&$('#ch-years'))$('#ch-years').scrollLeft=pendingView.years;
  }else if(tab==='terms'&&args[1])document.querySelector('#ng-term-focus')?.scrollIntoView({block:'nearest'})
  pendingView=null
 }


 // The atlas changes depth explicitly. Re-use a six-slot layout so even large casts fit a phone.
 const branchPath=(b,g)=>'map/'+b+(g?'/u'+g.id:'');
 const displayNames={'765':'765PRO','876':'876PRO','961':'961PRO','346':'346PRO','315':'315PRO','283':'283PRO',va:'vα-liv',ds:'Dearly Stars',moiw:'MOIW',stella:'星耀季节',jupiter:'Jupiter',voy:'VOY@GER',u149:'U149',pj7:'PJ7'};
 const shortName=b=>displayNames[b]||label(b);
 function nodeChip(k){return btn('map/'+k,kindDot(k)+esc(shortName(k))+arrow(),'ng-chip')}
 const coreUnits=b=>getUnits(b).filter(g=>g.kind==='组合');
 const pjUnits=()=>getUnits('sc').filter(g=>g.series==='PJ: REFRAC7IONS');
 const unitButton=g=>g?btn(branchPath(g.brand,g),esc(g.brand==='sc'&&g.kind==='组合'?g.cn:tag(g))+arrow(),'ng-chip'):'';
 const unitGrid=(title,groups)=>'<div class="ng-cast-grid"><strong>'+esc(title)+'</strong><div class="ng-row">'+groups.map(unitButton).join('')+'</div></div>';
 const u149=[20104,20075,20005,20154,20180,20076,20187,20020,20061];
 // Official game sections: https://starlit-season.idolmaster.jp/idol/
 // The three DLC guests support LUMINOUS. DIAMANT are their rivals.
 const starlitSections=[['as','765 本家'],['cg','灰姑娘女孩'],['ml','百万现场'],['sc','闪耀色彩'],['st','新登场偶像'],['rival','961 事务所 · DIAMANT']];
 const starlitPeople=()=>'<div class="jr-large">'+starlitSections.map(([b,title])=>{
   const ids=[...starlitRosters.initial,...starlitRosters.extra,...starlitRosters.rival].filter(i=>one(i)?.b===b);
   return '<details><summary>'+esc(title)+' <small>'+ids.length+' 人</small>'+icon('down',16)+'</summary><div class="ng-row">'+ids.map(i=>{
    const suffix=starlitRosters.extra.includes(i)?' · DLC 支援':starlitRosters.rival.includes(i)?' · 对手':'';
    return person(i,true,suffix)
   }).join('')+'</div></details>'
 }).join('')+'</div>';
 function workLinks(id){
   if(id==='stella')return '<div class="ng-row">'+[['initial','初始阵容'],['extra','DLC 支援'],['rival','对手 DIAMANT']].map(([k,title])=>'<button class="ng-chip" data-starlit="'+k+'">'+title+' · '+starlitRosters[k].length+' 人'+arrow()+'</button>').join('')+'</div>';
   if(id==='voy'){
     const ids=guideSong(songs.voy)?.ids||[];
     return projects.map(b=>{const team=ids.filter(i=>one(i)?.b===b);return team.length?'<div class="ng-cast-grid"><strong>'+esc(label(b))+'</strong><div class="ng-row">'+team.map(i=>person(i)).join('')+'</div></div>':''}).join('')
   }
   if(id==='pj7')return unitGrid('七支企划组合',pjUnits())+'<div class="ng-row">'+gig(stageIDs.pj7,'Still blue · DAY1')+gig('shinycolors_refrac7ions_sb~1','Still blue · DAY2')+'</div>';
   if(['283','315','sc'].includes(id)){
     const b=id==='315'?'sm':'sc',gs=coreUnits(b);
     return unitGrid(gs.length+' 支常设组合',gs)
   }
   if(id==='gk')return chip(eventRoute(eventIndex.get('h20241003')),'漫画《GOLD RUSH》','book');
   return ''
 }
 function reshuffle(g){
   if(g.brand!=='sc'||g.kind!=='组合')return '';
   const related=getUnits('sc').filter(h=>['HOPEFUL FE@THERS','PJ: REFRAC7IONS'].includes(h.series));
   return '<details class="ng-answer"><summary>队友在跨组企划里去了哪里？'+icon('down',17)+'</summary>'+g.members.map(i=>'<div class="ng-cast-grid"><strong>'+esc(one(i).cn)+'</strong><div class="ng-row">'+related.filter(h=>h.members.includes(i)).map(unitButton).join('')+'</div></div>').join('')+'</details>'
 }
 function sideInfo(n,g){
  if(g){
   return `${flag(g.kind)}<h2>${esc(tag(g))}</h2><p>${annotate(g.intro)}</p><div class="ng-row">${g.members.map(i=>person(i)).join('')}</div>
   ${g.guests?.length?`<p>另有 ${esc(g.guests.join('、'))}</p>`:''}
   <div class="ng-row"><button data-unit="${g.id}" class="ng-chip">${icon('people',16)}看组合详情 ${arrow()}</button>
   ${g.members.length>=2&&g.members.length<=6?`<button data-rel="select" data-v="${g.members}" class="ng-chip">${icon('network',16)}查共同关系 ${arrow()}</button>`:''}
   ${g.songs.slice(0,3).map(t=>tune(t)).join('')}</div>${reshuffle(g)}
   ${g.series==='PJ: REFRAC7IONS'?nodeChip('pj7'):''}
   ${g.name==="I'm a Cutie Finder"?'<details class="ng-answer"><summary>为什么两天的演唱人数不同？'+icon('down',17)+'</summary><p>五位成员分别来自迷光（黛冬优子）、放课后（园田智代子）、CoMETIK（铃木羽那）、SHHis（七草日花）和花组（大崎甜花）。Still blue 首日，五位成员中有四位的声优登台。次日，园田智代子的声优白石晴香也加入了《カウントダウンラブ》。</p><div class="ng-row">'+gig(stageIDs.pj7,'DAY1 · 四人','カウントダウンラブ')+gig('shinycolors_refrac7ions_sb~1','DAY2 · 五人','カウントダウンラブ')+'</div>'+refs([nodes.get('pj7').refs.at(-1)])+'</details>':''}
   ${refs([['组合出处',g.url],...(g.refs||[])])}`
  }
  const id=n.id,isMain=id==='main',b=projects.includes(id);
  const other={jupiter:[40008,40009,40043],ds:[70001,70002,40004],va:[70003,70004,70005],876:[70001,70002,40004,70003,70004,70005],961:[70006,70007,70008],goku:roster('gk').filter(p=>p.i>=60015).map(p=>p.i),100:[60011],school:[60001,60010],765:[10002,30004],u149};
  const portrait=picks[id]||other[id];
  return `<div class="ng-tagline">${flag(n.kind)}<small lang="ja">${esc(n.jp)}</small></div><h2>${esc(n.name)}</h2>
    <p class="ng-lead">${annotate(n.lead)}</p>
    ${isMain?`<div class="ng-stats">${[[idols.length,'位偶像'],[units.length,'个分组'],[(light?(window.GUIDE_TOTALS?.songs||2569):api.docs.length).toLocaleString('en-US'),'首歌'],[light?(window.GUIDE_TOTALS?.shows||494):shows.length,'场 Live']].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>`:''}
    <p>${annotate(n.detail||n.body)}</p>
    ${Directory.fromMap(id)}
    ${['ds','va','961'].includes(id)?'<button class="ng-chip" data-atlas-brand="'+({961:'rival'}[id]||id)+'">查看偶像图鉴 '+arrow()+'</button>':''}
    ${isMain?`<div class="ng-ask">${[
     ['企划和事务所有什么区别？','企划包含作品和活动，事务所与学校是故事中人物所属的机构。一个机构可以出现在多个企划中。','map/offices','按机构找人'],
     ['同一位偶像会出现在不同企划里吗？','会。有的偶像先后在不同作品中登场，有的受邀参加跨企划合作。可以对照作品介绍和当时的成员名单，了解每次登场的身份。','history','查看发展时间线'],
     ['怎样找到一首歌的演唱者？','录音版和现场演出的阵容可能不同。先选歌曲版本或演出场次，再查演唱署名。','','歌曲图鉴']
    ].map(([q,a,path,title])=>'<details class="ng-answer"><summary>'+q+icon('down',17)+'</summary><p>'+a+'</p>'+(path?btn(path,title+arrow(),'ng-chip'):'<button class="ng-chip" data-page="songs">'+title+arrow()+'</button>')+'</details>').join('')}</div>`:''}
    <details class="ng-answer" ${!isMain&&!b?'open':''}><summary>${esc(n.q)}${icon('down',17)}</summary><p>${annotate(n.a)}</p></details>
    ${portrait?`<div class="ng-row">${portrait.filter(one).map(i=>person(i)).join('')}</div>`:''}
    ${workLinks(id)}
    ${id==='stella'?starlitPeople():''}
    <div class="ng-row">
    ${b?chip('!idols/'+id,'认识 '+roster(id).length+' 位偶像','people'):''}
    ${b?chip('!groups/'+id,'全部分组','cards'):''}
    ${b||id==='ds'||id==='va'?chip('history/all/'+id,'发展历程','clock'):''}
    ${['stella','voy'].includes(id)?workSong(songs[id]):songs[id]?tune(songs[id]):''}${stageIDs[id]&&id!=='pj7'?gig(stageIDs[id]):''}
    ${id==='stella'?chip('history/all/st','作品历程','clock'):id==='961'?chip('history/all/rival','事务所历程','clock'):''}
    ${!isMain?n.links.filter(k=>nodes.has(k)).map(nodeChip).join(''):''}</div>
    ${refs(n.refs)}`
 }
 function atlas(id='main',target='',p='0'){
  const agencies=id==='offices';const n=nodes.get(id)||nodes.get('main');id=agencies?'offices':n.id;
  const root=id==='main',b=projects.includes(id),groups=b?getUnits(id):[];
  const g=target.startsWith('u')?groups.find(g=>'u'+g.id===target):null;
  const chars=b&&target==='people',path=chars?'map/'+id+'/people':branchPath(id,g),max=6;
  const items=agencies?Directory.org.map(o=>o.node):root?projects:g?g.members:chars?roster(id).map(p=>p.i):b?groups:n.links.filter(k=>nodes.has(k));
  const pages=Math.max(1,Math.ceil(items.length/max)),index=Math.min(pages-1,Math.max(0,parseInt(g||chars?p:target)||0));
  const seg=items.slice(index*max,index*max+max);
  const node=it=>{
   if(agencies){
    const o=Directory.org.find(o=>o.node===it);
    return '<button class="ng-node ng-related pd-map-org" data-person="'+o.id+'" style="--pc:'+mark(o.b)+'">'+AtlasLocale.insignia(o.id)+'<b>'+esc(o.cn)+'</b></button>'
   }
   if(g||chars)return `<button data-id="${it}" class="ng-node ng-face">${picture(one(it),'small',undefined,1,false)}<b>${esc(one(it).cn)}</b></button>`;
   if(b)return btn(branchPath(id,it),faces(it.members,3)+`<b>${esc(it.cn!==it.name&&it.cn.length<13?it.cn:tag(it))}</b>`,'ng-node ng-group',`title="${esc(tag(it))}"`);
   if(projects.includes(it))return btn('map/'+it,`<span class="ng-insignia">${logo(it)}</span><b>${esc(label(it))}</b><small>${it==='cg'?'CG':esc(shortName(offices[it]))} · ${roster(it).length} 人</small>`,'ng-node ng-brand');
   return btn('map/'+it,`${icon(it==='moiw'?'live':'network',22)}<b>${esc(shortName(it))}</b><small>${esc(nodes.get(it).kind)}</small>`,'ng-node ng-related')
  };
  const spots=[[],[[19,50]],[[19,50],[81,50]],[[19,23],[81,50],[19,77]],[[19,24],[81,24],[19,76],[81,76]],[[19,18],[81,30],[16,50],[81,70],[19,82]],[[19,18],[81,18],[16,50],[84,50],[19,82],[81,82]]][seg.length];
  const wires=[],parts=seg.map((it,j)=>{
   const [x,y]=spots[j],c=tones[b?id:it]||'#617ad1';
   wires.push(`<path d="M50 50 C ${x>50?68:32} 50, ${x>50?65:35} ${y}, ${x} ${y}" stroke="${c}" vector-effect="non-scaling-stroke"/>`);
   return `<div style="left:${x}%;top:${y}%;--nc:${c}" class="ng-point">${node(it)}</div>`
  });
  const links=[...nodes.keys()].filter(k=>k!=='main'&&!projects.includes(k));
  const jump=chars?`<select data-ng-select aria-label="直达偶像"><option value="${path}">选择偶像 · ${items.length}</option>${items.map((i,j)=>`<option value="${path}/${Math.floor(j/max)}/${i}">${esc(one(i).cn)}</option>`).join('')}</select>`:groups.length>max?`<select data-ng-select aria-label="直达分组"><option value="map/${id}">选择分组 · ${groups.length}</option>${groups.map(t=>`<option ${t===g?'selected':''} value="${branchPath(id,t)}">${esc(tag(t))}${tag(t)!==t.cn?' · '+esc(t.cn):''}</option>`).join('')}</select>`:'';
  const core=root?logo('main'):b&&!g?logo(id):icon(g?'people':'network',21);
  const central=agencies?'事务所与学校':chars?'偶像一览':g?g.cn||g.name:root?'全系列':shortName(id);
  const home=btn('map',icon('map',17)+'全景图','ng-text');
  const sub=b?btn('map/'+id,esc(label(id)),'ng-text'):esc(label(id));
  const welcome=b&&!g&&!chars&&index===0?`<section class="nx-intro"><div><h2>${esc(label(id))}</h2><p>${esc(n.body)}</p></div><div class="ng-row">${btn('!idols/'+id,'人物图鉴 '+arrow(),'ng-chip') }${btn('!groups/'+id,'组合一览 '+arrow(),'ng-chip')}${tune(songs[id],songs[id])}<button class="ng-chip" data-l="series-shows" data-v="${esc(id)}">相关 Live ${arrow()}</button></div></section>`:'';
  return `${welcome}<div class="ng-atlas">
   <section class="ng-panel ng-field">${root||agencies?`<div class="pd-map-switch">${btn('map',icon('map',15)+'按企划','','aria-pressed="'+root+'"')}${btn('map/offices',icon('people',15)+'按机构','','aria-pressed="'+agencies+'"')}<button data-page="relations">${icon('network',15)}按关系</button></div>`:''}<div class="ng-crumb">${agencies?'<h2>事务所与学校</h2>':root?'<h2>企划全景图</h2>':`${home}${arrow()}${sub}${g?arrow()+`<span>${esc(g.cn)}</span>`:''}`}
    <div class="ng-zoom">${btn('!minus','−','','aria-label="缩小地图"')}${btn('!reset','复位')}${btn('!plus','＋','','aria-label="放大地图"')}</div></div>
    <div class="ng-plane" aria-label="交互企划图"><div class="ng-world">
     <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke-width="2" opacity=".65">${wires.join('')}</g></svg>
     ${parts.join('')}
     ${btn(root?'!info':g||chars?'map/'+id:'map',`<span class="ng-insignia">${core}</span><strong>${esc(central)}</strong><small>${root?'系列介绍 ›':g||chars?'返回企划':'返回总览'}</small>`,'ng-center'+(g?' ng-unit':'') )}
    </div></div>
    <div class="ng-scale"><span>${agencies?'点机构看人物与所属作品':g?'点头像看人物':chars?btn('map/'+id,'切换分组','ng-text'):b?btn('map/'+id+'/people','切换偶像','ng-text'):root?'点击企划展开 · 拖动或缩放地图':'点击节点继续探索'}</span>${jump}${pages>1?`<div>${btn(path+'/'+(index+pages-1)%pages,icon('back',15),'','aria-label="上一组节点"')}${index+1} / ${pages}${btn(path+'/'+(index+1)%pages,arrow(),'','aria-label="下一组节点"')}</div>`:''}</div>
    ${btn('!info',esc(agencies?'事务所与学校':g?tag(g):label(id))+' · 查看介绍与问答 '+icon('down',15),'ng-to-info')}
    <div class="ng-branches"><div>${['事务所','学校'].some(t=>t===n.kind)?'其他事务所与学校':'事务所与学校'}</div>
    ${links.filter(k=>['事务所','学校'].includes(nodes.get(k).kind)).map(k=>btn('map/'+k,esc(shortName(k)),'',`aria-pressed="${id===k}"`)).join('')}
    <div>其他企划与作品</div>${links.filter(k=>!['事务所','学校'].includes(nodes.get(k).kind)).map(k=>btn('map/'+k,esc(shortName(k)),'',`aria-pressed="${id===k}"`)).join('')}</div></section>
    <aside id="ng-info" class="ng-panel ng-info" style="--ac:${tones[id]||'#377fe4'}">${agencies?'<h2>按机构找人</h2><p>765 同时出现在本家与百万，876 把 DS 和直播偶像连在一起。点开一家机构，就能对照不同作品的人物和工作人员。</p><div class="pd-row">'+Directory.org.map(o=>'<button class="pd-link" data-person="'+o.id+'">'+esc(o.cn)+arrow()+'</button>').join('')+'</div>':sideInfo(n,g)}</aside></div>`
 }
 function wireMap(){
  const plane=$('.ng-plane'),world=$('.ng-world');if(!plane||!world||!plane.addEventListener)return;
  let x=0,y=0,z=1,pinch=0,moved=false;
  const pointers=new Map(),clamp=(v,n)=>Math.max(-n,Math.min(n,v)),dist=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  function zoom(next,px=0,py=0){
   const old=z;z=Math.min(2.5,Math.max(.78,next));x=clamp(px+(x-px)*z/old,plane.clientWidth*(z*.5-.24));y=clamp(py+(y-py)*z/old,plane.clientHeight*(z*.5-.24));world.style.transform=`translate(${x}px,${y}px) scale(${z})`
  }
  plane.view=()=>({x,y,z});
  if(pendingView?.route===route&&pendingView.plane){({x,y,z}=pendingView.plane);zoom(z)}
  plane.addEventListener('wheel',e=>{
   if(!e.ctrlKey&&!e.shiftKey)return;
   e.preventDefault();let r=plane.getBoundingClientRect();zoom(z*Math.exp(-e.deltaY/350),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
  },{passive:false});
  plane.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   if(!pointers.size)moved=false;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size===2){pinch=dist();moved=true}
  });
  plane.addEventListener('pointermove',e=>{
   const p=pointers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(!moved&&Math.hypot(dx,dy)<6)return;
   moved=true;plane.setPointerCapture(e.pointerId);p.x=e.clientX;p.y=e.clientY;
   if(pointers.size===2){const d=dist();if(pinch>0)zoom(z*d/pinch);pinch=d}
   else{x+=dx;y+=dy;zoom(z)}
  });
  for(const evt of ['pointerup','pointercancel','pointerleave'])plane.addEventListener(evt,e=>{pointers.delete(e.pointerId)});
  plane.addEventListener('click',e=>{if(moved&&e.detail){e.preventDefault();e.stopPropagation()}},true);
  $('.ng-zoom').addEventListener('click',e=>{
   const move=e.target.closest('button')?.dataset.guide;
   if(move==='!reset'){x=y=0;zoom(1)}else if(move)zoom(z*(move==='!plus'?1.2:1/1.2))
  })
 }


 // Stable event IDs are independent of ordering. Keep the old /year/project/type routes.
 const years=unique(events.map(e=>e.date.slice(0,4))).sort(),tracks=['all',...projects,'ds','va','rival','st'];
 const types=unique(events.map(e=>e.type)),eventIndex=new Map(events.map(e=>[e.id,e]));
 const historyNames={any:'全部企划',all:'系列综合',as:'765 本家',cg:'灰姑娘女孩',ml:'百万现场',sm:'SideM',sc:'闪耀色彩',gk:'学园偶像大师',ds:'Dearly Stars',va:'vα-liv',rival:'961 事务所',st:'星耀季节'};
 const historyColors={...tones,sc:'#9c75ef',rival:'#59598c',st:'#b461a3'};
 const historicReps=[['hd-10002-td',.509,.16,.108],['hd-20084',.518,.282,.195],['hd-30004-td',.49,.181,.113],['hd-40034',.49,.17,.112],['hd-50011-2',.514,.291,.17],['gk-saki',.301,.324,.197]];
 const debuts=['h20050726','h20111128','h20130227','h20140223','h20180424','h20240516'];
 const historyLink=(y='all',b='any',t='any',id='')=>['history',y,b,t,id].join('/').replace(/\/$/,'');
 const inTrack=(e,b)=>b==='any'||e.brands.includes(b)||e.songBrands?.includes(b);
 const eventRoute=(e,b='any')=>historyLink(e.date.slice(0,4),b,'any',e.id);
 const hi=(name,n=16)=>typeof Sky!=='undefined'?Sky.ic(name,n):icon('clock',n);
 const hDate=(s)=>s.replaceAll('-','.');
 const guideBranch=b=>b==='all'?'main':Directory.guideID(b);
 function historyHero(){
  const logos=projects.map((b,i)=>{
   const [k,x,y,h]=historicReps[i],e=eventIndex.get(debuts[i]);
   if(!e)return '';
   return btn(eventRoute(e,b),`<span><img src="${esc(src(k))}" style="height:${(i===1?64:54)/h}%;left:50%;top:${i===5?50:49}%;transform:translate(-${100*x}%,-${100*y}%)" alt=""></span>${e.date.slice(0,4)}`,'ch-rep',`style="--pos:${[17,9,23,35,33,11][i]}%" aria-label="${historyNames[b]} · ${esc(e.title)}" title="${historyNames[b]}"`)
  }).join('');
  return `<div class="ch-hero"><div class="ch-sky s-breezy">${typeof Sky!=='undefined'?Sky.sky:''}</div>
   <div class="ch-heading"><span>Our History ${typeof Sky!=='undefined'?Sky.spark('#ffbd16',20):''}</span><h1>发展时间线</h1></div>
   <div class="ch-flow"><svg viewBox="0 0 820 170" preserveAspectRatio="none" aria-hidden="true"><path d="M0 108C195 -84 450 259 820 30" fill="none" stroke="white" stroke-width="5"/><path d="M0 116C195 -76 450 267 820 38" fill="none" stroke="#fff8" stroke-dasharray="5 6" stroke-width="2"/></svg>${logos}</div></div>`
 }
 function historyChoice(id,b='any'){
  const e=eventIndex.get(id);
  return e?btn(eventRoute(e,inTrack(e,b)?b:'any'),`<time>${hDate(e.date)}</time><span>${esc(e.title)}</span>${arrow()}`,'ch-link'):''
 }
 function historyOverview(){
  const eras=[
   ['2005','街机厅里的 765 事务所','最早的制作人先到街机厅选偶像、排练、参加试镜。两年后，Xbox 360 让人能在家里继续制作。随后登场的 961 带来对手，876 则让玩家从偶像的视角看故事。',['h20050726','h20070125','h20080727','h20090917']],
   ['2011','从一间事务所到多个企划','电视动画讲述 765 的日常，灰姑娘和百万陆续在手机上登场。SideM 在联合公演上公布，让曾与 765 竞争的 Jupiter 有了新的舞台。',['h20110707','h20111128','h20130227','h20140223']],
   ['2015','指尖上的舞台与组合故事','灰姑娘和百万把 3D 舞台带进节奏游戏，315 的偶像们走上电视。283 事务所从四个组合出发，让玩家在养成中体验成员之间的故事。',['h20150903','h20170629','h20171007','h20180424']],
   ['2020','隔着屏幕，也能一起唱','线上公演、游戏联动与联合演出，给了不同企划更多相遇的机会。2023 年初，五个企划共登东京巨蛋。年底，两个系列又在这里交换了彼此的代表曲。',['h20201031','h20211014','h20230211','h20231209']],
   ['2024','从初星学园到二十周年','随着学园偶像大师开服，六大企划集齐了。876 也迎来了新一代偶像。周年公演里，既能听见声优同台，也能看到偶像以角色形象站上舞台。',['h20240516','h20240623','h20251213','h20260726']]
  ];
  const last=events.at(-1);
  return `<div class="ch-section"><h2>从第一台街机说起</h2>${btn(eventRoute(last),'最近收录 · '+hDate(last.date)+arrow(),'ch-next')}</div>
  <div class="ch-eras">${eras.map(([year,name,desc,ids],i)=>`<section class="ch-era"><div><small>${year} — ${eras[i+1]?+eras[i+1][0]-1:'至今'}</small><h3>${name}</h3><p>${desc}</p></div><div>${ids.map(id=>historyChoice(id)).join('')}</div></section>`).join('')}</div>
  <div class="ng-row">${chip('history/branches','按企划对照','map')}${chip(historyLink(),'浏览全部 '+events.length+' 条记录','clock')}</div>`
 }
 function historyBranches(){
  const lanes=[
   ['as','765PRO ALLSTARS','h20050726','h20110707','h20250802'],
   ['cg','CINDERELLA GIRLS','h20111128','h20150903','h20261128'],
   ['ml','765 MILLIONSTARS','h20130227','h20170629','h20231008'],
   ['sm','315 事务所','h20140223','h20171007','h20260912'],
   ['sc','283 事务所','h20180424','h20231114','h20240405'],
   ['gk','初星学园','h20240516','h20250318','h20260516']
  ];
  const supplements=[
   ['ds','876 的前辈','《Dearly Stars》从偶像的视角讲故事。秋月凉后来加入了 315 的 F-LAGS。','h20090917','h20150430'],
   ['va','876 的新成员','从直播活动开始的三位候补生通过审查，正式在 876 出道。','h20230414','h20240623'],
   ['rival','对手事务所','961 是故事里的事务所。Project Fairy、Jupiter、玲音和诗花曾在不同作品里与 765 相遇。','h20080727','h20100918'],
   ['st','跨企划游戏','《星耀季节》让不同企划的偶像集结。游戏里的成员关系要结合这部作品来看。','h20200120','h20211014']
  ];
  const cap=b=>`<button class="ch-label" data-guide="map/${guideBranch(b)}">${historyNames[b]} ${arrow()}</button>`;
  const latest=years.at(-1);
  return `<div class="ch-section"><h2>六大企划从哪一年开始？</h2>${btn('map/main','企划全景图'+arrow(),'ch-next')}</div>
   <p class="ch-note">色带从企划公开或首作上线开始，圆点标出选录的节点。点击节点看当年的故事，点击企划名看介绍。</p>
   <div class="ch-lanes">${lanes.map(([b,office,...ids])=>{
    const group=ids.map(id=>eventIndex.get(id)).filter(Boolean);
    const pct=e=>100*(+e.date.slice(0,4)-years[0])/(latest-years[0])+'%';
    return `<section style="--ink:${historyColors[b]};--begin:${pct(group[0])}"><div>${cap(b)}<small>${office}</small></div>
    <div class="ch-track">${group.map(e=>btn(eventRoute(e,b),e.date.slice(0,4),'ch-stop',`title="${esc(e.title)}" aria-label="${esc(e.title)}" style="left:${pct(e)}"`)).join('')}</div>
    ${btn(historyLink('all',b),events.filter(e=>inTrack(e,b)).length+' 条'+arrow(),'ch-next')}</section>`
   }).join('')}</div>
   <p class="ch-note">SideM 的首次公布、开服和恢复运营都在 2014 年。选中 2014 年的节点，可以在年表里逐条查看。</p>
   <div class="ch-section"><h2>还有哪些事务所和作品？</h2></div>
   <div class="ch-more">${supplements.map(([b,kind,body,...ids])=>`<section style="--ink:${historyColors[b]}"><div>${cap(b)}<small>${kind}</small></div><p>${body}</p>${ids.map(id=>historyChoice(id,b)).join('')}${btn(historyLink('all',b),'查看相关历程'+arrow(),'ch-next')}</section>`).join('')}</div>
   <div class="ng-row">${chip('map/765','同在 765 的两支队伍','map')}${chip('map/876','876 的两代偶像','map')}${chip('map/jupiter','Jupiter 与 315','map')}</div>`
 }
 const historyKinds={游戏:'#e54862',动画:'#c57600',音乐:'#138474',合作:'#8954d6',Live:'#1672f8',企划:'#8954d6',周年:'#c64f8c',人物:'#14816c',幕后:'#5264ac'};
 const kindBadge=kind=>`<span class="ch-kind" style="--kind:${historyKinds[kind]||historyKinds.合作}">${esc(kind)}</span>`;
 const historyTag=b=>btn('map/'+guideBranch(b),`<i style="background:${historyColors[b]}"></i>${historyNames[b]}`,'ch-tag');
 const stageRows=e=>(e.showLinks||[e.show]).map(id=>showMap.get(id)).filter(Boolean);
 function historyDetail(e){
  const stages=stageRows(e),s=showMap.get(e.show)||stages[0],place=e.place||s?.v;
  const span=stages.at(-1)?.d>e.date?' – '+hDate(stages.at(-1).d).slice(stages.at(-1).d.slice(0,4)===e.date.slice(0,4)?5:0):'';
  const links=(e.extra||[]).map(source).join('');
  const tags=(title,list,detail='')=>list?.length?`<div class="ch-tags"><span>${title}</span><div>${list.map(historyTag).join('')}${detail?'<small>'+esc(detail)+'</small>':''}</div></div>`:'';
  const img=!light&&s?.art?api.trigger(s,api.cover(s,true)+'<span>查看歌单</span>','',e.id==='h20231209'?'ch-art ch-ijigen':'ch-art'):'';
  const buttons=!light?stages.map((r,i)=>{
   const same=stages.filter(t=>t.d===r.d);
   if(r.sub&&same.length>1&&stages.some(t=>t!==r&&t.day===r.day)){
    return api.trigger(r,esc(r.d.slice(5).replace('-','/')+' · '+r.sub)+hi('arrow',17),'','ch-gig ch-multi')
   }
   const day=r.day==='DAY1'&&stages.length===2?'DAY 1　首日':r.day==='DAY2'&&stages.length===2?'DAY 2　次日':r.day||'查看';
   return api.trigger(r,esc(day)+'歌单'+hi('arrow',17),'','ch-gig')
  }).join(''):'';
  const staff=(e.staff||[]).map(id=>Directory.lookup(id)).filter(Boolean).map(p=>`<button class="ng-chip" data-person="${esc(p.id)}">${esc(p.cn)}${arrow()}</button>`).join('');
  const cards=(e.people||[]).filter(one).map(p=>person(p)).join('');
  const tuneLink=(e.songs||[e.song]).filter(Boolean).map(song=>guideSong(song)?workSong(song):tune(song,'',e.type==='音乐'&&songDoc(song)?.records.find(t=>t.date===e.date&&(e.record?t.code===e.record:t.url===e.url||e.extra?.some(link=>link[1]===t.url))&&(!e.no||+t.no===e.no)))).join('')+(e.node?nodeChip(e.node):'')+(e.group?unitButton(units.find(g=>g.name===e.group)):'');
  return `<article class="ch-detail">
   <div class="ch-top">${e.show&&e.type==='合作'?kindBadge('Live')+kindBadge('跨企划合作'):kindBadge(e.type)}${source([e.source,e.url])}</div>
   <h2>${esc(e.title)}</h2>${e.subtitle?`<h3>${esc(e.subtitle)}</h3>`:''}
   <div class="ch-time"><time>${hi('cal')} ${hDate(e.date)}${span}</time>${place?`<span>${hi('loc')} ${esc(place)}</span>`:''}</div>
   <div class="ch-story">${img}<p>${annotate(e.body)}</p>
    <div class="ch-related">${tags(e.lineup?'偶像大师出演':'相关企划',e.lineup||e.brands)}${tags('特邀出演',e.guests)}${tags('歌曲关联',e.songBrands,e.songNote)}</div>
   </div>
   ${buttons?`<div class="ch-actions">${buttons}</div>`:''}
   ${window.AtlasWorks?.forEvent(e.id)||''}
   ${cards||staff?`<div class="ng-row ch-cast">${cards}${staff}</div>`:''}
   ${tuneLink||links?`<div class="ng-row ch-refs">${tuneLink}${links}</div>`:''}
   ${btn('!returnEvents',icon('down',14)+' 回到事件列表','ch-back-list')}</article>`
 }
 // Search within the chosen year, project and medium. Compare Japanese and Chinese aliases as well.
 function historySearch(e){
  return searchNorm([e.date,e.title,e.subtitle,e.body,e.song,...(e.songs||[]),e.group,e.record,e.songNote,e.place,e.type,...(e.aliases||[]),
   ...[...e.brands,...(e.songBrands||[])].map(k=>historyNames[k]),
   ...stageRows(e).map(s=>[s.n,s.v,s.sub].join(' ')),...(e.people||[]).map(one).filter(Boolean).map(p=>p.cn+' '+p.jp),
   ...(e.staff||[]).map(k=>Directory.lookup(k)).filter(Boolean).map(p=>p.cn+' '+p.jp)].join(' '))
 }
 let refreshTimeline;
 function historyDetailView(y,b,t,id){
  if(!years.includes(y))y='all';
  if(!tracks.includes(b))b='any';
  if(!types.includes(t))t='any';
  const list=['all',...years],k=list.indexOf(y);
  const yearChoice=v=>historyLink(v,b,t);
  const move=(dest,prev,label)=>dest?btn(dest,hi(prev?'back':'next',18),'ch-step',`aria-label="${label}"`):`<button class="ch-step" disabled aria-label="${label}">${hi(prev?'back':'next',18)}</button>`;
  const pick=(items,v,f,txt,label)=>`<select data-ng-select aria-label="${label}">${items.map(x=>`<option value="${esc(f(x))}" ${x===v?'selected':''}>${esc(txt(x))}</option>`).join('')}</select>`;
  const yearStrip=`<div class="ch-years">${move(k?yearChoice(list[k-1]):'',true,'上一年')}<div id="ch-years">${list.map(v=>btn(yearChoice(v),v==='all'?'历年':v,'',`aria-pressed="${v===y}"`)).join('')}</div>${move(list[k+1]?yearChoice(list[k+1]):'',false,'下一年')}</div>`;
  const base=events.filter(e=>(t==='any'||e.type===t||t==='Live'&&e.show)&&inTrack(e,b)&&(y==='all'||e.date.startsWith(y)));
  const filters=`<div class="ch-filters">${pick(list,y,yearChoice,v=>v==='all'?'全部年份':v+' 年','选择年份')}${pick(['any',...tracks],b,v=>historyLink(y,v,t),v=>historyNames[v],'选择企划或作品')}${pick(['any',...types],t,v=>historyLink(y,b,v),v=>v==='any'?'全部类型':v,'选择类型')}
   <label>${hi('search',17)}<input id="ng-history-input" type="search" aria-label="在当前范围内搜索事件" placeholder="在当前范围内搜索" value="${esc(eventQ)}"></label></div>`;
  refreshTimeline=(focus=id)=>{
   const q=searchNorm(eventQ),rows=q?base.filter(e=>historySearch(e).includes(q)):base;
   if(!rows.length)return `<div class="ch-empty">这个范围还没有匹配的记录。${chip('!allEvents','清空筛选，查看全部记录','clock')}</div>`;
   const active=rows.find(e=>e.id===focus)||(y==='all'?rows[0]:rows.at(-1)),index=rows.indexOf(active);
   const link=e=>e&&historyLink(y,b,t,e.id);
   const nav=`<div class="ch-steps">${move(link(rows[index-1]),true,'上一条记录')}<span>${index+1} / ${rows.length}</span>${move(link(rows[index+1]),false,'下一条记录')}</div>`;
   return `<div class="ch-grid"><div class="ch-count"><strong ${y==='all'?'':'data-year'}>${y==='all'?'历年':y}</strong><span>${q?'找到':'精选'} ${rows.length} 条</span>${nav}</div>
    <div id="ch-list" role="group" aria-label="事件列表">${rows.map(e=>{
     const dual=e.show&&e.type==='合作',kind=dual?'Live':e.type;
     const badges=dual?`<span class="ch-dual">${kindBadge('Live')}${kindBadge('合作')}</span>`:kindBadge(kind);
     return btn(link(e),`<time>${hDate(e.date).slice(y==='all'?0:5)}</time><span>${esc(e.title)}</span>${badges}`,'ch-row',`aria-pressed="${active===e}" style="--ink:${historyKinds[kind]}"`)
    }).join('')}</div>
    ${historyDetail(active)}</div>`
  };
  return yearStrip+filters+`<div id="ch-results" aria-live="polite">${calendarReturn()}${refreshTimeline()}</div>
  <p class="ch-note">以日本当地日期为准。深夜动画沿用官网的放送日，24 点后对应次日凌晨。跨企划事件只记一次，参演阵容与歌曲关联分别标注。</p>`
 }
 const calendarReturn=()=>`${NaviCalendar?.recent?'<button class="ng-text nc-return" data-calendar-jump>'+icon('back',16)+'返回日历</button>':''}`;
 function timeline(y='overview',b='any',t='any',id=''){
  const pane=y==='overview'?0:y==='branches'?1:2;
  refreshTimeline=null;
  const tabs=[['history','历史总览'],['history/branches','企划发展图'],[historyLink(years.at(-1)),'详细年表']];
  return `${pane===2?'':calendarReturn()}<section class="chronicle">${historyHero()}<div class="ch-tabs" role="group" aria-label="发展时间线视图">${tabs.map(([r,name],i)=>btn(r,name,'',`aria-pressed="${i===pane}"`)).join('')}</div>
   ${pane===0?historyOverview():pane===1?historyBranches():historyDetailView(y,b,t,id)}</section>`
 }
 function matchEvent(){
  const results=$('#ch-results');
  if(results&&refreshTimeline){results.innerHTML=calendarReturn()+refreshTimeline('');focusTrack()}
 }
 function focusTrack(){
  for(const id of ['ch-years','ch-list']){
   const box=$('#'+id),item=box?.querySelector?.('[aria-pressed=true]');
   if(!item)continue;
   if(id==='ch-years')box.scrollLeft=item.offsetLeft-(box.clientWidth-item.offsetWidth)/2;
   else box.scrollTop=item.offsetTop-(box.clientHeight-item.offsetHeight)/2
  }
 }
 // Only annotate unambiguous words in narrative text. Keep the original phrase selectable.
 const idx=new Map();
 terms.forEach((t,j)=>[t.term,...t.aliases].forEach(k=>{if(k.trim()&&!idx.has(k))idx.set(k,j)}));
 const keywords=[...idx.keys()].filter(k=>k.length>=2||k==='P').filter(k=>!['组合','选手','角色','游戏','偶像','现场','歌曲','作品','动画','录音','舞台','老师','公司','事务所','社区','公式','声优','玩家','我们','官方','登场','企划','现场演唱','Live','LIVE','live'].includes(k));
 const rx=new RegExp(keywords.sort((a,b)=>b.length-a.length).map(k=>(/^[a-zA-Z0-9]/.test(k)?'(?<![a-zA-Z0-9])':'')+k.replace(/[.*+?^\u0024{}()|[\]\\]/g,'\\$&')+(/[a-zA-Z0-9]$/.test(k)?'(?![a-zA-Z0-9])':'')).join('|')||'(?!)','gu');
 function annotate(text){
  let a=[],last=0,seen=new Set();
  for(const m of text.matchAll(rx)){
   const j=idx.get(m[0]);
   if(j===undefined||seen.has(j)||seen.size>=4)continue;
   seen.add(j);a.push(esc(text.slice(last,m.index)),btn('!word/'+j,esc(m[0]),'ng-word','aria-haspopup="true"'));last=m.index+m[0].length
  }
  return a.join('')+esc(text.slice(last))
 }
 function termBlock(t,j,focus=false,k='all'){
  return `<article class="ng-def" ${focus?'id="ng-term-focus"':''}><div>${flag(t.type)}<h3>${esc(t.term)}</h3></div>
  ${t.aliases.length?`<small>${esc(t.aliases.join(' · '))}</small>`:''}
  <p>${esc(t.body)}</p>${focus?(window.AtlasWorks?.forTerm(t.term)||''):''}<div class="ng-row">${t.group?unitButton(units.find(g=>g.name===t.group)):t.node?nodeChip(t.node):''}${source([t.source,t.url])}${focus?(k?btn('!termsBack/'+k,icon('back',14)+' 返回结果','ng-text'):''):btn('terms/'+k+'/'+encodeURIComponent(t.term),'定位词条 '+arrow(),'ng-text')}</div></article>`
 }
 const matchTerm=(t,q)=>[t.term,...t.aliases].some(k=>searchNorm(k).includes(q));
 function termsList(k,v){
  const query=searchNorm(glossQ),selected=terms.find(x=>x.term===decode(v));
  let arr=terms.filter(t=>(k==='all'||!k||t.type===k)&&(!query||matchTerm(t,query)||searchNorm(t.body).includes(query)));
  if(query)arr.sort((a,b)=>+matchTerm(b,query)-+matchTerm(a,query));
  if(selected&&arr.includes(selected))arr=[selected,...arr.filter(t=>t!==selected)];
  return `<div class="ng-count">${arr.length} 个词条</div><div class="ng-defs">${arr.map(t=>termBlock(t,terms.indexOf(t),t===selected,k||'all')).join('')}</div>${arr.length?'':'<p class="ng-blank">没有找到这个词，试试简称、日文或清空筛选。</p>'}`
 }
 function dictionary(k='all',v){
  const cats=['all',...unique(terms.map(t=>t.type))];if(!cats.includes(k))k='all';
  return `<section class="ng-panel ng-gloss">${section('制作人黑话辞典','读到带虚线的词，可以悬停或轻触查看解释。')}
  <label class="ng-search">${icon('search',19)}<input aria-label="查找词语" id="ng-term-input" type="search" value="${esc(glossQ)}" placeholder="查称呼、简称、数字或梗"></label>
  <div class="ng-filters">${cats.map(t=>btn('terms/'+t,t==='all'?'全部':esc(t),'',`aria-pressed="${t===k}"`)).join('')}</div>
  <div id="ng-term-results">${termsList(k,v)}</div></section>`
 }
 let pop,anchor,pinned=false,vanish;
 function closeWord(){if(pop)pop.remove();pop=anchor=null;pinned=false;clearTimeout(vanish)}
 function displayWord(el,pin){
  if(anchor===el&&pop){
   clearTimeout(vanish);
   if(pin&&pinned)closeWord();else if(pin)pinned=true;return
  }
  const t=terms[+el.dataset.guide.split('/')[1]];if(!t)return;
  closeWord();anchor=el;pinned=pin;
  pop=document.createElement('aside');pop.className='ng-tooltip';pop.setAttribute('role','note');
  pop.innerHTML=btn('!close',icon('x',16),'ng-close','aria-label="收起释义"')+termBlock(t,0,true,'');
  const host=modal.open?modal:document.body;host.appendChild(pop);
  if(pop.showPopover){pop.setAttribute('popover','manual');pop.showPopover()}
  const r=el.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;
  pop.style.left=Math.max(9,Math.min(r.left-12,innerWidth-w-10))+'px';
  pop.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom+h+12>innerHeight?r.top-h-8:r.bottom+7))+'px';
 }
 function wordEvents(){
  document.addEventListener('pointerover',e=>{
   if(e.pointerType!=='mouse')return;
   const el=e.target.closest?.('.ng-word');
   if(el&&!pinned)displayWord(el,false);
   if(pop?.contains(e.target))clearTimeout(vanish)
  });
  document.addEventListener('pointerout',e=>{
   if(!pinned&&pop&&(anchor.contains(e.target)||pop.contains(e.target))&&!pop.contains(e.relatedTarget)&&!anchor.contains(e.relatedTarget))vanish=setTimeout(closeWord,205)
  });
  document.addEventListener('pointerdown',e=>{if(pop&&!pop.contains(e.target)&&!anchor.contains(e.target))closeWord()},true);
  document.addEventListener('keydown',e=>{if(pop&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeWord()}},true);
  document.addEventListener('scroll',e=>{if(pop&&!pop.contains(e.target))closeWord()},true);
  window.addEventListener('resize',closeWord);
  modal.addEventListener('close',closeWord)
 }
 function hints(text){
  const q=searchNorm(text);
  if(!q)return '';
  const a=data.nodes.filter(n=>[n.name,n.jp,n.id].some(t=>searchNorm(t).includes(q))).slice(0,3).map(n=>nodeChip(n.id));
  const z=terms.filter(t=>matchTerm(t,q)).slice(0,4).map(t=>chip('terms/all/'+encodeURIComponent(t.term),t.term,'book'));
  return a.length+z.length?`<div class="ng-row ng-hints">${a.join('')}${z.join('')}</div>`:''
 }


 const lanes={
  intro:['完全不了解','用六步理清企划、偶像和舞台','compass','#347bef'],
  song:['听到一首歌','从歌名找到歌手和组合','music','#e05389'],
  live:['看了一场 Live','从公演歌单认人，分清角色与声优','live','#785bd9'],
  idol:['喜欢一位偶像','了解她或他的队友、故事与歌曲','heart','#168e9a'],
  anime:['想从动画看起','按你喜欢的故事选择第一部','tv','#dd792b'],
  game:['想了解游戏','从养成、节奏和跨企划作品中选','game','#3675c4']
 };

 // Use the cast lists of the selected work. Keep slot 3 as a fallback for
 // legacy deep links that landed on a later step without a character ID.
 const allstars=roster('as').map(p=>p.i);
 const theater=Directory.lookup('765').roster.flatMap(([,ids])=>ids);
 const cinderellaProject=Directory.lookup('346').roster.filter(([name])=>name.includes('Cinderella Project')).flatMap(([,ids])=>ids);
 // https://imas-sidem.com/staffcast/
 const sideAnime=['DRAMATIC STARS','Beit','S.E.M','High×Joker','W','Jupiter'].map(name=>coreUnits('sm').find(g=>g.name===name)).filter(Boolean);
 const hatsuboshi=roster('gk').filter(p=>p.campus==='hatsu'&&(!p.state||p.state==='play')).map(p=>p.i);
 const works={
  anime:[
   ['as','偶像大师（2011）','电视动画《偶像大师》讲述 765 事务所偶像们的成长，之后可以接着看剧场版《走向光辉的彼岸！》。',10002,'https://www.aniplex.co.jp/lineup/idolmaster/',allstars],
   ['cg','灰姑娘女孩','从 2015 年的电视动画认识 Cinderella Project 的 14 位成员，看看她们如何组成不同的小队。',20084,'https://cinderella-library.idolmaster-official.jp/history/detail/?p=20150109_1',cinderellaProject],
   ['sm','SideM','从 315 事务所的男偶像开始，看不同职业的人为什么选择同一座舞台。对 Jupiter 感兴趣，可以先补《Episode of Jupiter》。',40034,'https://online.aniplex.co.jp/itemvmnHSnsM.html',sideAnime.flatMap(g=>g.members)],
   ['ml','百万现场！','想了解 765 的剧场，从春日未来、最上静香、伊吹翼的相遇看起。遇到熟悉的前辈时，试着回地图找找本家。',30004,'https://millionlive-anime.idolmaster-official.jp/',theater],
   ['sc','闪耀色彩','第一季从 283 事务所的四支组合讲起。看完之后可以接着看第二季，认识更多组合。',50011,'https://shinycolors-anime.idolmaster-official.jp/introduction/',coreUnits('sc').slice(0,4).flatMap(g=>g.members)],
   ['u149','灰姑娘女孩 U149','可以直接从第 3 艺能课看起，跟着九位女孩和刚到任的制作人一起经历出道前的挑战。',20104,'https://idolmaster-official.jp/cinderellagirls/u149_anime/character',u149]
  ],
  game:[
   ['gk','学园偶像大师','从初星学园已开放培育的偶像中选择一位，陪她上课、练习、参加考试，一起准备下一场舞台。',60001,'https://gakuen.idolmaster-official.jp/',hatsuboshi],
   ['ml','Theater Days','想在节奏游戏里认识 765 的偶像，可以先看剧场和舞台。可以先听一首喜欢的歌，再认识演唱这首歌的伙伴。',30004,'https://millionlive-theaterdays.idolmaster-official.jp/',theater],
   ['sc','闪耀色彩','喜欢读角色故事，可以从原作的偶像养成开始。先选一组伙伴，看看同一件事在不同成员眼里是什么样子。',50011,'https://shinycolors.idolmaster-official.jp/',coreUnits('sc').flatMap(g=>g.members)],
   ['sc','Song for Prism','想看 283 事务所的 3D 舞台，也喜欢节奏游戏，可以在这里选择组合和成员。',50011,'https://shinycolors-song-for-prism.idolmaster-official.jp/introduction/',coreUnits('sc').flatMap(g=>g.members)],
   ['stella','星耀季节','想了解跨企划合作，可以从主机、PC 上的《星耀季节》开始。从 Project LUMINOUS 的 29 位初始成员中选一位，看看她和跨企划的伙伴们合作了哪些曲目。',70009,'https://starlit-season.idolmaster.jp/idol/',starlitRosters.initial]
  ]
 };
 const routeNames=Object.keys(lanes);
 // Read the old single progress record as well. A trip to a map or a
 // second route must never displace the last step of the first route.
 const progressKey='imasAtlas.routes.1',progress=new Map();
 function lane(path){
  const [tab,k]=path.split('/');
  return tab==='start'&&routeNames.includes(k)?k:''
 }
 function saveStep(path,persist=true){
  if(!valid(path))return;
  const k=lane(path);
  if(!k||k!=='intro'&&!path.split('/')[2])return;
  progress.delete(k);progress.set(k,path);
  if(persist)try{localStorage.setItem(progressKey,JSON.stringify([...progress.values()]))}catch{}
 }
 try{
  const previous=JSON.parse(localStorage.getItem(progressKey)||'[]');
  if(Array.isArray(previous))for(const step of previous)saveStep(step,false)
 }catch{}
 if(lane(resume)&&!progress.has(lane(resume)))saveStep(resume);
 function stepLabel(path){
  const [,k,,step]=path.split('/');
  return lanes[k][0]+' · 第 '+(Math.max(0,parseInt(step)||0)+1)+' 步'
 }
 function savedRoutes(){
  if(!progress.size)return '';
  return `<div class="ng-resume"><b>继续探索</b><div class="ng-row">${[...progress.values()].reverse().map(path=>btn(path,icon('clock',16)+esc(stepLabel(path))+arrow(),'ng-continue')).join('')}</div></div>`
 }
 function newcomerNav(active){
  const pages=[['','入坑路线','route'],['practice','认人练习','cards'],['quiz','猜关系','network'],['stage','Live 认人','live']];
  const key=pages.some(([k])=>k===active)?active:'';
  return `<div class="ng-portal"><h1>新人入坑</h1>${btn('map',icon('back',16)+'首页','ng-text')}</div>
   <div class="ng-tabs ng-tools" role="group" aria-label="新人入坑">${pages.map(([k,t,ic])=>btn(k?'start/'+k:'start',icon(ic,19)+t,'',`aria-pressed="${k===key}"`)).join('')}</div>`
 }
 const scopeKeys=[...projects,...Directory.more,'other','all'];
 function practice(key,...extra){
  if(!scopeKeys.includes(key))key='all';
  const {group,status,members,pool,title}=quizScope([key,...extra].join('/'));
  const base='start/practice/'+key,g=group?.brand===key?group:null;
  const scope=base+(g?'/u'+g.uid:'');
  const states=[['play','已实装'],['wait','尚未实装'],['announced','已官宣待实装']].map(([v,t])=>[v,t,members.filter(p=>Directory.status(p)===v).length]).filter(([,,n])=>n);
  const groups=getUnits(key);
  const options=scopeKeys.map(b=>{
   const opt=quizScope(b);
   return btn('start/practice/'+b,icon(brands[b]?b:b==='all'?'people':'cards',21)+`<span>${esc(opt.title)}<small>${opt.pool.length} 位</small></span>`,'ng-scope',`style="--ac:${brands[b]?.[3]||'#3278dc'}" aria-pressed="${b===key}"`)
  }).join('');
  const groupPicker=groups.length?`<label>组合与分组<select id="ng-practice-group" data-ng-select><option value="${base}">整个企划</option>${groups.map(t=>`<option value="${base}/u${t.uid}" ${t===g?'selected':''}>${esc(groupLabel(t))} · ${t.members.length} 位</option>`).join('')}</select></label>`:'';
  const statusPicker=states.length>1||status?`<label>游戏状态<select id="ng-practice-status" data-ng-select><option value="${scope}">全部状态</option>${states.map(([v,t,n])=>`<option value="${scope}/${v}" ${status===v?'selected':''}>${t} · ${n} 位</option>`).join('')}</select></label>`:'';
  const range=(scope+(status?'/'+status:'')).slice('start/practice/'.length);
  return `<section class="ng-panel ng-practice">${section('认人练习','看立绘选名字。每轮最多 5 位，答错的可以单独再练。')}
   <div class="ng-scopes" role="group" aria-label="选择练习范围">${options}</div>
   <div class="ng-selectors">${groupPicker}${statusPicker}</div>
   <div class="ng-start"><div><b>${esc(title)} · ${pool.length} 位</b>
    <p>${pool.length<2?'这个范围不足两位，请更换分组或筛选条件。':g?'仅从这个分组有独立档案的成员中出题。':key==='other'?'按图鉴主企划收录六大企划之外的偶像。':key==='st'?'按 Project LUMINOUS 初始阵容出题。':key==='all'?'从全站偶像中随机抽取。':'可在上方指定组合或分组。'}</p></div>
    <button class="primary" data-range="${esc(range)}" ${pool.length<2?'disabled':''}>开始练习 ${arrow()}</button></div></section>`
 }
 function relationshipQuiz(){
  return `<section class="ng-panel ng-relationship">${section('猜关系','从亲属、队友和作品中的交集猜出另一位偶像。每轮 5 题，来自五个不同企划。')}
   <div class="ng-scopes">${projects.map(b=>`<div class="ng-scope" style="--ac:${mark(b)}">${icon(b,21)}<span>${esc(brands[b][0])}</span></div>`).join('')}</div>
   <div class="ng-start"><p>答题后可以查看解说，结束时可以回顾每组人物的共同记录。</p>
    <button class="primary" data-rel="quiz" data-v="">开始答题 ${arrow()}</button></div></section>`
 }
 function concertMatches(){
  if(!searchQ.trim())return {options:shows,tracks:new Map()};
  const concerts=NaviShows.lookup(searchQ),titles=NaviTitles.search(searchQ),tracks=NaviShows.tracks(searchQ,titles);
  const direct=concerts.strong||!titles.full?[...concerts.hits].sort((a,b)=>a[1].score-b[1].score).map(([s])=>s):[];
  return {options:unique([...direct,...tracks.keys()]),tracks}
 }
 function stageChoices(id,j){
  const {options,tracks}=concertMatches(),items=options.filter(s=>s.tracks.length);
  const s=showMap.get(id);
  if(!items.length)return `<p class="ng-blank">没有找到这场公演。${chip('!empty','清空搜索')}</p>`;
  const start=s&&items.includes(s)?s:null;
  const current=Number.isInteger(+j)&&start?.tracks[+j]?+j:0;
  const showsList=items.map(t=>{
   const first=tracks.get(t)?.[0]||0;
   const slot=t===start?current:first;
   return `<option value="start/stage/${esc(t.id)}/${slot}" ${t===start?'selected':''}>${esc([t.d,t.day,api.fullName(t)].filter(Boolean).join(' · '))}</option>`
  }).join('');
  return `<div class="ng-selectors">
   <label>选择公演 · ${items.length} 场<select id="ng-stage-show" data-ng-select><option value="start/stage">请选择场次</option>${showsList}</select></label>
   ${start?`<label>选择曲目<select id="ng-stage-track" data-ng-select>${start.tracks.map(([n,t],i)=>`<option value="start/stage/${esc(start.id)}/${i}" ${i===current?'selected':''}>${esc(n+' · '+t)}</option>`).join('')}</select></label>`:''}
   </div>${start?`<div class="ng-start"><div><b>${esc(api.fullName(start))}</b>
    <p>${esc([start.d,start.day,start.v].filter(Boolean).join(' · '))}</p><p>${esc(start.tracks[current][0]+' · '+start.tracks[current][1])}</p></div>
    <a class="primary" href="#live/stage/${encodeURIComponent(start.id)}/${current}">开始认人 ${arrow()}</a></div>`:''}`
 }
 function stagePicker(id,j){
  return `<section class="ng-panel ng-live">${section('看 Live 认人','选一场公演和一首歌，对照当时的舞台阵容。可手动翻页或标记回放时间点，记录只存在本机。')}
   <label class="ng-search">${icon('search',20)}<input id="ng-route-input" type="search" autocomplete="off" aria-label="搜索公演或曲目" placeholder="公演名、场馆、日期或歌名" value="${esc(searchQ)}"></label>
   <div id="ng-route-results">${stageChoices(id,j)}</div></section>`
 }
 function updateResults(){
  const [,k,id,j]=route.split('/');
  $('#ng-route-results').innerHTML=k==='stage'?stageChoices(id,j):routeOptions(k)
 }
 function start(k,id='',step=0,person='',unit=''){
  return ['start',k,encodeURIComponent(id),step,person,unit].join('/').replace(/\/+$/,'')
 }
 // Keep the source roster intact. Only people with a profile become selectable buttons.
 function recording(doc){
  const r=doc.main;
  return r&&!r.partial&&(r.ids.length||r.guests.length||r.artist)?r:doc.records.find(t=>!t.partial&&(t.ids.length||t.guests.length))
 }
 const vocalRow=(r,s)=>!r[5]&&r[2].length&&r[3]!=='管弦乐演奏'&&!['器乐演奏','管弦乐演奏'].includes(api.trackMeta?.(r,s));
 const verifiedRows=s=>s.tracks.filter(r=>vocalRow(r,s));
 // Resolve the same default version for a search card and the first step.
 // A joint Futami credit (-1) is one line, never an inferred head count.
 function defaultVersion(d){
  return recording(d)||d.live.find(({r,s})=>vocalRow(r,s)&&r[2].some(one))||d.games.find(t=>!t.partial&&t.ids?.length)
 }
 function versionIDs(v){
  return unique(v?.ids||(v?.r&&vocalRow(v.r,v.s)?v.r[2]:[]))
 }
 function creditCount(ids,extra=[]){
  const n=ids.length+extra.length;
  return n?n+(ids.includes(-1)?' 项署名':' 人'):''
 }
 const castName=i=>i===-11?'诗花（詩花）':api.name(i);
 function guests(ids,extra=[]){
  const labels=unique([...ids.filter(i=>i!==-1&&!one(i)).map(castName),...extra].filter(Boolean));
  const joint=ids.includes(-1)?`<div class="jr-extras"><b>双海姐妹（合并署名）</b><span>下田麻美 · 角色未区分</span><div class="ng-row">${person(10009)}${person(10010)}</div></div>`:'';
  return joint+(labels.length?`<div class="jr-extras"><b>另有署名 · 暂无独立图鉴</b>${labels.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:'')
 }
 const rowBox=(title,html,cls='')=>html?`<div class="jr-box ${cls}"><strong>${esc(title)}</strong><div class="ng-row">${html}</div></div>`:'';
 const relationLink=ids=>ids.length>=2&&ids.length<=6?`<button class="ng-chip" data-rel="select" data-v="${ids.join(',')}">${icon('network',16)}查看共同关系 ${arrow()}</button>`:'';
 function memberChoices(k,input,ids){
  const pick=i=>btn(start(k,input,1,i),picture(one(i),'small',undefined,1,false)+esc(one(i).cn)+arrow(),'ng-person');
  if(ids.length<=15)return ids.map(pick).join('');
  const entries=Object.keys(brands).map(b=>[b,ids.filter(i=>one(i).b===b)]).filter(([,a])=>a.length);
  return `<div class="jr-large">${entries.map(([b,a])=>`<details ${entries.length===1?'open':''}><summary>${kindDot(b)}${esc(b==='st'&&k==='game'?'新登场偶像':label(b))} <small>${a.length} 人</small>${icon('down',16)}</summary><div class="ng-row">${a.map(pick).join('')}</div></details>`).join('')}</div>`
 }
 // A shared line-up alone cannot establish an official unit. Require either the
 // credited unit name or a listed repertoire match with the exact membership.
 const namesUnit=(g,credit)=>[g.name,tag(g)].some(n=>{
   const a=norm(credit),b=norm(n);
   return b&&(a===b||a.startsWith(b+'[')||a.startsWith(b+'('))
 });
 function matchedUnit(groups,key,cast,credit='',extra=[]){
  if(cast.length<2)return;
  const byName=groups.find(g=>namesUnit(g,credit)&&cast.every(i=>g.members.includes(i)));
  if(byName)return byName;
  return !extra.length&&groups.find(g=>!g.guests?.length&&cast.length===g.members.length&&g.members.every(i=>cast.includes(i))&&g.songs.some(t=>api.songKey(t,g.brand)===key))
 }
 const groupName=g=>tag(g)+(g.cn!==tag(g)&&g.cn.length<=5?' · '+g.cn:'');
 function trackLink(s,r){
  const j=s.tracks.indexOf(r),meta=api.trackMeta?.(r,s)||'';
  return api.trigger(s,`<span>${esc(s.d)} · ${esc(s.day)} · 第 ${esc(r[0])} 首${!r[2].length?'':api.isFull(r,s)?' · 全员':' · '+r[2].length+' 人'}${meta&&meta!=='演唱'?' · '+esc(meta):''}</span><strong>${esc(r[1])}</strong><small>${esc(api.fullName(s))}</small>${arrow()}`,j,'jr-live')
 }
 function routeStages(doc,show,id,g,vocals,p,edition){
  const names=unique([doc,...(g?.songs||[]).map(n=>api.music.get(api.songKey(n,g.brand))),...p.solo.map(n=>api.music.get(api.songKey(n,p.b)))].filter(Boolean));
  const singing=doc?.live.filter(({r,s})=>vocalRow(r,s)&&r[2].includes(id))||[];
  if(edition?.r&&singing.includes(edition))singing.unshift(...singing.splice(singing.indexOf(edition),1));
  const changed=doc?.live.filter(({r,s})=>vocalRow(r,s)&&!r[2].includes(id))||[];
  let html='';
  if(show)html+=rowBox(p.cn+'在本场的演唱记录',vocals.map(r=>trackLink(show,r)).join(''),'jr-shows');
  if(doc){
   if(singing.length)html+=rowBox(p.cn+'演唱这首歌的记录',singing.slice(0,3).map(({s,r})=>trackLink(s,r)).join(''),'jr-shows');
   else html+=`<div class="jr-note">本站暂未查到${esc(p.cn)}在公演中演唱《${esc(doc.name)}》的逐曲记录。</div>`;
   html+=rowBox('同一首歌 · 换一组演唱者',changed.slice(0,singing.length?1:2).map(({s,r})=>trackLink(s,r)).join(''),'jr-shows')
  }
  if(!singing.length&&!vocals.length){
   const others=[];
   for(const d of names){
    const hit=d.live.find(({r,s})=>vocalRow(r,s)&&r[2].includes(id)&&s!==show&&!others.some(o=>o.s===s));
    if(hit)others.push(hit);if(others.length===2)break
   }
   if(!others.length)for(const s of shows){
    if(s===show)continue;
    const r=s.tracks.find(t=>vocalRow(t,s)&&t[2].includes(id)&&!api.isFull(t,s));
    if(r)others.push({s,r});if(others.length===2)break
   }
   html+=rowBox(p.cn+'的其他舞台',others.map(({s,r})=>trackLink(s,r)).join(''),'jr-shows')
  }
  return html+rowBox('对照歌曲的录音与现场',unique([doc,...vocals.map(r=>api.music.get(r.key)),...names].filter(Boolean)).slice(0,5).map(t=>tune(t,'',t===doc?edition:null)).join(''))+chip('start/idol','再认识一位偶像','heart')
 }
 function routeOptions(k){
  const intro=k==='intro',b=intro&&route.split('/')[4];
  const browse=Object.hasOwn(brands,b);
  if(intro)k='idol';
  const q=searchNorm(searchQ),entries=works[k]||[];
  if(!q&&!works[k]&&!browse)return '';

  let options=browse?roster(b).map(p=>p.i):entries;
  const evidence=new Map();
  if(q){
   if(k==='song'){
    const hits=NaviTitles.search(searchQ);
    for(const h of hits.best)evidence.set(h.d,h.t||NaviTitles.context(h)?.first||null);
    for(const hit of NaviTitles.byCredits(searchQ,hits).rows)if(!evidence.has(hit.d))evidence.set(hit.d,hit.t);
    options=[...evidence.keys()]
   }
   if(k==='live')options=concertMatches().options;
   if(k==='idol'){
    const matches=unique(api.filterIds(q).flatMap(i=>i===-1?[10009,10010]:[i]).filter(one));
    const names=p=>[p.cn,p.jp,p.roman,p.en,p.yomi,p.cv,...(window.AtlasCast?.names(p)||[]),...p.nickC,...p.nickJ].filter(Boolean).map(searchNorm);
    const score=i=>Math.min(...names(one(i)).map(s=>s===q?0:s.startsWith(q)?1:s.includes(q)?2:3));
    const allowed=browse?new Set(options):null;
    options=unique([...matches,...idols.filter(p=>names(p).some(s=>s.includes(q))).map(p=>p.i)]).filter(i=>!allowed||allowed.has(i)).sort((a,b)=>score(a)-score(b)||one(a).yomi.localeCompare(one(b).yomi,'ja'))
   }
  }
  const pages=Math.max(1,Math.ceil(options.length/12));
  const pn=browse?Math.min(pages-1,Math.max(0,parseInt(route.split('/')[5])||0)):0;
  const pageButton=(i,t)=>btn(start('intro','',2,b,i),t,'ng-chip',i>=0&&i<pages?'':'disabled');
  const pager=browse&&pages>1?`<div class="ng-row ng-browse">${pageButton(pn-1,'上一页')}${pn+1} / ${pages}${pageButton(pn+1,'下一页')}</div>`:'';
  return `<p class="ng-count">${q||browse?(options.length+' 个结果'+(!browse&&options.length>24?' · 显示前 24 个，请补充关键词':'')):'选择作品'}</p>${pager}
  <div class="ng-options">${options.slice(pn*12,browse?(pn+1)*12:24).map(x=>{
   let id,art,title,sub;
   if(k==='song'){
    const v=evidence.get(x)||defaultVersion(x),ids=versionIDs(v),brand=v?.b||v?.s?.b||x.main?.b||x.live[0]?.s.b||x.games[0]?.b;
    const by=[ids.slice(0,3).map(i=>i===-1?'双海姐妹（合并署名）':castName(i)).join('、'),creditCount(ids,v?.guests)].filter(Boolean).join(ids.length>3?' 等 ':' · ');
    id=songParam(x,v);art=faces(ids);title=x.name;
    sub=[brand==='mix'?'跨企划':label(brand),v?.s?v.s.d+' #'+v.r[0]:v?.code,by||x.live.length+' 条现场记录'].filter(Boolean).join(' · ')
   }else if(k==='live'){
    id=x.id;art=`<span class="ng-livecover">${api.cover(x)}</span>`;title=api.fullName(x);sub=x.d+' · '+x.day
   }else if(k==='idol'){
    id=x;art=picture(one(id),'small',undefined,1,false);title=one(id).cn;sub=label(one(id).b)
   }else{
    id=works[k].indexOf(x);art=x[5]?.length>3?'<span class="ng-work-count">'+x[5].length+' 人</span>':x[5]?faces(x[5]):picture(one(x[3]),'small',undefined,1,false);title=x[1];sub=x[2]
   }
   return btn(start(k,id),`${art}<span><b>${esc(title)}</b><small>${esc(sub)}</small></span>${arrow()}`,'ng-opt')
  }).join('')}</div>${options.length?'':`<p class="ng-blank">换一个关键词试试。${chip('!empty','清空搜索')}</p>`}`
 }
 const castList=ids=>`<div class="ng-row">${ids.map(id=>person(id)).join('')}</div>`;
 function storySteps(){
  const b=route.split('/')[4],chosen=Object.hasOwn(brands,b)?b:'';
  const pick=`<div class="intro-pick">
   <div class="ng-selectors">
    <label>按企划浏览<select id="ng-intro-brand" data-ng-select><option value="start/intro//2">全部企划</option>${[...projects,...Directory.more].map(k=>`<option value="start/intro//2/${k}" ${chosen===k?'selected':''}>${esc(brands[k][0])}</option>`).join('')}</select></label>
    ${chip('!random/'+chosen,'随机看一位','shuffle')}</div>
   <label class="ng-search">${icon('search',20)}<input id="ng-route-input" type="search" autocomplete="off" aria-label="选择偶像" placeholder="也可以搜索名字、声优或罗马字" value="${esc(searchQ)}"></label>
   <p class="ng-count">点选下方偶像可切换到人物路线，之后仍可回到这一步。</p>
   <div id="ng-route-results">${routeOptions('intro')}</div></div>`;
  return [
   ['系列','偶像大师从哪里开始？','系列从 2005 年的街机游戏起步。后来，偶像们的故事也走进了动画、唱片和演唱会。',chip('history','发展时间线','clock')+chip('map','企划全景图','map')],
   ['企划','企划和事务所有什么区别？','企划是一系列作品和活动的总称。事务所和学校则是故事里的人物所属机构。同一间事务所可以出现在不同企划中。',chip('map/offices','按机构找人','people')],
   ['偶像','怎样读懂一张偶像资料卡？','选一位你感兴趣的偶像。先看角色简介和登场作品，再看看有哪些队友、唱过哪些歌。声优一栏写的是为角色配音的人。',pick],
   ['组合','一位偶像可以参加几个组合？','除了长期一起活动的队友，偶像也可能为了某张唱片、一次活动或一场演出临时组队。看组合资料时，留意成员和活动背景。','<button data-page="relations" class="ng-chip">探索人物关系 '+arrow()+'</button>'],
   ['合作','跨企划合作意味着什么？','不同企划的偶像可以一起录歌、参加游戏或登上同一个舞台。要判断彼此是否在故事里认识，需要回到具体作品。',chip('map/main','查看企划全景图','map')],
   ['舞台','谁在现场唱了这首歌？','先选演出日期和场次，再查看曲目的演唱阵容。录音和现场可能由不同的人演唱，参与伴舞的成员也会另有分工。',chip('start/live','查找演出','live')+chip('start/song','查找歌曲','music')]
  ]
 }
 function guideRoute(k='',key='',at='0',who='',group=''){
  if(k==='practice')return practice(key,at,who);
  if(k==='quiz')return relationshipQuiz();
  if(k==='stage')return stagePicker(key,at);
  if(!routeNames.includes(k)){
   return `<section class="ng-panel ng-routes">${section('你是怎么认识偶像大师的？','任选一个起点。沿途可以点开资料，也可以换人或换组合。')}
    ${savedRoutes()}<div class="ng-lanes">${routeNames.map(v=>{
     const [name,sub,ic,c]=lanes[v];return btn('start/'+v,`<i class="route-symbol" aria-hidden="true">${icon(ic,74)}</i><span>${icon(ic,24)}<strong>${name}</strong><small>${sub}</small>${icon('arr',20)}</span>`,'ng-lane',`style="--ac:${c}"`)
    }).join('')}</div></section>`
  }
  const input=decode(key);
  const doc=k==='song'?songDoc(input):null,show=k==='live'?showMap.get(input):null,work=/^[0-9]+$/.test(input)?works[k]?.[input]:null;
  const title=doc?.name||(show?api.fullName(show):'')||work?.[1]||(k==='idol'&&one(input)?.cn);
  const top=btn('start',icon('back',15)+'全部路线','ng-text');
  if(k!=='intro'&&!title){
   return `<section class="ng-panel ng-routes">${section(lanes[k][0],lanes[k][1],top)}
   ${works[k]?'':`<label class="ng-search">${icon('search',20)}<input id="ng-route-input" type="search" value="${esc(searchQ)}" aria-label="搜索路线起点" placeholder="${k==='live'?'搜公演名、场馆或日期':k==='song'?'输入歌名，或用空格加上演唱者':'输入偶像名、声优或昵称'}"></label>`}
   <div id="ng-route-results">${routeOptions(k)}</div></section>`
  }
  const steps=[];let needsChoice=false;
  if(k==='intro')steps.push(...storySteps());
  else{
   const token=doc&&input.startsWith('@')?input.split('|')[1]:'';
   const version=token?.startsWith('r')?token.slice(1):'';
   const stage=token?.startsWith('s')&&doc.live.find(v=>api.rowToken(v)===token.slice(1));
   const rows=show?verifiedRows(show):[];
   const fallback=doc&&!token&&defaultVersion(doc);
   const rec=doc&&(token?doc.records.find(t=>String(t.row)===version):doc.records.includes(fallback)&&fallback);
   const liveOnly=doc&&(token?stage:fallback?.r&&fallback);
   const game=doc&&(token?doc.games.find(t=>String(t.row)===version):doc.games.includes(fallback)&&fallback);
   const origin=rec||liveOnly||game;
   if(token&&!origin)return `<section class="ng-panel">${section(esc(doc.name),'该版本暂未找到，仍可查看歌曲或重选版本。',top)}${tune(doc)}${chip('start/song','重新选歌')}</section>`;
   const stageVocals=liveOnly&&vocalRow(liveOnly.r,liveOnly.s);
   const raw=unique(doc?versionIDs(origin):show?(rows.length?rows.flatMap(r=>r[2]):show.cast):work?.[5]||[work?work[3]:+input]);
   const ids=raw.filter(one),explicit=ids.includes(+who);
   needsChoice=ids.length>1&&!explicit;
   const id=explicit?+who:work&&ids.includes(work[3])?work[3]:ids[0],p=one(id);
   const groups=p?belongs(p).filter(g=>g.members.length>=2):[];
   const vocals=rows.filter(r=>r[2].includes(id));
   const pickedLive=vocals.map(r=>({r,g:matchedUnit(groups,r.key,r[2],r[3])})).find(x=>x.g);
   const matched=rec&&!rec.partial?matchedUnit(groups,doc.key,raw,rec.artist,rec.guests):pickedLive?.g;
   const sameCast=matched&&!namesUnit(matched,rec?.artist||pickedLive?.r[3]);
   const joined=doc&&rec&&!rec.partial&&!matched&&(raw.length+rec.guests.length>1)&&ids.length;
   const regular=groups.find(g=>g.kind==='组合'&&g.brand===p.b)||groups[0];
   const chosen=groups.find(g=>group!==''&&g.id===+group);
   const sameRecording=joined&&!chosen;
   const g=sameRecording?null:(chosen||matched||regular);
   const sections=work?.[0]==='sm'?sideAnime:work?.[0]==='sc'?coreUnits('sc'):null;
   const options=sections?'<div class="jr-large">'+sections.filter(g=>g.members.some(i=>ids.includes(i))).map(g=>'<details><summary>'+esc(groupName(g))+icon('down',16)+'</summary><div class="ng-row">'+memberChoices(k,input,g.members.filter(i=>ids.includes(i)))+'</div></details>').join('')+'</div>':memberChoices(k,input,ids);
   const more=guests(raw,rec?.guests||game?.guests);
   if(doc){
    const count=creditCount(raw,origin?.guests);
    const nonVocal=liveOnly&&!stageVocals&&liveOnly.s.parts?.[liveOnly.r[0]];
    const label=rec?doc.known&&rec===doc.main?'原版录音':'本版录音':nonVocal?'舞台分工':liveOnly?'舞台署名':game?'游戏名单':'署名';
    const first=rec?[rec.date,rec.code,rec.no?'第 '+rec.no+' 轨':''].filter(Boolean).join(' · '):'';
    const credit=sameCast?'这版录音的演唱者与 '+tag(matched)+' 的成员一致。':matched?'由 '+tag(matched)+' 演唱。':'';
    const detail=rec?credit+(ids.length?(ids.length>1?'点头像认识其中一位，接着看队友和演出。':'点头像认识演唱者，接着看组合和舞台。'):raw.includes(-1)?'这里采用双海姐妹的合并署名，可以分别查看两人的档案。':'这版署名暂时没有对应的个人图鉴。'):
     nonVocal?'这是非演唱节目，点开当日歌单可查看出演分工。':
     liveOnly?(stageVocals?'以下是这场演出中该曲的舞台署名，可点头像继续认识成员。':'这次舞台暂无可核实的个人演唱名单，请查阅当日歌单。'):game?'从游戏关联的角色开始认识。游戏名单不代表共同录音或同台演唱。':'暂时没有可核实的个人演唱名单，可以打开歌曲版本查看来源。';
    const info=rec?`<div class="jr-note">${esc(rec.album)}${first?`<small>${esc(first)}</small>`:''}${rec.artist?`<details><summary>查看原始署名</summary><span lang="ja">${esc(rec.artist)}</span></details>`:''}</div>`:liveOnly?trackLink(liveOnly.s,liveOnly.r):game?.url?source(['游戏资料',game.url]):'';
    steps.push(['歌曲',doc.name,detail,rowBox(label+(count?' '+count+' · '+ids.length+' 人有图鉴':''),options+more+info)+tune(doc,'歌曲版本',origin)+(linkedWork(doc)?nodeChip(linkedWork(doc)):'')])
   }
   if(show)steps.push(['公演',title,show.d+' · '+show.day+' · '+(show.v||'场地待补')+'。'+(!ids.length?'本场暂未关联个人图鉴，可查阅当日歌单。':rows.length?'选一位偶像，看看声优和本场演唱的曲目。':'目前仅有出演名单，具体演唱请查歌单。'),gig(show.id)+rowBox(rows.length?'按曲目列出的成员':'出演名单',options+more)]);
   if(work)steps.push([k==='anime'?'动画':'游戏',title,work[2],source([k==='anime'?'动画资料':'游戏官网',work[4]])+nodeChip(work[0])+options+(work[0]==='stella'?workLinks('stella')+chip(start('song',songParam(songDoc(songs.stella),guideSong(songs.stella))),'从《GR@TITUDE》29 人版出发','music'):'')]);
   if(p){
    const a=steps.length,context=matched||joined,tip=sameCast?'同阵容分组':doc?'本曲组合':'本场组合';
    const option=(name,x,subtitle)=>btn(start(k,input,a+1,id,x?.id??'cast'),`<span><small>${esc(name)}</small><b>${esc(subtitle)}</b></span>${arrow()}`,'ng-chip jr-choice',`aria-pressed="${x?x===g:!!sameRecording}"`);
    const primary=(matched?option(tip,matched,groupName(matched)):joined?option('本曲录音',null, '一起唱这首歌的人'):'')+(regular&&regular!==matched?option(regular.kind==='组合'?(p.b==='sc'||p.b==='sm'?'常设组合':'所属组合'):regular.kind,regular,groupName(regular)):'');
    const other=groups.filter(x=>x!==matched&&x!==regular);
    const alternatives=other.map(x=>btn(start(k,input,a+1,id,x.id),esc(tag(x))+arrow(),'ng-chip',`aria-pressed="${x===g}"`)).join('');
    const choices=`<div class="ng-route-cast">${primary}${alternatives?rowBox('其他分组',alternatives):''}</div>`;
    const focus=pickedLive?.r||vocals.find(r=>!api.isFull(r,show))||vocals[0];
    const focusInfo=focus?rowBox('本场演唱 · '+vocals.length+' 首有个人署名',trackLink(show,focus),'jr-shows'):'';
    const split=primary&&(context||other.length)?'点选分组，看看队友分别是谁。':'';
    const cv=show?.cv?.[id]||p.cv,recorded=show&&(show.pre?.includes(id)||show.format==='recorded');
    steps.push(['人物',p.cn,p.bio,
     `<div class="ng-profile">${person(id)}<span><span lang="ja">${esc(p.jp)}</span> · ${esc((p.b==='va'?'直播偶像':cv?'CV '+cv:'暂无声优资料')+(recorded?' · 预录':''))}</span></div>`+
     `<button data-rel="only" data-v="${id}" class="ng-chip">${icon('network',16)}关系探索</button>`+focusInfo+(split?`<div class="jr-intent">${split}</div>`:'')+choices]);
    const toggle=context&&regular&&regular!==matched?`<div class="ng-route-cast">${primary}</div>`:'';
    if(sameRecording)steps.push(['队友','一起录制《'+doc.name+'》',p.cn+'和下面的成员共同署名。每个人还可以有自己的组合。',castList(ids)+more+relationLink(ids)+tune(doc,'比较演唱版本',rec)+(linkedWork(doc)?nodeChip(linkedWork(doc)):'')+toggle]);
    if(g){
     const note=matched===g&&pickedLive?rowBox('本场《'+focus[1]+'》 · '+creditCount(focus[2]),castList(focus[2].filter(one))+guests(focus[2])+trackLink(show,focus)):'';
     steps.push(['队友',tag(g),g.intro,note+rowBox((g===matched?tip:g.kind)+' · '+g.members.length+' 人',castList(g.members)+guests([],g.guests))+`<button class="ng-chip" data-unit="${g.id}">查看分组 ${arrow()}</button>`+relationLink(g.members)+g.songs.slice(0,2).map(t=>tune(t)).join('')+toggle+refs([['分组资料',g.url]])])
    }
    const linked=matched===g&&g?.series==='PJ: REFRAC7IONS'?'pj7':sameRecording?linkedWork(doc):'';
    const br=nodes.get(linked||Directory.guideID(g?.brand||p.b));
    steps.push(['企划',br.name,br.body,nodeChip(br.id)+(linked?nodeChip(Directory.guideID(p.b)):'')+(tracks.includes(p.b)?chip('history/all/'+p.b,'查看'+label(p.b)+'历程','clock'):Directory.fromMap(br.id))+refs(br.refs)]);
    steps.push(['舞台',p.cn+'的下一站',show&&!vocals.length?'这场演出暂未核实到个人曲目，下面推荐其他作品。':'点开场次可以直接跳到对应歌曲，查看当时的演唱阵容。',
     ()=>routeStages(doc,show,id,g,vocals,p,origin)])
   }
  }
  const index=Math.max(0,Math.min(steps.length-1,parseInt(at)||0)),[step,h,copy,links]=steps[index];
  const chooseFirst=needsChoice&&!index;
  const url=i=>start(k,input,i,who,group);
  return `<section class="ng-panel ng-journey">
   ${section(esc(title||'第一次认识偶像大师'),'第 '+(index+1)+' 步，共 '+steps.length+' 步',top)}
   <div class="ng-line">${steps.map(([t],j)=>chooseFirst&&j?'<button disabled><i>'+(j+1)+'</i>'+esc(t)+'</button>':btn(url(j),`<i>${j+1}</i>${esc(t)}`,'',`aria-pressed="${index===j}"`)).join('')}</div>
   <div class="ng-stage">${show&&!index&&show.art?`<div class="ng-stage-art">${api.cover(show,true)}</div>`:''}
   <div>${flag(step)}<h2>${esc(h)}</h2><p>${annotate(copy)}</p><div class="ng-row">${typeof links==='function'?links():links}</div></div></div>
   <div class="ng-pager">${btn(index?url(index-1):k==='intro'?'start':'start/'+k,icon('back',15)+(index?'上一步':'重选起点'),'ng-text')}
   ${chooseFirst?'<span class="ng-choice-note">选一位偶像，继续下一步</span>':index<steps.length-1?btn(url(index+1),'下一步 · '+steps[index+1][0]+arrow(),'primary'):btn('start','选择新路线 '+arrow(),'primary')}</div>
  </section>`
 }


 function resumeText(){
  if(!valid(resume)||resume.split('/')[0]==='start')return '';
  const [tab,k,v]=resume.split('/');
  let txt=labels[tab];
  if(tab==='map')txt+=' · '+label(k)+(v?.startsWith('u')&&units[+v.slice(1)]?' / '+units[+v.slice(1)].cn:'');
  if(tab==='history')txt+=' · '+(k==='branches'?'企划发展图':k==='all'?'历年':years.includes(k)?k+' 年':'历史总览')+(v&&v!=='any'&&tracks.includes(v)?' / '+historyNames[v]:'');
  return btn(resume,icon('clock',16)+'继续探索　'+esc(txt)+arrow(),'ng-continue')
 }
 function daily(){return light?'':NaviCalendar.render(api)}
 function dailyUpdate(){const box=$('#ng-daily');if(box)box.innerHTML=daily()}
 function action(d,el){
  const k=d.guide.split('/')[0],v=d.guide.split('/')[1];
  if(k==='!word')return displayWord(el,true);
  closeWord();
  
  if(k==='!previous')return go(via);
  if(k==='!info')return $('#ng-info').scrollIntoView({block:'start'});
  if(k==='!random'){
   const pool=Object.hasOwn(brands,v)?roster(v):idols;
   return profile(pool[Math.floor(Math.random()*pool.length)].i)
  }
  if(k==='!empty'){searchQ='';$('#ng-route-input').value='';updateResults();replace();return}
  if(k==='!allEvents')return go(historyLink(),false,true);
  if(k==='!returnEvents'){
   const box=$('#ch-list'),selected=box?.querySelector('[aria-pressed=true]');
   if(!selected)return;
   if(selected.offsetTop<box.scrollTop||selected.offsetTop+selected.offsetHeight>box.scrollTop+box.clientHeight)focusTrack();
   box.scrollIntoView({block:'start'});selected.focus({preventScroll:true});return
  }
  if(k==='!termsBack'){
   if(window.NaviHistory?.back('guide'))return;
   return go('terms/'+v)
  }
  if(k==='!idols'||k==='!groups'||k==='!favs'){
   window.NaviHistory?.push('guide');depart();reset();page=k.slice(1);if(projects.includes(v))brand=v;all();pageTop();return
  }
  if(k.startsWith('!'))return;
  // Confirm a change of lane before replacing the reader's active step.
  const from=lane(route),to=lane(d.guide);
  if(!d.confirmRoute&&page==='guide'&&from&&to&&from!==to){
   const proceed=btn(d.guide,'切换路线','primary','data-confirm-route="yes"');
   return show(`<div class="about-body"><h2>切换到「${lanes[to][0]}」？</h2><p>${esc(stepLabel(route))}的进度会保留。可以在「全部路线」中返回这一步。</p><div class="ng-row"><button class="secondary" data-act="close">留在这一步</button>${proceed}</div></div>`,'about')
  }
  go(d.guide)
 }
 return {render,action,init,go,exit,depart,sync,snapshot,restoreSnapshot,annotate,hints,dailyUpdate}
}
