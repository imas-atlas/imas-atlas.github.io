'use strict';
// Landing page, project atlas and newcomer tools. All catalog joins use the existing IDs.
function createGuide(data,api){
 const {events,terms}=data, nodes=new Map(data.nodes.map(n=>[n.id,n])),shows=window.LIVE_DB?.shows||[], light=!!window.ONBOARDING_LIGHT||!api?.music;
 const showMap=new Map(shows.map(s=>[s.id,s])), esc=safe, labels={map:'企划全景图',history:'发展时间线',start:'入坑路线',terms:'黑话辞典'};
 const tones={as:'#e95379',cg:'#4175dc',ml:'#e39b05',sm:'#0b9e83',sc:'#208ce6',gk:'#f0783f',ds:'#8159d8',va:'#c05291',all:'#6175bc'};
 const projects=Directory.primary, offices={as:'765',ml:'765',cg:'346',sm:'315',sc:'283',gk:'school',va:'876',ds:'876'};
 const picks={as:[10002,10005,10011],cg:[20084,20083,20146],ml:[30004,30034,30001],sm:[40034,40026,40015],sc:[50011,50007,50017],gk:[60001,60002,60003]};
 const songs={as:'自分REST@RT',cg:'お願い！シンデレラ',ml:'Brand New Theater!',sm:'DRIVE A LIVE',sc:'Spread the Wings!!',gk:'初',stella:'KAWAII ウォーズ',voy:'VOY@GER'};
 const stageIDs={moiw:'idolmaster_idolworld2023_day1~0',pj7:'shinycolors_refrac7ions_sb~0',va:'idolmaster_876pro_fes_day3~0',ds:'idolmaster_876pro_fes_day3~1'};
 const unique=a=>[...new Set(a)],one=(id)=>people.get(+id), label=id=>nodes.get(id)?.name||brands[id]?.[0]||'全系列';
 const btn=(route,html,cls='',attrs='')=>`<button data-guide="${esc(route)}" class="${cls}" ${attrs}>${html}</button>`;
 const arrow=()=>icon('next',15), flag=(txt)=>`<span class="ng-label">${esc(txt)}</span>`;
 const source=([txt,url])=>`<a class="ng-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(txt)} ${icon('out',12)}</a>`;
 const refs=a=>`<div class="ng-refs">${a.map(source).join('')}</div>`;
 const person=(id,name=true)=>`<button class="ng-person" data-id="${id}" aria-label="查看${esc(one(id).cn)}">${picture(one(id),'small',undefined,1,false)}${name?esc(one(id).cn):''}</button>`;
 const faces=(ids,limit=6)=>`<span class="ng-faces">${ids.filter(one).slice(0,limit).map(i=>picture(one(i),'small',undefined,1,false)).join('')}</span>`;
 const songDoc=s=>light?null:api.music.get(api.songKey(s||''));
 function tune(s,name){const d=songDoc(s);return d?api.songButton(d.key,icon('music',16)+esc(name||d.name)+arrow(),'ng-chip'):''}
 function gig(id,name,song){
  const s=showMap.get(id);if(light||!s)return '';
  const j=song?s.tracks.findIndex(r=>r.key===api.songKey(song)):-1;
  return api.trigger(s,icon('live',16)+esc(name|| (j>=0?'跳到第 '+s.tracks[j][0]+' 首':'查看当日歌单'))+arrow(),j>=0?j:'','ng-chip')
 }
 const chip=(path,t,ic)=>btn(path,(ic?icon(ic,16):'')+esc(t)+arrow(),'ng-chip');
 const section=(title,info,extra='')=>`<div class="ng-head"><div><h2>${title}</h2>${info?`<p>${info}</p>`:''}</div>${extra}</div>`;
 const kindDot=b=>`<i class="ng-dot" style="--dot:${tones[b]||'#607eb8'}"></i>`;
 const logo=b=>b==='as'?'<span class="ng-as"><svg xmlns="http://www.w3.org/2000/svg" width="216" height="168" viewBox="0 0 36 28" fill="#f34e6c"><path d="M31.54,14.47c1.39,.32,2.97,.1,3.63-.29,.31-.18,.42-.39,.33-.61-.14-.33-.85-.49-2.45-.56-3.93-.17-5.9-2.29-6.73-3.2,0,0-.27-.29-.27-.29l-.18-.2c-.77-.84-1.12-1.22-2.01-1.17-1.14,.06-1.77,1.75-2.32,3.24,0,0-.06,.16-.11,.3-.21-.32-1.69-2.67-1.69-2.67-.02-.04-.04-.11-.04-.19,0-.19,.13-.46,.67-.61,1.46-.39,2.48-1.1,2.58-1.81,.01-.06,.02-.11,.02-.17,.01-.76-.98-1.53-2.46-1.89-.99-.24-1.69-.28-2.26-.15t0,0c.24-.15,.62-.25,.87-.21,.58,.09,.81,.03,.89-.04,.07-.05,.07-.12,0-.21-.05-.06-.17-.11-.34-.15-.37-.07-.94-.03-1.2,.07-.28,.11-.48,.3-.57,.55h-.07c-.1-.27-.27-.44-.54-.55-.25-.1-.82-.14-1.19-.07-.18,.03-.29,.08-.34,.15-.03,.04-.04,.08-.04,.1,0,.04,.03,.08,.05,.09,.12,.1,.43,.11,.89,.05,.26-.04,.65,.1,.89,.26-.74-.15-1.9,.05-2.63,.34-.93,.37-1.65,1.05-1.88,1.55-.09,.21-.18,.37-.55,.45-.28-.14-.6-.16-.87-.05-.28,.12-.42,.35-.33,.55,.07,.15,.15,.28,.45,.43,.3,.15,.95,.21,1.39,.18,0,.03,.01,.06,.01,.06,.07,.14,.25,.25,.51,.38,.33,.17,.78,.21,1.23,.12,.03,.02,.22,.14,.22,.14,.4,.2,.96,.22,1.47,.07,.11,.12,.14,.24,.14,.34,0,.08-.03,.15-.04,.19,0,0-1.55,2.33-2.02,3.04-.09-.22-.18-.44-.24-.67,0,0-.16-.46-.16-.46-.5-1.49-.94-2.79-2.08-2.79-.91,0-1.29,.39-2.2,1.34l-.03,.03s-.28,.29-.28,.29c-.87,.91-2.89,3.02-6.83,3.2-1.6,.07-2.32,.23-2.47,.56-.1,.22,0,.43,.31,.61,.65,.39,2.22,.61,3.62,.29,.22-.04,.28-.02,.29-.01,0,0,.01,0,0,.03-.03,.07-.37,.27-1.25,.42-.71,.12-1.17,.34-1.3,.62-.1,.21,0,.44,.26,.62,.21,.15,.65,.25,1.17,.26,.45,0,1.61-.03,2.69-.68,0,0-.01,0-.02,0,.05-.02,.13-.06,.35-.18,.09-.04,.16-.05,.19-.03,.05,.03-.01,.21-.61,.6-.69,.46-.93,.84-.7,1.12,.2,.24,.9,.39,2.19,0,2.76-1.02,3.54-2.51,4.11-3.6,.34-.65,.58-1.11,1.12-1.17,.47-.05,.81,.47,.96,.93-1.65,2.38-2.34,3.18-2.8,3.71-.23,.26-.41,.47-.62,.78,0,.02-.36,.45-.98,.73-.03,.02-.05,.04-.05,.06,0,0,0,.01,0,.02,.01,.03,.06,.05,.11,.05h.26c.4,.02,.86,.04,1.32,.12,1.73,.31,2.54,.79,2.57,.81,.05,.03,.11,.07,.11,.11v.02s-.08,.07-.19,.09l-.23,.04c-.2,.03-.5,0-.67-.07,0,0-.02,0-.03,0l-.93-.24s-.45-.09-.45-.09c0,0-.08-.01-.08-.01-1.53-.21-2.42,.07-2.6,.43,0,0,0,.02,0,.02-.03,.05-.05,.11-.05,.16,0,.08,.03,.18,.11,.26,.25,.3,.93,.54,1.87,.67,0,0,.03,0,.03,0h.05s.48,.04,.48,.04c.02,0,1.11,0,1.11,0,.22-.02,.51,.03,.66,.11l.55,.29c.1,.05,.27,.19,.22,.32-.04,.12-.26,.21-.63,.27-.06,0-1.64,.21-3.24-.06-.43-.07-.87-.15-1.27-.25,0,0-.38-.11-.38-.11l-.35-.11c-1.22-.43-1.95-1-1.94-1.53v-.1s.02-.02,.02-.02c0,0,0,0,0-.01,0-.03-.03-.05-.07-.07-.05-.01-.11,0-.14,.02-.49,.33-.79,.69-.91,1.09-.03,.12-.05,.25-.06,.37-.02,1.41,2.13,2.72,5.01,3.04,1.83,.2,3.62,0,4.93-.59,.9-.4,1.47-.93,1.65-1.53,.03-.11,.05-.22,.05-.33,0-.54-.34-1.09-1.06-1.73,0,0-.26-.21-.26-.21-.26-.2-.46-.35-.45-.66,0-.13,.04-.28,.12-.48,0,0,.93-2.16,1.19-2.78,.58,.57,1.63,.9,2.29,.94,.25,0,.56-.07,.77-.12,.04-.01,.08-.03,.08-.06,0-.03-.01-.05-.05-.07l-.08-.03s-.03,0-.05,0h-.17c-.26,0-.58,0-.7-.11-.06-.05-.07-.11-.03-.18,.06-.11,.29-.12,.68-.12,.32,0,.48,0,.6-.06,.03-.01,.06-.02,.06-.05,0-.02,0-.03-.03-.05l-.09-.05c-.06-.02-.15-.02-.38-.01h-.14s-.15-.01-.15-.01c-.29,0-.55-.01-.61-.17,0-.02-.01-.04-.01-.06,0-.05,.03-.08,.05-.09,.11-.09,.33-.08,.53-.08h.13c.42-.02,.5-.04,.58-.12,0-.01,.02-.03,.02-.04v-.02s0-.05-.03-.06c-.03-.02-.06-.03-.1-.02h-.09s-.18,.01-.18,.01c0,0-.05,0-.05,0-.22,0-.5,.02-.66-.07-.09-.05-.13-.1-.13-.15v-.02s.04-.1,.22-.16c0,0,.24-.04,.24-.04,.18-.02,.27-.04,.3-.09,0,0,0-.02,0-.03,0-.02,0-.04-.03-.06-.03-.03-.11-.06-.41-.08-.01,0-.03,0-.04,0h-.02c-.58-.01-1.07-.17-1.58-.45,1.06-2.59,1.13-2.99,1.14-3.02,.15-.24,.29-.32,.57-.32h.03c.28,0,.42,.08,.57,.32,0,.1,.06,.44,1,2.96-.29,.2-.7,.34-1.05,.43-.04,0-.06,.03-.07,.05,0,0,0,.01,0,.02,0,.02,0,.03,.02,.04,.03,.03,.05,.06,.05,.1v.06c-.07,.12-.25,.15-.45,.17-.01,0-.16,.03-.16,.03-.01,0-.03,0-.04,.01h-.03s-.06,.05-.06,.07h0s0,.05,.02,.06h.01c.12,.08,.32,.07,.55,.07h.06s.16,0,.16,0c.18-.01,.32-.02,.39,.09,.01,.02,.02,.04,.02,.07,0,.06-.03,.12-.06,.14-.15,.15-.45,.16-.72,.17h-.13s-.29,.01-.29,.01c-.05,0-.09,.02-.1,.05-.02,.03,0,.06,.05,.08,.05,.03,.13,.04,.39,.05h.16s.11,.01,.11,.01c.18,0,.36-.01,.47,.02,.11,.04,.18,.09,.2,.16,.01,.06-.02,.11-.09,.15-.18,.1-.4,.09-.72,.09-.3,0-.39,0-.44,.02-.04,0-.08,.03-.09,.06,0,.03,0,.06,.04,.08,.06,.03,.17,.05,.54,.05,.14,0,.23,0,.28,.01,.08,.02,.15,.06,.2,.12,.03,.04,.1,.05,.16,.03,.53-.18,1.06-.42,1.35-.68,.12,.3,1.1,2.78,1.1,2.78,.08,.19,.11,.35,.11,.48,0,.22-.11,.35-.27,.49-.02,.01-.02,.03-.03,.05,0,.02,0,.04,.03,.05,.04,.03,.1,.03,.16,.01,.6-.23,1.3-.41,2.08-.53,1.72-.26,3.21,0,3.27,.02,.11,0,.17,.03,.18,.06,0,0,0,0,0,.01,0,.03-.03,.05-.08,.08,0,0-.4,.1-.4,.1-.02,0-.38,.13-.8,.09-.59-.05-1.04-.04-1.68,.05-.88,.12-1.53,.35-1.82,.64-.15,.15-.19,.3-.14,.45,.17,.46,1.42,.69,2.78,.53,.58-.07,1.39-.29,1.74-.57,.03-.03,.03-.06,.01-.09-.03-.03-.08-.04-.13-.04l-1.83,.19c-.21,.03-.41-.02-.45-.11l-.11-.29s0-.06,.03-.1c.06-.05,.17-.1,.3-.12,.02,0,1.95-.24,3.59-.31,.59-.03,.9,0,1.18,.19,.24,.17,.06,.46-.01,.58,0,0-.02,.04-.02,.04-.02,.06-.65,1.3-4.08,1.67-3.12,.34-4.69-.27-5.07-.89-.02-.03-.08-.05-.13-.05-.05,0-.1,.03-.1,.07l-.04,.3c0,.11,.01,.22,.04,.33,.16,.61,.71,1.14,1.6,1.53,1.29,.57,3.08,.79,4.91,.58,2.93-.33,5.08-1.64,5.1-3.04,0-.12-.02-.25-.04-.37-.27-1.02-1.72-1.8-3.97-2.13-1.05-.15-1.64-.91-1.66-.94-.21-.3-.38-.51-.59-.77-.46-.56-1.16-1.41-2.91-4.08,.13-.23,.41-.61,.82-.58,.54,.04,.75,.52,1.04,1.19,.5,1.15,1.18,2.72,4.05,3.58,1.29,.39,1.98,.24,2.19,0,.24-.28,0-.67-.66-1.12-.58-.39-.64-.57-.59-.6,.02-.02,.09-.01,.18,.03l.33,.18c1.06,.64,2.21,.69,2.66,.68,.52-.01,.96-.11,1.17-.26,.26-.18,.36-.41,.27-.62-.12-.28-.58-.5-1.28-.62-.87-.15-1.21-.35-1.23-.42,0-.02,0-.02,0-.03,.01,0,.07-.03,.29,.01m-13.58-7.73l.07,.07s-.03-.02-.03-.02c0,0,.02,.03,.05,.05-.01,.02-.01,.02-.02,.04-.03,.01-.06,.02-.09,0-.05-.02-.09-.06-.11-.09-.03-.03-.1-.05-.15-.04-.12,.03-.24,.05-.36,.06-.06,0-.11,.04-.11,.08,0,0,0,.02,0,.03,0,.01-.01,.02-.02,.04-.03,0-.03,0-.06,.02-.03,0-.07-.02-.07-.04,0,0,0-.03,0-.03,0,0,0-.02,0-.02,0-.03-.05-.07-.1-.08l-.3-.05s-.1,0-.13,.01c-.06,.03-.11,.06-.17,.08-.04,0-.07,0-.09-.02,0,0,0-.02,0-.03,.03-.02,.06-.04,.06-.04,.02-.01,.03-.04,.03-.06h0s-.02-.05-.04-.06c0,0-.13-.07-.15-.09,0-.01-.01-.03-.02-.05,.02-.02,.03-.03,.04-.05,.04-.01,.09-.01,.12,.01,.01,0,.32,.22,.78,.24,.33,.01,.67-.07,1.01-.25,.04-.02,.1-.02,.13,0,0,.02,.01,.03,.02,.04-.02,.02-.03,.03-.04,.05-.04,.02-.23,.1-.23,.1-.03,.01-.05,.03-.06,.05,0,0,0,0,0,.02,0,.01,0,.02,.02,.04m4.38,.04s0,.02,0,.03c-.02,.02-.05,.03-.08,.02-.05-.01-.11-.04-.17-.08-.03-.02-.09-.02-.14-.02l-.27,.05c-.05,.01-.1,.04-.1,.07v.06s-.03,.04-.07,.04c-.02,0-.03,0-.05-.02-.01-.02-.02-.03-.03-.04h0s-.05-.1-.11-.1c-.11,0-.23-.02-.34-.05-.06-.01-.12,0-.15,.04-.02,.03-.05,.06-.1,.08-.03,.01-.07,0-.09,0,0-.02,0-.02-.01-.03,.02-.02,.05-.05,.05-.05,0,0-.03,.02-.03,.02l.06-.04s.02-.02,.02-.04c0,0,0,0,0-.02,0-.02-.03-.04-.05-.05,0,0-.23-.1-.25-.11-.01-.02-.02-.02-.03-.04,0-.02,.02-.03,.03-.05,.03-.02,.08-.02,.12,0,.32,.17,.64,.25,.96,.23h0c.45-.02,.74-.22,.75-.23,.03-.02,.09-.03,.13,0,.02,.02,.02,.02,.03,.03-.01,.02-.02,.03-.03,.05-.03,.02-.13,.07-.13,.07-.03,.02-.03,.04-.03,.07,0,.03,0,.04,.11,.1m-2.46,.73c.09-.03,.15-.06,.19-.09,.03-.01,.06-.03,.06-.06,0,0,0-.04,.01-.07,.02,0,.03-.01,.05-.02,.02,0,.04,0,.06,0,.02,.01,.03,.03,.05,.04,0,0,0,.02,0,.03,0,.09-.13,.2-.35,.27-.36,.12-.92,.12-1.38-.25,0-.02-.01-.03-.02-.05,.02-.01,.02-.02,.03-.03,.03,0,.03,0,.05,0,.04,.01,.07,.02,.08,.03,.4,.31,.86,.31,1.16,.21m-1.11,9.27s-.02,.05-.06,.07c-.03,0-.06,0-.1,0,.1,0,.15-.02,.16-.07m-.04-5.57s0,0,0,0h0s0,0,0,0Z"></path><path d="M6.8,11.05c-.41-.56-1.04-1.22-1.57-1.63-.61-.46-1.25-.66-1.84-.75-.43-.06-.96-.06-1.31,.05-.26,.07-.55,.17-.71,.42-.22,.36,.03,.65,.53,.87,.04,.02,.04,.04-.02,.04-.62,.08-1.4,.39-1.57,.73-.14,.29-.07,.57,.15,.78,.2,.2,.52,.33,.94,.4,.59,.09,1.43,.08,2.39-.16,.06-.01,.11-.03,.16-.04,.35-.1,2.47-.67,2.84-.71Z"></path><path d="M29.2,11.05c.41-.56,1.04-1.22,1.57-1.63,.61-.46,1.24-.66,1.84-.75,.43-.06,.96-.06,1.31,.05,.26,.07,.55,.17,.71,.42,.23,.36-.03,.65-.53,.87-.04,.02-.04,.04,.02,.04,.62,.08,1.4,.39,1.57,.73,.14,.29,.06,.57-.15,.78-.2,.2-.52,.33-.94,.4-.59,.09-1.44,.08-2.39-.16-.06-.01-.11-.03-.16-.04-.35-.1-2.47-.67-2.84-.71Z"></path></svg><b>765PRO<small>ALLSTARS</small></b></span>':`<img alt="" src="${src('map-'+b)}">`;
 Object.assign(glyphs,{
  compass:'<circle cx="12" cy="12" r="9.6"/><path d="M16.8 7.2 14 14l-6.8 2.8L10 10z"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  map:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
  route:'<path d="M6 18h10.8a3.3 3.3 0 1 0 0-6.6H7a3 3 0 1 1 0-6h12M16 2l3 3.4-3 3.2"/><circle cx="4.6" cy="18" r="2.5"/>',
  tv:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
  game:'<path d="M6 6h12c3 0 5 11 4 12s-2 2-6-2H8c-4 4-5 3-6 2S3 6 6 6ZM6 11h4M8 9v4m7-1h.2m2.4-2h.2"/>'
 });
 const localKey='imasNavi.continue.1';
 let route='map',via='',resume='',searchQ='',glossQ='',eventQ='';
 try{resume=localStorage.getItem(localKey)||''}catch{}
 const valid=r=>Object.hasOwn(labels,(r||'').split('/')[0])&&r.length<900;
 if(!valid(resume))resume='';
 const decode=s=>{try{return decodeURIComponent(s||'')}catch{return ''}};
 const canonical=()=>typeof location==='undefined'?'':location.hash;
 function push(path){
  try{if(location.hash!==path)history.pushState(null,'',location.pathname+location.search+path)}catch{}
 }
 function readHash(){
  const h=canonical().slice(1);
  if(h&&h!=='guide'&&!h.startsWith('guide/')&&!/^(idols|groups|favs|people)(\/|$)/.test(h))return;
  if(modal.open)hide();reset();via='';glossQ='';searchQ='';eventQ='';
  if(h&&!h.startsWith('guide')){
   const [tab,b,n]=h.split('/');page=tab;if(tab==='people')Directory.fromPath(h.split('/'));else if(Object.hasOwn(brands,b))brand=b;
   if(page==='idols'&&units[+n]?.brand===brand)unit=+n;
  }else{page='guide';const r=h.slice(6),parts=r.split('/');
   if(parts[0]==='history'&&parts[3])parts[3]=decode(parts[3]);
   if(parts[0]==='terms'&&parts[1])parts[1]=decode(parts[1]);
   route=valid(r)?parts.join('/'):'map'}
 }
 function init(){
  readHash();
  if(typeof window.addEventListener!=='function')return;
  window.addEventListener('hashchange',()=>{
   if(/^#(songs|live|relations)(\/|$)/.test(canonical()))return;
   const dest=location.hash.split('/view/')[1];readHash();all();locate(route==='map'||page!=='guide');if(dest&&!modal.open){if(people.has(+dest))profile(+dest);else if(Directory.lookup(dest))Directory.open(dest)}
  });
  wordEvents();
  document.addEventListener('input',e=>{
   const el=e.target;
   if(el.id==='ng-history-input'){eventQ=el.value;matchEvent()}
   if(el.id==='ng-term-input'){glossQ=el.value;$('#ng-term-results').innerHTML=termsList(route.split('/')[1])}
   if(el.id==='ng-route-input'){searchQ=el.value;$('#ng-route-results').innerHTML=routeOptions(route.split('/')[1])}
  });
  document.addEventListener('change',e=>{
   const el=e.target;if(el.dataset.ngSelect!==undefined){
    const bits=el.value.split('/');
    if(bits[2]==='people'&&bits.length===5){const id=bits.pop();go(bits.join('/'));profile(+id)}else go(el.value)
   }
  })
 }
 function locate(top){
  if(top)return pageTop();
  const nav=$('.ng-tabs');if(nav)nav.scrollIntoView({block:'start'})
 }
 function go(r,top=false){
  if(modal.open)hide();
  if(!valid(r))r='map';
  if(r.split('/')[1]!==route.split('/')[1]||!r.startsWith('start/'))searchQ='';
  if(!r.startsWith('terms/'))glossQ='';
  if(!r.startsWith('history/'))eventQ='';
  via='';route=r;page='guide';reset();
  push(r==='map'?'#guide':'#guide/'+r);
  all();locate(top)
 }
 function depart(target){
  via=route;
  if(!modal.open||target)push(target?'#'+target+'/'+brand:'#explore');
 }
 function exit(){
  via='';push('#browse')
 }
 function sync(){
  if(page==='guide'&&!kw&&/^#(live|songs|relations)(?:$|\/)/.test(canonical())){
   try{history.replaceState(null,'',location.pathname+location.search+'#guide/'+route)}catch{}
  }
  const n=$('#ng-return');
  n.hidden=!via||page==='guide'||!!kw;
  n.innerHTML=n.hidden?'':btn(via,icon('back',16)+'返回'+labels[via.split('/')[0]],'ng-text');
  if(page==='people'&&!kw&&!modal.open){try{history.replaceState(null,'',location.pathname+location.search+Directory.path())}catch{}}
  if(['idols','groups','favs'].includes(page)&&!kw&&!modal.open){
   const h='#'+page+(page==='favs'?'':'/'+brand+(page==='idols'&&unit>=0?'/'+unit:''));
   try{history.replaceState(null,'',location.pathname+location.search+h)}catch{}
  }
 }
 function heroArt(){
  const cast=[[40034],[30004],[10002],[50011,'mano2'],[20083,'cgh-rin'],[60001]];
  return `<div class="ng-hero">${artSky()}<div class="ng-cast">${cast.map(([i,k],j)=>`<button data-id="${i}" class="ng-actor a${j}" aria-label="查看${one(i).cn}" title="${one(i).cn}">${picture(one(i),'lead',k)}</button>`).join('')}</div>
   <div class="ng-slogan"><div>${icon('star',17)} PRODUCER'S GUIDE</div><h1>走进偶像大师</h1><p>从一首歌、一个人，认识整个 iM@S。</p>
   <div class="ng-cta">${btn('start',icon('route',18)+'选择入坑路线','primary')}${btn('!random',icon('shuffle',17)+'随机认人','ng-white')}</div></div></div>`
 }
 function render(){
  const [tab,...args]=route.split('/');
  const root=route==='map';
  if(!root&&args.length&&tab!=='terms'){
   resume=route;try{localStorage.setItem(localKey,resume)}catch{}
  }
  const nav=Object.entries(labels).map(([k,v],j)=>btn(k,icon(['map','clock','route','book'][j],19)+v,'',`aria-pressed="${tab===k}"`)).join('');
  const body=tab==='map'?atlas(...args):tab==='history'?timeline(...args):tab==='terms'?dictionary(...args):guideRoute(...args);
  $('#list').innerHTML=(root?heroArt():'')+`<div class="ng-tabs" role="group" aria-label="新手导航">${nav}</div><div class="ng-content">${body}</div>`+(root?`<div id="ng-daily">${daily()}</div>`:'');
  if(tab==='map')wireMap();
  if(tab==='history'){focusTrack();if(eventQ)matchEvent()}
  if(tab==='terms'&&args[1])document.querySelector('#ng-term-focus')?.scrollIntoView({block:'nearest'})
 }


 // The atlas changes depth explicitly. Re-use a six-slot layout so even large casts fit a phone.
 const branchPath=(b,g)=>'map/'+b+(g?'/u'+g.id:'');
 const displayNames={'765':'765PRO','876':'876PRO','961':'961PRO','346':'346PRO','315':'315PRO','283':'283PRO',va:'vα-liv',ds:'Dearly Stars',moiw:'MOIW',stella:'星耀季节',jupiter:'Jupiter',voy:'VOY@GER',u149:'U149',pj7:'PJ7'};
 const shortName=b=>displayNames[b]||label(b);
 function nodeChip(k){return btn('map/'+k,kindDot(k)+esc(shortName(k))+arrow(),'ng-chip')}
 function sideInfo(n,g){
  if(g){
   return `${flag(g.kind)}<h2>${esc(tag(g))}</h2><p>${annotate(g.intro)}</p><div class="ng-row">${g.members.map(i=>person(i)).join('')}</div>
   ${g.guests?.length?`<p>另有 ${esc(g.guests.join('、'))}</p>`:''}
   <div class="ng-row"><button data-unit="${g.id}" class="ng-chip">${icon('people',16)}看组合详情 ${arrow()}</button>
   ${g.members.length>=2&&g.members.length<=6?`<button data-rel="select" data-v="${g.members}" class="ng-chip">${icon('network',16)}查共同关系 ${arrow()}</button>`:''}
   ${g.songs.slice(0,3).map(t=>tune(t)).join('')}</div>${refs([['组合出处',g.url]])}`
  }
  const id=n.id,isMain=id==='main',b=projects.includes(id);
  const other={stella:[70009,30017,50005,50006],jupiter:[40008,40009,40043],ds:[70001,70002,40004],va:[70003,70004,70005],876:[70001,70002,40004,70003,70004,70005],961:[70006,70007,70008],goku:roster('gk').filter(p=>p.i>=60015).map(p=>p.i),pj7:[50020,50006,50014,50024,50027],100:[60011],school:[60001,60010],283:[50006,50020],315:[40004],765:[10002,30004],voy:[10006],u149:[20104,20075,20005]};
  const portrait=picks[id]||other[id];
  return `<div class="ng-tagline">${flag(n.kind)}<small>${esc(n.jp)}</small></div><h2>${esc(n.name)}</h2>
    <p class="ng-lead">${annotate(n.lead)}</p>
    ${isMain?`<div class="ng-stats">${[[idols.length,'位偶像'],[units.length,'个分组'],[(light?(window.GUIDE_TOTALS?.songs||2569):api.docs.length).toLocaleString('en-US'),'首歌'],[light?(window.GUIDE_TOTALS?.shows||494):shows.length,'场 Live']].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>`:''}
    <p>${annotate(n.body)}</p>
    ${Directory.fromMap(id)}
    ${['ds','va','961','stella'].includes(id)?'<button class="ng-chip" data-atlas-brand="'+({961:'rival',stella:'st'}[id]||id)+'">查看偶像图鉴 '+arrow()+'</button>':''}
    ${isMain?`<div class="ng-ask">${[['765','为什么本家和百万都叫 765？'],['346','灰姑娘和 346 是一回事吗？'],['ds','秋月凉怎么会出现在两个企划里？']].map(([b,q])=>btn('map/'+b,q+arrow())).join('')}</div>`:''}
    <details class="ng-answer" ${!isMain&&!b?'open':''}><summary>${esc(n.q)}${icon('down',17)}</summary><p>${annotate(n.a)}</p></details>
    ${portrait?`<div class="ng-row">${portrait.filter(one).map(i=>person(i)).join('')}</div>`:''}
    <div class="ng-row">
    ${b?chip('!idols/'+id,'认识 '+roster(id).length+' 位偶像','people'):''}
    ${b?chip('!groups/'+id,'全部分组','cards'):''}
    ${b||id==='ds'||id==='va'?chip('history/all/'+id,'发展历程','clock'):''}
    ${songs[id]?tune(songs[id]):''}${id==='pj7'?tune('カウントダウンラブ')+gig(stageIDs[id],'DAY1 · 四人','カウントダウンラブ')+gig('shinycolors_refrac7ions_sb~1','DAY2 · 五人','カウントダウンラブ'):stageIDs[id]?gig(stageIDs[id]):''}
    ${id==='stella'?'<button class="ng-chip" data-rel="select" data-v="30017,50005,50006">琴叶 × 大崎姐妹</button>':''}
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
    return '<button class="ng-node ng-related pd-map-org" data-person="'+o.id+'" style="--pc:'+mark(o.b)+'"><b>'+esc(o.code)+'</b><small>'+esc(o.job)+'</small></button>'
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
  return `<div class="ng-atlas">
   <section class="ng-panel ng-field">${root||agencies?`<div class="pd-map-switch">${btn('map',icon('map',15)+'按企划','','aria-pressed="'+root+'"')}${btn('map/offices',icon('people',15)+'按机构','','aria-pressed="'+agencies+'"')}<button data-page="relations">${icon('network',15)}按关系</button></div>`:''}<div class="ng-crumb">${agencies?'<h2>事务所与学校</h2>':root?'<h2>企划全景图</h2>':`${home}${arrow()}${sub}${g?arrow()+`<span>${esc(g.cn)}</span>`:''}`}
    <div class="ng-zoom">${btn('!minus','−','','aria-label="缩小地图"')}${btn('!reset','复位')}${btn('!plus','＋','','aria-label="放大地图"')}</div></div>
    <div class="ng-plane" aria-label="交互企划图"><div class="ng-world">
     <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke-width="2" opacity=".65">${wires.join('')}</g></svg>
     ${parts.join('')}
     ${btn(root?'start':g||chars?'map/'+id:'map',`<span class="ng-insignia">${core}</span><strong>${esc(central)}</strong><small>${root?'入坑指南 ›':g||chars?'返回企划':'返回总览'}</small>`,'ng-center'+(g?' ng-unit':'') )}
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


 const years=unique(events.map(e=>e.date.slice(0,4))).sort(),tracks=['all',...projects,'ds','va'];
 const types=['游戏','动画','Live','音乐','企划','合作','周年'];
 function timeline(y='all',b='any',t='any'){
  if(!years.includes(y))y='all';if(!tracks.includes(b))b='any';if(!types.includes(t))t='any';
  const link=(year,branch,k)=>'history/'+year+'/'+branch+'/'+k;
  const matches=events.filter(e=>t==='any'||e.type===t),basis=matches.filter(e=>b==='any'||e.brands.includes(b));
  const picked=basis.filter(e=>y==='all'||e.date.startsWith(y));
  const key=b=>b==='any'?'全部企划':b==='all'?'全系列':shortName(b);
  const item=e=>`<article class="ng-event" style="--ac:${tones[e.brands[0]]}">
   <time>${e.date.replaceAll('-','.')}</time><div>
   <div class="ng-row">${flag(e.type)}${e.brands.map(k=>btn(k==='all'?'map':'map/'+k,kindDot(k)+esc(key(k)),'ng-text')).join('')}</div>
   <h3>${esc(e.title)}</h3><p>${annotate(e.body)}</p>
   <div class="ng-row">${e.song?tune(e.song):''}${e.show?gig(e.show,'',e.song):''}${source([e.source,e.url])}</div></div></article>`;
  const prev=years[years.indexOf(y)-1],next=years[years.indexOf(y)+1];
  const scales=tracks.map(k=>{
   const row=matches.filter(e=>e.brands.includes(k));
   return `<div style="--dot:${tones[k]}" class="ng-rail ${b!==k&&b!=='any'?'ng-dim':''}">${btn(link('all',b===k?'any':k,t),kindDot(k)+esc(key(k)),'ng-tag',`aria-pressed="${b===k}"`)}
   ${years.map(v=>{
    const hits=row.filter(e=>e.date.startsWith(v)),tip=key(k)+' '+v+' 年 '+hits.length+' 条';
    return hits.length?btn(link(v,k,t),`<span>${hits.length}</span>`,'ng-stop',`title="${esc(tip)}" aria-label="${esc(tip)}" aria-pressed="${y===v&&b===k}"`):'<i></i>'
   }).join('')}</div>`
  }).join('');
  return `<section class="ng-panel ng-timeline">
   ${section('发展时间线',years[0]+' — '+years.at(-1)+'　选择年份或彩色数字，查看当年发生的事。',btn('history','重置筛选','ng-text'))}
   <div class="ng-filters">${['any',...types].map(k=>btn(link(y,b,k),k==='any'?'全部类型':k,'',`aria-pressed="${t===k}"`)).join('')}</div>
   <div class="jr-eras" aria-label="快速定位年份"><span>滑动年份，或跳到</span>
    <div>${years.filter((v,i)=>!(i%5)).map(v=>btn('!era/'+v,v,'','aria-label="滚动到 '+v+' 年"')).join('')}</div>
    ${btn('!events','看结果 '+picked.length+ ' '+icon('down',15),'ng-text')}</div>
   <div class="ng-scroller" tabindex="0" aria-label="按企划与年份浏览事件"><div class="ng-matrix" style="--years:${years.length}">
   <div class="ng-rail ng-axis">${btn(link('all','any',t),'全部企划','ng-tag',`aria-pressed="${b==='any'}"`)}${years.map(v=>btn(link(v,b,t),v,'',`aria-pressed="${y===v}"`)).join('')}</div>${scales}</div></div>
   <div class="ng-footnote">数字为本站选录的事件数，联合事件在下方只列一次。日期以日本当地资料为准，深夜动画沿用各官网标注的放送日，24 点后对应次日凌晨。</div></section>
   <section class="ng-panel ng-history">${section((y==='all'?'历年':y+' 年')+' · '+esc(key(b)),picked.length+' 条'+(t==='any'?'记录':t+'记录'),`<div class="ng-steps">${prev?btn(link(prev,b,t),icon('back',16),'','aria-label="上一年"'):''}<select data-ng-select aria-label="选择年份">${['all',...years].map(v=>`<option value="${link(v,b,t)}" ${y===v?'selected':''}>${v==='all'?'全部年份':v+' 年'}</option>`).join('')}</select>${y!=='all'&&next?btn(link(next,b,t),arrow(),'','aria-label="下一年"'):''}</div>`)}
   ${picked.length?`<label class="ng-search">${icon('search',18)}<input id="ng-history-input" type="search" aria-label="搜索已筛选的历史事件" placeholder="在下方事件中找人物、歌曲或作品" value="${esc(eventQ)}"></label><div class="ng-count" id="ng-history-count"></div>`:''}
   ${picked.length?picked.map(item).join(''):`<div class="ng-blank">这组条件下暂未收录事件。${chip('history','查看全部事件')}</div>`}</section>`
 }
 function matchEvent(){
  let count=0;
  const q=norm(eventQ);
  document.querySelectorAll('.ng-event').forEach(el=>{
   el.hidden=q&&!norm(el.textContent).includes(q);
   if(!el.hidden)count++
  });
  const msg=$('#ng-history-count');
  if(msg)msg.textContent=!q?'':count?'找到 '+count+' 条记录':'当前筛选中没有匹配记录，可以清空关键词或重置筛选。'
 }
 function focusTrack(){
  const pane=$('.ng-scroller'),item=$('.ng-axis button[aria-pressed=true]:not(.ng-tag)');
  if(!pane||!pane.querySelectorAll)return;
  const buttons=[...pane.querySelectorAll('.ng-axis button:not(.ng-tag)')],tag=pane.querySelector('.ng-tag');
  const nav=[...document.querySelectorAll('.jr-eras [data-guide^="!era/"]')];
  const offset=()=>tag?.offsetWidth||0;
  const shift=el=>{if(el)pane.scrollLeft=el.offsetLeft-offset()};
  const mark=()=>{
   const first=buttons.find(el=>el.offsetLeft>=pane.scrollLeft+offset()-1)||buttons.at(-1);
   const nearest=pane.scrollLeft+pane.clientWidth>=pane.scrollWidth-2?nav.at(-1):nav.filter(el=>el.textContent<=first?.textContent).at(-1);
   nav.forEach(n=>n.setAttribute('aria-pressed',String(n===nearest)))
  };
  if(item)pane.scrollLeft=item.offsetLeft-(pane.clientWidth+offset()-item.offsetWidth)/2;
  pane.addEventListener('scroll',mark,{passive:true});
  nav.forEach(n=>n.addEventListener('click',()=>shift(buttons.find(el=>el.textContent===n.textContent))));
  mark()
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
 function termBlock(t,j,focus=false){
  return `<article class="ng-def" ${focus?'id="ng-term-focus"':''}><div>${flag(t.type)}<h3>${esc(t.term)}</h3></div>
  ${t.aliases.length?`<small>${esc(t.aliases.join(' · '))}</small>`:''}
  <p>${esc(t.body)}</p><div class="ng-row">${source([t.source,t.url])}${focus?'':btn('terms/all/'+encodeURIComponent(t.term),'定位词条 '+arrow(),'ng-text')}</div></article>`
 }
 const matchTerm=(t,q)=>[t.term,...t.aliases].some(k=>norm(k).includes(q));
 function termsList(k,v){
  const query=norm(glossQ),selected=terms.find(x=>x.term===decode(v));
  let arr=terms.filter(t=>(k==='all'||!k||t.type===k)&&(!query||matchTerm(t,query)||norm(t.body).includes(query)));
  if(query)arr.sort((a,b)=>+matchTerm(b,query)-+matchTerm(a,query));
  if(selected)arr=[selected,...arr.filter(t=>t!==selected)];
  return `<div class="ng-count">${arr.length} 个词条</div><div class="ng-defs">${arr.map(t=>termBlock(t,terms.indexOf(t),t===selected)).join('')}</div>${arr.length?'':'<p class="ng-blank">没有找到这个词，试试简称、日文或清空筛选。</p>'}`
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
  pop.innerHTML=btn('!close',icon('x',16),'ng-close','aria-label="收起释义"')+termBlock(t,0,true);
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
  const q=norm(text);
  if(!q)return '';
  const a=data.nodes.filter(n=>[n.name,n.jp,n.id].some(t=>norm(t).includes(q))).slice(0,3).map(n=>nodeChip(n.id));
  const z=terms.filter(t=>matchTerm(t,q)).slice(0,4).map(t=>chip('terms/all/'+encodeURIComponent(t.term),t.term,'book'));
  return a.length+z.length?`<div class="ng-row ng-hints">${a.join('')}${z.join('')}</div>`:''
 }


 const lanes={
  intro:['完全不了解','用六步理清企划、偶像和舞台','compass','#347bef',10002],
  song:['听到一首歌','从歌名找到歌手和组合','music','#e05389',20084],
  live:['看了一场 Live','从公演歌单认人，分清角色与声优','live','#785bd9',30017],
  idol:['喜欢一位偶像','了解她或他的队友、故事与歌曲','heart','#168e9a',50005],
  anime:['想从动画看起','按你喜欢的故事选择第一部','tv','#dd792b',40034],
  game:['想了解游戏','从养成、节奏和跨企划作品中选','game','#3675c4',60001]
 };

 const works={
  anime:[
   ['as','偶像大师（2011）','想从 765 本家开始，可以先看电视动画《偶像大师》。从天海春香认起，之后再看剧场版《走向光辉的彼岸！》。',10002,'https://www.aniplex.co.jp/lineup/idolmaster/'],
   ['cg','灰姑娘女孩','从 2015 年的电视动画认识岛村卯月、涩谷凛和本田未央。想看年纪较小的偶像如何成长，可以再选《U149》。',20146,'https://cinderella-library.idolmaster-official.jp/history/detail/?p=20150109_1'],
   ['sm','SideM','从 315 事务所的男偶像开始，看不同职业的人为什么选择同一座舞台。对 Jupiter 感兴趣，可以先补《Episode of Jupiter》。',40034,'https://online.aniplex.co.jp/itemvmnHSnsM.html'],
   ['ml','百万现场！','想了解 765 的剧场，从春日未来、最上静香、伊吹翼的相遇看起。遇到熟悉的前辈时，试着回地图找找本家。',30004,'https://millionlive-anime.idolmaster-official.jp/'],
   ['sc','闪耀色彩','喜欢组合故事，可以从第一季认识 283 事务所的四个组合，再看第二季。这里从花组的大崎甘奈出发。',50005,'https://shinycolors-anime.idolmaster-official.jp/introduction/']
  ],
  game:[
   ['gk','学园偶像大师','想陪一位偶像上课、练习、参加考试，就从初星学园开始。先认清花海咲季、月村手毬和藤田琴音。',60001,'https://gakuen.idolmaster-official.jp/'],
   ['ml','Theater Days','想在节奏游戏里认识 765 的偶像，可以先看剧场和舞台。这里从田中琴叶开始，看看她加入过哪些组合。',30017,'https://millionlive-theaterdays.idolmaster-official.jp/'],
   ['sc','闪耀色彩','想读角色剧情，先了解原版的偶像养成。跟着甘奈走进花组，再看同一件事在不同成员眼里是什么样子。',50005,'https://shinycolors.idolmaster-official.jp/'],
   ['sc','Song for Prism','想看 283 事务所的 3D 舞台和节奏玩法，可以从这部作品入手。这里带你认识樱木真乃和星组。',50011,'https://shinycolors-song-for-prism.idolmaster-official.jp/introduction/'],
   ['stella','星耀季节','想了解跨企划合作，可以从主机、PC 上的《星耀季节》开始。田中琴叶通过追加内容登场，接着可以去看她与大崎姐妹的共同录音。',30017,'https://starlit-season.idolmaster.jp/dlc/idol.php']
  ]
 };
 const routeNames=Object.keys(lanes);
 const curated={
  song:['ステップ！','Give me some more...','KAWAII ウォーズ','カウントダウンラブ','ラスト・アクトレス','DRIVE A LIVE','世界一可愛い私','自分REST@RT'].map(songDoc).filter(Boolean),
  live:[stageIDs.moiw,stageIDs.pj7,'million_hpf2_day2~0','cinderella_cg_fes_oustars_stage4~0'].map(id=>showMap.get(id)).filter(Boolean),
  idol:[50005,30017,10006,20146,60003,40004,50006,60002]
 };
 function start(k,id='',step=0,person='',unit=''){
  return ['start',k,encodeURIComponent(id),step,person,unit].join('/').replace(/\/+$/,'')
 }
 // Keep the source roster intact. Only people with a profile become selectable buttons.
 function recording(doc){
  const r=doc.main;
  return r&&!r.partial&&(r.ids.length||r.guests.length||r.artist)?r:doc.records.find(t=>!t.partial&&(t.ids.length||t.guests.length))
 }
 const songPeople=d=>unique((recording(d)?.ids||[]).filter(one));
 const vocalRow=(r,s)=>!r[5]&&r[2].length&&r[3]!=='管弦乐演奏'&&!['器乐演奏','管弦乐演奏'].includes(api.trackMeta?.(r,s));
 const verifiedRows=s=>s.tracks.filter(r=>vocalRow(r,s));
 const castName=i=>i===-11?'诗花（詩花）':api.name(i);
 function guests(ids,extra=[]){
  const labels=unique([...ids.filter(i=>!one(i)).map(castName),...extra].filter(Boolean));
  return labels.length?`<div class="jr-extras"><b>另有署名 · 暂无独立图鉴</b>${labels.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''
 }
 const rowBox=(title,html,cls='')=>html?`<div class="jr-box ${cls}"><strong>${esc(title)}</strong><div class="ng-row">${html}</div></div>`:'';
 const relationLink=ids=>ids.length>=2&&ids.length<=6?`<button class="ng-chip" data-rel="select" data-v="${ids.join(',')}">${icon('network',16)}查看共同关系 ${arrow()}</button>`:'';
 function memberChoices(k,input,ids){
  const pick=i=>btn(start(k,input,1,i),picture(one(i),'small',undefined,1,false)+esc(one(i).cn)+arrow(),'ng-person');
  if(ids.length<=15)return ids.map(pick).join('');
  const entries=Object.keys(brands).map(b=>[b,ids.filter(i=>one(i).b===b)]).filter(([,a])=>a.length);
  return `<div class="jr-large">${entries.map(([b,a],j)=>`<details ${j?'':'open'}><summary>${kindDot(b)}${esc(label(b))} <small>${a.length} 人</small>${icon('down',16)}</summary><div class="ng-row">${a.map(pick).join('')}</div></details>`).join('')}</div>`
 }
 // A shared line-up alone cannot establish an official unit. Require either the
 // credited unit name or a listed repertoire match with the exact membership.
 function matchedUnit(groups,key,cast,credit='',extra=[]){
  if(cast.length<2)return;
  const byName=groups.find(g=>[g.name,tag(g)].some(n=>{
   const a=norm(credit),b=norm(n);
   return b&&(a===b||a.startsWith(b+'[')||a.startsWith(b+'('))&&cast.every(i=>g.members.includes(i))
  }));
  if(byName)return byName;
  return !extra.length&&groups.find(g=>!g.guests?.length&&cast.length===g.members.length&&g.members.every(i=>cast.includes(i))&&g.songs.some(t=>api.songKey(t)===key))
 }
 const groupName=g=>tag(g)+(g.cn!==tag(g)&&g.cn.length<=5?' · '+g.cn:'');
 function trackLink(s,r){
  const j=s.tracks.indexOf(r),meta=api.trackMeta?.(r,s)||'';
  return api.trigger(s,`<span>${esc(s.d)} · ${esc(s.day)} · 第 ${esc(r[0])} 首${api.isFull(r,s)?' · 全员':' · '+r[2].length+' 人'}${meta&&meta!=='演唱'?' · '+esc(meta):''}</span><strong>${esc(r[1])}</strong><small>${esc(api.fullName(s))}</small>${arrow()}`,j,'jr-live')
 }
 function routeStages(doc,show,id,g,vocals,p){
  const names=unique([doc?.name,...(g?.songs||[]),...p.solo].filter(Boolean).map(songDoc).filter(Boolean));
  const singing=doc?.live.filter(({r,s})=>vocalRow(r,s)&&r[2].includes(id))||[];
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
  return html+rowBox('对照歌曲的录音与现场',unique([doc,...vocals.map(r=>songDoc(r[1])),...names].filter(Boolean)).slice(0,5).map(t=>tune(t.name)).join(''))+chip('start/idol','再认识一位偶像','heart')
 }
 function routeOptions(k){
  const q=norm(searchQ),entries=works[k]||curated[k];
  let options=entries;
  if(q){
   if(k==='song')options=api.docs.filter(d=>norm(d.name).includes(q)||d.key===api.songKey(searchQ)).sort((a,b)=>+(b.key===api.songKey(searchQ))-+(a.key===api.songKey(searchQ)));
   if(k==='live')options=shows.filter(s=>norm([s.n,s.sub,s.d,s.day,s.v,s.g,brands[s.b]?.[0],s.id.startsWith('shinycolors_refrac')?'pj7':'',s.id.includes('idolworld')?'moiw'+s.d.slice(0,4):''].join(' ')).includes(q));
   if(k==='idol')options=api.filterIds(q)
  }else if(k==='idol')options=unique([...favs,...entries]);
  return `<p class="ng-count">${q?(options.length+' 个结果'+(options.length>24?' · 显示前 24 个，请补充关键词':'')):works[k]?'推荐起点':k==='idol'&&favs.size?'我的收藏与推荐':'从这些例子开始'}</p>
  <div class="ng-options">${options.slice(0,24).map(x=>{
   let id,art,title,sub;
   if(k==='song'){
    id=x.name;art=faces(songPeople(x));title=x.name;sub=`${x.records.length} 条发行记录 · ${x.live.length} 条现场记录`
   }else if(k==='live'){
    id=x.id;art=`<span class="ng-livecover">${api.cover(x)}</span>`;title=api.fullName(x);sub=x.d+' · '+x.day
   }else if(k==='idol'){
    id=x;art=picture(one(id),'small',undefined,1,false);title=one(id).cn;sub=label(one(id).b)
   }else{
    id=works[k].indexOf(x);art=picture(one(x[3]),'small',undefined,1,false);title=x[1];sub=x[2]
   }
   return btn(start(k,id),`${art}<span><b>${esc(title)}</b><small>${esc(sub)}</small></span>${arrow()}`,'ng-opt')
  }).join('')}</div>${options.length?'':`<p class="ng-blank">换一个关键词试试。${chip('!empty','清空搜索')}</p>`}`
 }
 const castList=ids=>`<div class="ng-row">${ids.map(id=>person(id)).join('')}</div>`;
 function storySteps(){
  const m=nodes.get('main'),n=nodes.get('765'),s=nodes.get('stella');
  return [
   ['系列',m.name,m.body,projects.map(nodeChip).join('')+refs(m.refs)],
   ['企划','为什么本家和百万都写 765？',n.a,castList([10002,30004])+nodeChip('765')+nodeChip('ml')+refs(n.refs)],
   ['偶像','先认识大崎甘奈',one(50005).bio,castList([50005])+chip('start/idol/50005','从甘奈出发')],
   ['组合','花组是哪三个人？',units.find(t=>t.name==='ALSTROEMERIA').intro,castList([50005,50006,50008])+tune('Give me some more...')+`<button data-rel="select" data-v="50005,50006,50008" class="ng-chip">三人的关系 ${arrow()}</button>`],
   ['合作','琴叶怎么会和大崎姐妹一起唱歌？',s.a,castList([30017,50005,50006])+tune('KAWAII ウォーズ')+nodeChip('stella')+refs(s.refs)],
   ['舞台','同一首歌，舞台上会换人吗？','《KAWAII ウォーズ》的录音有 12 人。点开 HOTCHPOTCH 2 第二天的第 13 首，对比这次的四人阵容，看看哪些人也在原版里。',tune('KAWAII ウォーズ','比较演唱版本')+gig('million_hpf2_day2~0','HOTCHPOTCH 2 · 第 13 首','KAWAII ウォーズ')+chip('history','从街机时代看起','clock')]
  ]
 }
 function guideRoute(k='',key='',at='0',who='',group=''){
  if(!routeNames.includes(k)){
   return `<section class="ng-panel ng-routes">${section('你是怎么认识偶像大师的？','任选一个起点。沿途可以点开资料，也可以换人或换组合。')}
    <div class="ng-lanes">${routeNames.map(v=>{
     const [name,sub,ic,c,id]=lanes[v];return btn('start/'+v,`${picture(one(id),'lead',id===20084?'cgh-uzuki':undefined)}<span>${icon(ic,24)}<strong>${name}</strong><small>${sub}</small>${icon('arr',20)}</span>`,'ng-lane',`style="--ac:${c}"`)
    }).join('')}</div></section>`
  }
  const input=decode(key);
  const doc=k==='song'?songDoc(input):null,show=k==='live'?showMap.get(input):null,work=/^[0-9]+$/.test(input)?works[k]?.[input]:null;
  const title=doc?.name||(show?api.fullName(show):'')||work?.[1]||(k==='idol'&&one(input)?.cn);
  const top=btn('start',icon('back',15)+'全部路线','ng-text');
  if(k!=='intro'&&!title){
   return `<section class="ng-panel ng-routes">${section(lanes[k][0],lanes[k][1],top)}
   ${works[k]?'':`<label class="ng-search">${icon('search',20)}<input id="ng-route-input" type="search" value="${esc(searchQ)}" aria-label="搜索路线起点" placeholder="${k==='live'?'搜公演名、场馆或日期':k==='song'?'输入歌名，例如 ステップ！':'输入偶像名、声优或昵称'}"></label>`}
   <div id="ng-route-results">${routeOptions(k)}</div></section>`
  }
  const steps=[];
  if(k==='intro')steps.push(...storySteps());
  else{
   const rec=doc&&recording(doc),rows=show?verifiedRows(show):[];
   const liveOnly=doc&&!rec&&doc.live.find(({r,s})=>vocalRow(r,s)&&r[2].some(one));
   const game=doc&&!rec&&!liveOnly&&doc.games.find(t=>!t.partial&&t.ids?.length);
   const raw=unique(doc?(rec?.ids||liveOnly?.r[2]||game?.ids||[]):show?(rows.length?rows.flatMap(r=>r[2]):show.cast):[work?work[3]:+input]);
   const ids=raw.filter(one),id=ids.includes(+who)?+who:ids[0],p=one(id);
   const groups=p?belongs(p).filter(g=>g.members.length>=2):[];
   const vocals=rows.filter(r=>r[2].includes(id));
   const pickedLive=vocals.map(r=>({r,g:matchedUnit(groups,r.key,r[2],r[3])})).find(x=>x.g);
   const matched=rec?matchedUnit(groups,doc.key,raw,rec.artist,rec.guests):pickedLive?.g;
   const joined=doc&&rec&&!matched&&(raw.length+rec.guests.length>1)&&ids.length;
   const regular=groups.find(g=>g.kind==='组合'&&g.brand===p.b)||groups[0];
   const chosen=groups.find(g=>group!==''&&g.id===+group);
   const sameRecording=joined&&!chosen;
   const g=sameRecording?null:(chosen||matched||regular);
   const options=memberChoices(k,input,ids);
   const more=guests(raw,rec?.guests||game?.guests);
   if(doc){
    const n=raw.length+(rec?.guests?.length||game?.guests?.length||0);
    const label=rec?doc.known?'原版录音':'本版录音':liveOnly?'舞台署名':game?'游戏名单':'署名';
    const first=rec?[rec.date,rec.code,rec.no?'第 '+rec.no+' 轨':''].filter(Boolean).join(' · '):'';
    const detail=rec?(matched?'由 '+tag(matched)+' 演唱。':'')+(ids.length?(ids.length>1?'点头像认识其中一位，接着看队友和演出。':'点头像认识演唱者，接着看组合和舞台。'):'这版署名暂时没有对应的个人图鉴。'):
     liveOnly?'本站暂未收录完整录音名单，下面列出同一场演出的演唱者。':game?'从游戏关联的角色开始认识。游戏名单不代表共同录音或同台演唱。':'暂时没有可核实的个人演唱名单，可以打开歌曲版本查看来源。';
    const info=rec?`<div class="jr-note">${esc(rec.album)}${first?`<small>${esc(first)}</small>`:''}${rec.artist?`<details><summary>查看原始署名</summary>${esc(rec.artist)}</details>`:''}</div>`:liveOnly?trackLink(liveOnly.s,liveOnly.r):game?.url?source(['游戏资料',game.url]):'';
    steps.push(['歌曲',doc.name,detail,rowBox(label+(n?' '+n+(raw.includes(-1)?' 项':' 人')+' · '+ids.length+' 人有图鉴':''),options+more+info)+tune(doc.name,'歌曲版本')+(doc.key===api.songKey(songs.stella)?nodeChip('stella'):'')])
   }
   if(show)steps.push(['公演',title,show.d+' · '+show.day+' · '+(show.v||'场地待补')+'。'+(!ids.length?'本场暂未关联个人图鉴，可查阅当日歌单。':rows.length?'选一位偶像，看看声优和本场演唱的曲目。':'目前仅有出演名单，具体演唱请查歌单。'),gig(show.id)+rowBox(rows.length?'按曲目列出的成员':'出演名单',options+more)]);
   if(work)steps.push([k==='anime'?'动画':'游戏',title,work[2],source([k==='anime'?'动画资料':'游戏官网',work[4]])+nodeChip(work[0])+options+(work[0]==='stella'?chip(start('song',songs.stella),'从《KAWAII ウォーズ》出发','music'):'')]);
   if(p){
    const a=steps.length,context=matched||joined,tip=doc?'本曲组合':'本场组合';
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
     `<div class="ng-profile">${person(id)}<span>${esc(p.jp)} · ${esc((p.b==='va'?'直播偶像':cv?'CV '+cv:'暂无声优资料')+(recorded?' · 预录':''))}</span></div>`+
     `<button data-rel="only" data-v="${id}" class="ng-chip">${icon('network',16)}关系探索</button>`+focusInfo+(split?`<div class="jr-intent">${split}</div>`:'')+choices]);
    const toggle=context&&regular&&regular!==matched?`<div class="ng-route-cast">${primary}</div>`:'';
    if(sameRecording)steps.push(['队友','一起录制《'+doc.name+'》',p.cn+'和下面的成员共同署名。每个人还可以有自己的组合。',castList(ids)+more+relationLink(ids)+tune(doc.name,'比较演唱版本')+(doc.key===api.songKey(songs.stella)?nodeChip('stella'):'')+toggle]);
    if(g){
     const note=matched===g&&pickedLive?rowBox('本场《'+focus[1]+'》 · '+focus[2].length+' 人',castList(focus[2].filter(one))+guests(focus[2])+trackLink(show,focus)):'';
     steps.push(['队友',tag(g),g.intro,note+rowBox((g===matched?tip:g.kind)+' · '+g.members.length+' 人',castList(g.members)+guests([],g.guests))+`<button class="ng-chip" data-unit="${g.id}">查看分组 ${arrow()}</button>`+relationLink(g.members)+g.songs.slice(0,2).map(t=>tune(t)).join('')+toggle+refs([['分组资料',g.url]])])
    }
    const linked=matched===g&&g?.series==='PJ: REFRAC7IONS'?'pj7':sameRecording&&doc.key===api.songKey(songs.stella)?'stella':'';
    const br=nodes.get(linked||Directory.guideID(g?.brand||p.b));
    steps.push(['企划',br.name,br.body,nodeChip(br.id)+(linked?nodeChip(Directory.guideID(p.b)):'')+(tracks.includes(p.b)?chip('history/all/'+p.b,'查看'+label(p.b)+'历程','clock'):Directory.fromMap(br.id))+refs(br.refs)]);
    steps.push(['舞台',p.cn+'的下一站',show&&!vocals.length?'这场演出暂未核实到个人曲目，下面推荐其他作品。':'点开场次可以直接跳到对应歌曲，查看当时的演唱阵容。',
     ()=>routeStages(doc,show,id,g,vocals,p)])
   }
  }
  const index=Math.max(0,Math.min(steps.length-1,parseInt(at)||0)),[step,h,copy,links]=steps[index];
  const url=i=>start(k,input,i,who,group);
  return `<section class="ng-panel ng-journey">
   ${section(esc(title||'第一次认识偶像大师'),'第 '+(index+1)+' 步，共 '+steps.length+' 步',top)}
   <div class="ng-line">${steps.map(([t],j)=>btn(url(j),`<i>${j+1}</i>${esc(t)}`,'',`aria-pressed="${index===j}"`)).join('')}</div>
   <div class="ng-stage">${show&&!index&&show.art?`<div class="ng-stage-art">${api.cover(show,true)}</div>`:''}
   <div>${flag(step)}<h2>${esc(h)}</h2><p>${annotate(copy)}</p><div class="ng-row">${typeof links==='function'?links():links}</div></div></div>
   <div class="ng-pager">${btn(index?url(index-1):k==='intro'?'start':'start/'+k,icon('back',15)+(index?'上一步':'重选起点'),'ng-text')}
   ${index<steps.length-1?btn(url(index+1),'下一步 · '+steps[index+1][0]+arrow(),'primary'):btn('start','选择新路线 '+arrow(),'primary')}</div>
  </section>`
 }


 function resumeText(){
  if(!valid(resume))return '';
  const [tab,k,v,step]=resume.split('/');
  let txt=labels[tab];
  if(tab==='map')txt+=' · '+label(k)+(v?.startsWith('u')&&units[+v.slice(1)]?' / '+units[+v.slice(1)].cn:'');
  if(tab==='start'&&routeNames.includes(k))txt+=' · '+lanes[k][0]+(step?' / 第 '+((+step||0)+1)+' 步':'');
  if(tab==='history')txt+=' · '+(k==='all'?'历年':k+' 年')+(v&&v!=='any'?' / '+label(v):'');
  return btn(resume,icon('clock',16)+'继续探索　'+esc(txt)+arrow(),'ng-continue')
 }
 function daily(){
  if(light)return "";
  const now=new Date(),seed=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
  const dob=now.getMonth()+1+'月'+now.getDate()+'日';
  const birthday=idols.filter(p=>p.bd===dob),pool=birthday.length?birthday:idols,p=pool[seed%pool.length];
  const music=api.docs.filter(d=>d.main&&!d.main.partial&&d.main.ids.some(one)&&d.live.length);
  const d=music[seed%music.length],date=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  const exact=events.filter(e=>e.date.slice(5)===date);
  const candidates=exact.length?exact:events,e=candidates[seed%candidates.length];
  const group=[...favs].reverse().filter(one);
  const feed=shows.filter(s=>s.d.slice(0,10)<=now.getFullYear()+'-'+date&&s.cast.some(id=>favs.has(id))).slice(0,3);
  const tile=(k,title,txt,art,cmd,ic)=>`<article><div class="ng-kicker">${icon(ic,16)}${k}</div>${art}<h3>${esc(title)}</h3><p>${esc(txt)}</p>${cmd}</article>`;
  return section('今日发现',dob+' · 每天换一个起点',resumeText())+`<div class="ng-daily">
   ${tile(birthday.length?'今天过生日 · 共 '+birthday.length+' 位':'今日偶像',p.cn+' · '+label(p.b),p.bio,birthday.length?castList(birthday.map(p=>p.i)):picture(p,'small',undefined,1,false),chip(start('idol',p.i),'从这里认识','user'),'star')}
   ${tile('今日歌曲',d.name,d.main.ids.map(api.name).join('、').slice(0,43)+(d.main.ids.map(api.name).join('、').length>43?'…':''),faces(d.main.ids,4),chip(start('song',d.name),'探索这首歌','music'),'music')}
   ${tile(exact.length?'历史上的今天':'历史拾光',e.title,e.body,`<strong class="ng-date">${e.date.replaceAll('-','.')}</strong>`,chip('history/'+e.date.slice(0,4),'看这一年','clock'),'clock')}
  </div>
  <section class="ng-panel ng-favs">${section('我的担当',group.length?'从收藏中挑一位，或回看近期已收录的出演。':'给偶像点心，就能在这里看到相关公演和入坑路线。',chip('!favs','我的收藏','heart'))}
   ${group.length?`<div class="ng-row">${group.slice(0,10).map(id=>btn(start('idol',id),picture(one(id),'small',undefined,1,false)+esc(one(id).cn),'ng-person')).join('')}</div>`:chip('!idols/sc','去偶像图鉴','user')}
   ${feed.map(s=>gig(s.id,s.d+' · '+api.fullName(s)+' · '+s.day)).join('')}
  </section>`
 }
 function dailyUpdate(){const box=$('#ng-daily');if(box)box.innerHTML=daily()}
 function action(d,el){
  const k=d.guide.split('/')[0],v=d.guide.split('/')[1];
  if(k==='!word')return displayWord(el,true);
  closeWord();
  if(k==='!events')return $('.ng-history')?.scrollIntoView({block:'start'});
  if(k==='!info')return $('#ng-info').scrollIntoView({block:'start'});
  if(k==='!random')return profile(idols[Math.floor(Math.random()*idols.length)].i);
  if(k==='!empty'){searchQ='';$('#ng-route-input').value='';$('#ng-route-results').innerHTML=routeOptions(route.split('/')[1]);return}
  if(k==='!idols'||k==='!groups'||k==='!favs'){
   depart(k.slice(1));reset();page=k.slice(1);if(projects.includes(v))brand=v;all();pageTop();return
  }
  if(k.startsWith('!'))return;
  if(k==='terms'&&d.guide.split('/')[2])glossQ='';
  go(d.guide)
 }
 const entry=(type,key,name)=>btn(start(type,key),icon('route',15)+esc(name),'ng-direct');
 return {render,action,init,go,exit,depart,sync,annotate,hints,dailyUpdate,entry}
}
