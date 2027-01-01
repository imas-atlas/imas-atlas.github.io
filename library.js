'use strict';
// Keep only stable public IDs. Resolve all labels, URLs and voices from the current catalog.
const NaviLibrary=(()=>{
 const pinFormat='imas-atlas/pins/1';
 const storeKey='imasAtlas.library.v1',types={idol:'偶像',group:'组合',song:'歌曲',version:'指定版本',show:'公演',track:'舞台曲目',site:'站点与社群',recent:'最近浏览'};
 const read=()=>{try{return JSON.parse(localStorage.getItem(storeKey))||{}}catch{return {}}};
 let initial=read(),pins=new Map(),historyList=[],recording=initial.recording!==false,tab='idol',loaded=false,showMap,limit=36;
 const key=x=>JSON.stringify(x);
 function valid(x,history=false){
  if(!Array.isArray(x)||x.length<2||x.length>3)return null;
  const [t,i,v]=x,num=Number.isSafeInteger;
  if(t==='idol'&&history&&num(i)&&people.has(i))return [t,i];
  if(t==='group'&&num(i)&&units[i]?.uid===i)return [t,i];
  if(typeof i!=='string'||i.length>480)return null;
  const doc=Live.network.music.get(i);
  if(t==='song'&&doc)return [t,i];
  if(t==='version'&&num(v)&&doc&&[...doc.records,...doc.games].some(r=>r.row===v))return [t,i,v];
  const s=showMap.get(i);
  if(t==='show'&&s)return [t,i];
  if(t==='track'&&s&&typeof v==='string'&&trackIndex(s,v)>=0)return [t,i,v];
  return null
 }
 const trackIndex=(s,k)=>s.tracks.findIndex((r,j)=>key([r[0],r.key,s.tracks.slice(0,j).filter(a=>a.key===r.key&&a[0]===r[0]).length])===k);
 function track(s,j){
  const r=s.tracks[j];
  return ['track',s.id,key([r[0],r.key,s.tracks.slice(0,j).filter(a=>a.key===r.key&&a[0]===r[0]).length])]
 }
 function init(){
  if(loaded)return;
  showMap=new Map(LIVE_DB.shows.map(s=>[s.id,s]));
  for(const x of Array.isArray(initial.pins)?initial.pins:[]){const y=valid(x);if(y)pins.set(key(y),y)}
  historyList=(Array.isArray(initial.recent)?initial.recent:[]).map(x=>valid(x,true)).filter(Boolean).slice(0,40);
  initial=null;loaded=true
 }
 function save(){
  try{localStorage.setItem(storeKey,JSON.stringify({pins:[...pins.values()],recent:historyList,recording}));return true}catch{return false}
 }
 function visit(x){
  init();if(!recording||!valid(x,true)||key(historyList[0])===key(x))return;
  historyList=[x,...historyList.filter(y=>key(x)!==key(y))].slice(0,40);save()
 }
 function pin(x){
  init();
  const on=pins.has(key(x));
  return `<button type="button" class="nx-save" data-nx="pin" data-pin="${safe(key(x))}" aria-pressed="${on}">${Sky.ic('heart',15)}<span>${on?'已收藏':'收藏'}${types[x[0]]}</span></button>`
 }
 function notice(msg){
  const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('on'),2450)
 }
 function draw(x,recent){
  const [kind,id,v]=x,api=Live.network,doc=api.music.get(id);
  const label=(name,detail)=>`<span><b>${safe(name)}</b><small>${safe(detail)}</small></span>${icon('next',16)}`;
  let open='';
  if(kind==='song'||kind==='version'){
   const rec=kind==='version'?[...doc.records,...doc.games].find(t=>t.row===v):null;
   const sub=rec?[rec.date,rec.code,rec.album,rec.no?'#'+rec.no:'',rec.artist||rec.ids.map(api.name).join('、')].filter(Boolean).join(' · '):[brands[doc.main?.b]?.[0],doc.main?.artist,doc.records.length+' 条发行记录',doc.live.length+' 条现场记录'].filter(Boolean).join(' · ');
   open=api.songButton(id,label(rec?.title||doc.name,sub),'nx-open',rec);
  }else if(kind==='show'||kind==='track'){
   const s=showMap.get(id),j=kind==='track'?trackIndex(s,v):'',r=s.tracks[j];
   open=api.trigger(s,label(r?'第 '+r[0]+' 首 · '+r[1]:api.fullName(s),[s.d,s.day,r?api.fullName(s):s.v].filter(Boolean).join(' · ')),j,'nx-open')
  }else if(kind==='group'){
   const g=units[id];open=`<button class="nx-open" data-unit="${id}">${label(tag(g),[brands[g.brand]?.[0],g.members.map(api.name).join('、')].filter(Boolean).join(' · '))}</button>`
  }else if(kind==='idol'){
   const p=people.get(id);open=`<button class="nx-open" data-id="${id}">${label(p.cn,[brands[p.b][0],p.cv].filter(Boolean).join(' · '))}</button>`
  }
  return `<article class="nx-item"><div class="nx-meta">${types[kind]}${recent?'':pin(x)}</div>${open}</article>`
 }
 function items(t){return t==='site'?[...AtlasPins.read()]:t==='recent'?historyList:t==='idol'?[...favs]:[...pins.values()].reverse().filter(x=>x[0]===t)}
 function render(){
  init();const arr=items(tab);
  const bar=`<section class="nx-library"><div class="nx-heading"><h2>${Sky.ic('heart',21)}我的收藏</h2><button data-nx="backup">导入与导出 ${icon('next',14)}</button></div>
  <div class="nx-tabs" role="group" aria-label="收藏类别">${Object.entries(types).map(([k,n])=>`<button data-nx="tab" data-v="${k}" aria-pressed="${k===tab}">${n}<small>${items(k).length}</small></button>`).join('')}</div></section>`;
  const tip={song:'在歌曲详情页收藏歌曲，不同录音和游戏版本可以单独收藏。',version:'打开歌曲的发行记录或游戏版本，就能单独收藏该版本。',group:'在组合介绍里点「收藏组合」，随时回到成员与代表曲。',show:'在公演详情页点「收藏公演」，保留具体演出日。',track:'在演出歌单展开一首歌，收藏后可直接回到该曲序。',recent:recording?'浏览过的偶像、组合、歌曲和公演会出现在这里。':'已暂停记录浏览历史。'};
  const controls=tab==='recent'?`<div class="nx-history"><span>仅保留本机最近 40 项</span><button data-nx="pause">${recording?'暂停记录':'恢复记录'}</button>${arr.length?'<button data-nx="wipe">清空记录</button>':''}</div>`:'';
  const content=tab==='idol'||tab==='site'?'':arr.length?`<div class="nx-cards">${arr.slice(0,limit).map(x=>draw(x,tab==='recent')).join('')}</div>${limit<arr.length?'<button class="primary" data-nx="more">加载更多</button>':''}`:`<div class="empty">${Sky.ic(tab==='recent'?'timeline':'heart',30)}<p>${tip[tab]}</p><button class="primary" data-page="${({song:'songs',version:'songs',track:'live',show:'live',group:'groups'})[tab]||'guide'}">去看看</button></div>`;
  const box=$('#list');
  if(tab==='site'){
   box.innerHTML=bar+'<div class="empty"><h3>'+(arr.length?'已收藏 '+arr.length+' 个外部链接':'收藏常用的站点与社群')+'</h3><p>在目录中点心形按钮收藏网址，导出备份时一起保存。</p><a class="atlas-sites-shortcut" href="links/'+(arr.length?'?saved=1':'')+'">'+(arr.length?'查看收藏的站点':'浏览站点与社群')+icon('next',16)+'</a></div>';return
  }
  if(tab==='idol'){box.querySelector('.list-head h2').textContent='收藏的偶像';box.insertAdjacentHTML('afterbegin',bar)}
  else box.innerHTML=bar+controls+content;
 }
 function backup(){
  show(`<div class="about-body nx-backup"><h2>收藏备份</h2><p>收藏保存在当前浏览器。支持导入旧站或其他设备导出的备份，不会覆盖现有收藏。文件仅包含收藏的编号，不含浏览历史或观看计时。</p>
  <div class="chips"><button data-nx="export">导出收藏文件</button><button data-nx="import">选择备份文件</button></div>
  <input hidden type="file" id="nx-file" accept=".json,application/json"><p id="nx-report" role="status"></p><button class="primary" data-act="close">完成</button></div>`,'about')
 }
 async function merge(file){
  const report=$('#nx-report');if(!file||!report)return;
  try{
   if(file.size>4194304)throw Error();
   const data=JSON.parse(await file.text());
   if(![pinFormat,'imas-navi/pins/1'].includes(data.format)||!Array.isArray(data.idols)||!Array.isArray(data.pins)||data.idols.length+data.pins.length>35000)throw Error();
   let added=0,ignored=0;
   for(const i of data.idols){if(!people.has(i)){ignored++;continue}if(!favs.has(i)){favs.add(i);added++}}
   for(const x of data.pins){const y=valid(x);if(!y){ignored++;continue}if(!pins.has(key(y))){pins.set(key(y),y);added++}}
   let stored=save();
   const saved=AtlasPins.read();
   if(Array.isArray(data.sites))for(const id of data.sites.slice(0,5000)){
    if(!AtlasPins.valid(id)){ignored++;continue}
    if(!saved.has(id)){saved.add(id);added++}
   }
   if(saved.size&&!AtlasPins.write(saved))stored=false;
   try{localStorage.setItem('imasAtlas.likes.v1',JSON.stringify([...favs]))}catch{stored=false}
   all();report.textContent='已合并 '+added+' 项。重复项自动跳过，无法识别 '+ignored+' 项。'+(stored?'':'存储不可用，本次更改仅在当前页面有效。')
  }catch{report.textContent='无法读取备份。请选择本站导出的 JSON 收藏文件。'}
 }
 document.addEventListener('change',ev=>{if(ev.target.id==='nx-file')merge(ev.target.files?.[0])});
 function act(d,b){
  init();const op=d.nx;
  if(op==='pin'){
   const x=valid(JSON.parse(d.pin));if(!x)return;
   const k=key(x),on=pins.has(k);if(on)pins.delete(k);else pins.set(k,x);
   const ok=save();
   if(page==='favs')all();else for(const t of document.querySelectorAll('[data-pin]'))if(t.dataset.pin===k)t.outerHTML=pin(x);
   notice((on?'已取消收藏':'已收藏')+types[x[0]]+(ok?'':' · 仅本次有效'));return
  }
  if(op==='backup')return backup();
  if(op==='export'){
   const body=JSON.stringify({format:pinFormat,idols:[...favs],pins:[...pins.values()],sites:[...AtlasPins.read()]},null,1);
   const a=document.createElement('a');a.download='iMAS-Atlas-收藏.json';a.href=URL.createObjectURL(new Blob([body],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
  }
  if(op==='import'){const f=$('#nx-file');f.value='';f.click();return}
  if(op==='tab'){tab=d.v;limit=36;pageTop()}
  if(op==='more')limit+=36;
  if(op==='pause'){recording=!recording;if(!save())notice('存储不可用，仅本次有效')}
  if(op==='wipe'){b.dataset.nx='confirm';b.textContent='确认清空记录';return}
  if(op==='confirm'){historyList=[];if(!save())notice('无法更新本机记录')}
  all()
 }
 function restore(k,n=36){tab=Object.hasOwn(types,k)?k:'idol';limit=Math.max(36,Number(n)||36)}
 return {init,act,pin,track,render,visit,restore,get tab(){return tab},get limit(){return limit}}
})();
