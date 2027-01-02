'use strict';
// Each history entry owns a list, its filters and its open sheet. Keep personal
// data in the tab. Only public content / filters go into a shareable URL.
function createNaviHistory(){
 function current(){
  const saved=history.state?.imas21;
  return saved?.hash===location.hash?saved:null
 }
 let committedAddress='';
 let kind='', restoring=false, going=false, dirty=0, action=null, pending=false;
 const panes=['facts','relations','groups','songs','live','history'];
 const isAtlas=()=>['idols','groups','favs','people'].includes(page);
 const isWork=()=>['live','songs','relations'].includes(page);
 const details=root=>[...root.querySelectorAll('details')].flatMap((el,i)=>el.open?[i]:[]);
 const expand=(root,indices)=>{if(indices)root.querySelectorAll('details').forEach((el,i)=>{el.open=indices.includes(i)})};
 const personal=()=>modal.open&&['person','detail'].includes(dmode);
 let gallery=null;
 const look=()=>Number((gallery?.open?gallery:modal.querySelector('.sn-stage'))?.dataset.frame||0);
 function openArt(id,type='art',frame=0){
  const panel=viewArt(id,type,frame);
  if(!panel||!personal())return;
  if(!restoring)push('art');
  if(kind!=='art')return;
  gallery=panel;
  panel.addEventListener('close',()=>{
   if(gallery!==panel)return;
   gallery=null;
   if(personal()&&cur===id)back('art')
  },{once:true});
  save()
 }
 function sheet(){
  const art=gallery?.open?{type:gallery.dataset.kind,frame:Number(gallery.dataset.frame||0)}:null;
  return personal()?{id:cur,art,pane:activePane,look:look(),members:detailList,trail,top:modal.scrollTop,expanded:details(modal)}:null
 }
 function read(){
  return {kind,page,works:page==='works'?AtlasWorks.path():null,brand,unit,starlitPart,series,sort,kw,calendar:NaviCalendar?.snapshot(),library:NaviLibrary.tab,libraryLimit:NaviLibrary.limit,open:document.body.classList.contains('search-open'),y:window.scrollY,
   directory:Directory.snapshot(),finder:page==='search'&&kw?window.imasSiteFinder?.snapshot():null,
   guide:Guide.snapshot?.(),live:isWork()||personal()?Live.snapshot?.():null,
   relations:page==='relations'?Relations.snapshot?.():null,scores:[...scoreTabs],expanded:details($('#list')),sheet:sheet()}
 }
 function atlasURL(){
  let h=page==='people'?Directory.path():'#'+page+(page==='favs'?'':'/'+brand+(page==='idols'&&unit>=0?'/'+unit:''));
  const values=new URLSearchParams();
  const d=Directory.snapshot();
  if(page==='favs'&&NaviLibrary.tab!=='idol')values.set('shelf',NaviLibrary.tab);
  if(page==='idols'&&brand==='st'&&starlitPart!=='initial'&&unit<0)values.set('cast',starlitPart);
  if(page==='idols'&&d.statusFilter)values.set('status',d.statusFilter);
  if(page==='people'){if(d.job)values.set('job',d.job);if(d.key)values.set('q',d.key)}
  if(page==='groups'&&series)values.set('series',series);
  if(sort!=='unit')values.set('sort',sort);
  if(personal()){
   h+='/view/'+cur;
   if(dmode==='detail')profileParams(values);
  }
  return h+(values.size?'?'+values:'')
 }
 function profileParams(v){
  if(activePane!=='facts')v.set('tab',activePane);
  if(look())v.set('look',look());
  if(activePane==='songs'){
   const choice=modal.querySelector('.score-choices [aria-pressed=true]')?.dataset.score;
   if(choice)v.set('songs',choice)
  }
  if(activePane==='live')Live.profileHTML.params(cur,v)
 }
 function personURL(){
  const v=new URLSearchParams();profileParams(v);
  return '#idols/'+people.get(cur).b+'/view/'+cur+(v.size?'?'+v:'')
 }
 function url(){
  if(isAtlas())return atlasURL();
  if(personal())return dmode==='detail'?personURL():'#people/'+Directory.lookup(cur).cat+'/view/'+cur;
  if(page==='works')return AtlasWorks.path();
  if(isWork())return Live.path();
  if(page==='search'){
   const s=kw&&window.imasSiteFinder?.snapshot(),p=new URLSearchParams();
   if(s?.focus)p.set('cat',s.focus);
   if(s?.order&&s.order!=='rank')p.set('order',s.order);
   return '#find/'+encodeURIComponent(kw)+(p.size?'?'+p:'')
  }
  return location.hash
 }
 function save(){
  clearTimeout(dirty);
  if(!ready||pending||restoring||going||modal.open&&!personal()||kind==='art'&&!gallery?.open)return;
  try{
   const value=read(),hash=url();
   const path=location.pathname+location.search+hash;
   value.hash=new URL(path,location.href).hash;
   if(history.state?.imas21&&JSON.stringify(value)===JSON.stringify(history.state.imas21)&&location.hash===value.hash)return;
   history.replaceState({imas21:value},'',path);committedAddress=location.href
  }catch(e){console.warn('无法保存本页浏览位置',e)}
 }
 function queue(){
  clearTimeout(dirty);
  if(pending||restoring||going)return;
  const entry=location.href;
  dirty=setTimeout(()=>{if(location.href===entry)save()},110)
 }
 function startAction(){
  const token=action={pushed:false};
  const entry=location.href;
  save();
  setTimeout(()=>{
   if(action!==token)return;
   action=null;
   if(location.href===entry)save()
  },0)
 }
 function capture(e){
  if(!ready||pending||going||restoring||e.target.closest?.('.art-pop'))return;
  startAction()
 }
 function push(type){
  if(!ready||pending||restoring||going||action?.pushed)return;
  if(!action)startAction();
  try{
   history.pushState({},'',location.href);
   if(type!=='search')document.body.classList.remove('search-open');
   kind=type;action.pushed=true
  }catch(e){console.warn('无法新增浏览记录',e)}
 }
 function has(type){return kind===type}
 function back(type){
  if(!has(type)||restoring)return false;
  if(!going){going=true;clearTimeout(dirty);history.back()}
  return true
 }
 function restore(s){
  clearTimeout(dirty);action=null;restoring=true;going=false;
  try{
   gallery=null;
   document.querySelector('dialog.v21-extra[open]')?.close();if(modal.open)hide();
   if(Live.active)Live.reset();
   kind=s.kind||'';trail=[];detailList=[];
   starlitPart=Object.hasOwn(starlitRosters,s.starlitPart)?s.starlitPart:'initial';
   ({page,brand,sort,unit,series,kw}=s);search.value=kw;
   document.body.classList.toggle('search-open',!!s.open);
   NaviLibrary.restore(s.library,s.libraryLimit);
   Directory.restoreSnapshot(s.directory);
   if(s.calendar)NaviCalendar.restore(s.calendar);
   if(s.guide)Guide.restoreSnapshot?.(s.guide);
   if(s.live)Live.restoreSnapshot?.(s.live);
   if(s.relations)Relations.restoreSnapshot?.(s.relations);
   if(page==='works')AtlasWorks.read(s.works||'#works');
   if(s.finder)window.imasSiteFinder?.restoreSnapshot(s.finder,kw);
   scoreTabs.clear();for(const [id,tab] of s.scores||[])scoreTabs.set(id,tab);
   all();expand($('#list'),s.expanded);
   const t=s.sheet;
   if(t){
    trail=t.trail||[];detailList=t.members||[];
    if(people.has(t.id)){profile(t.id,false,t.pane);if(t.look)swapLook(t.look)}
    else if(Directory.lookup(t.id))Directory.open(t.id,false);
    expand(modal,t.expanded);modal.scrollTop=t.top
    if(t.art)openArt(t.id,t.art.type,t.art.frame)
   }
   window.scrollTo({top:s.y||0,behavior:'instant'})
  }finally{restoring=false;save()}
 }
 function prepare(h){
  trail=[];detailList=[];
  const q=new URLSearchParams(h.split('?')[1]||'');
  if(/^#works(?:[/?]|$)/.test(h)){
   if(modal.open)hide();reset();Guide.exit();page='works';AtlasWorks.read(h)
  }
  if(h.startsWith('#find/')){
   page='search';try{kw=search.value=decodeURIComponent(h.slice(6).split('?')[0])}catch{kw=search.value=''}
   document.body.classList.add('search-open');
   if(kw&&q.size)window.imasSiteFinder.restoreSnapshot({focus:q.get('cat')||'',order:q.get('order')||'rank',limit:24},kw)
  }
  if(!isAtlas())return;
  if(page==='favs')NaviLibrary.restore(q.get('shelf'));
  if(['born','name','age'].includes(q.get('sort')))sort=q.get('sort');
  if(page==='groups'&&getUnits(brand).some(g=>bandLabel(g)===q.get('series')))series=q.get('series');
  Directory.readParams(q)
 }
 function initialProfile(h){
  if(h.split('?')[0]==='#guide/calendar'&&page==='guide'){NaviCalendar.jump(h);return}
  // Legacy Live links open the profile in this same render, never on a
  // later frame which could already belong to a different concert.
  const legacy=page==='live'&&h.startsWith('#live/idol/');
  if(!legacy&&!isAtlas())return;
  const path=h.split('?')[0];
  let k=path.split('/view/')[1];
  if(legacy){try{k=decodeURIComponent(path.split('/')[2])}catch{return}}
  if(!k)return;
  const q=new URLSearchParams(h.split('?')[1]||'');
  if(people.has(+k)){
   const tab=legacy?'live':panes.includes(q.get('tab'))?q.get('tab'):'facts';
   if(tab==='songs')scoreTabs.delete(+k);
   if(tab==='songs'&&['picks','release','stage'].includes(q.get('songs')))scoreTabs.set(+k,q.get('songs'));
   if(tab==='live')Live.profileHTML.fromParams(+k,q);
   detailList=page==='idols'||page==='favs'?list().map(p=>p.i):[+k];
   if(!detailList.includes(+k))detailList=[+k];
   profile(+k,false,tab);
   if(q.has('look')&&Number.isInteger(+q.get('look')))swapLook(+q.get('look'))
  }else if(!legacy&&Directory.lookup(k))Directory.open(k,false)
 }
 // A public link has no tab snapshot. Build both layers before committing
 // the entry so a reload or Back can never capture just the underlying list.
 function renderHash(h,locate){
  restoring=true;
  try{
   prepare(h);all();locate?.();initialProfile(h)
  }finally{restoring=false}
  save()
 }
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 addEventListener('popstate',e=>{
  const s=current();
  // A new deep link fires popstate before hashchange. Do not let a pending
  // scroll or click from the previous page rewrite the incoming address.
  clearTimeout(dirty);action=null;going=false;
  if(!ready)cancelLoadingAction();
  pending=ready&&!s;
  if(!s){
   kind='';
   // Navigating to the same fragment may push an empty entry and fire only
   // popstate. No hashchange will follow to finish this already-rendered page.
   if(ready&&committedAddress===location.href){pending=false;save()}
   return
  }
  e.stopImmediatePropagation();
  // Back from the viewer leaves the existing profile, its scroll position
  // and the last viewed frame intact. Forward can reopen the same image.
  if(ready&&kind==='art'&&s.sheet?.id===cur&&personal()&&!s.sheet.art){
   kind=s.kind||'';
   const viewer=gallery;gallery=null;
   if(viewer?.open)viewer.close();
   save();return
  }
  if(ready)restore(s);else needFull()
 },true);
 addEventListener('hashchange',e=>{
  // Ignore superseded fragments and the hashchange paired with a restored
  // popstate, regardless of how long painting the page took.
  if((e.newURL&&e.newURL!==location.href)||current()){e.stopImmediatePropagation();return}
  if(!ready)return;
  clearTimeout(dirty);action=null;pending=false;kind='';gallery=null;
  document.querySelector('dialog.v21-extra[open]')?.close();
  if(/^#find\//.test(location.hash)){
   e.stopImmediatePropagation();if(modal.open)hide();reset();renderHash(location.hash,pageTop)
  }
 },true);
 document.addEventListener('click',capture,true);
 document.addEventListener('submit',capture,true);
 document.addEventListener('toggle',queue,true);
 // Inputs and selectors commit synchronously, after all feature handlers.
 // Scroll is coalesced, while reload or a new navigation always forces a save.
 addEventListener('change',save);
 addEventListener('input',e=>{if(!e.isComposing)save()});
 addEventListener('compositionend',save);
 addEventListener('click',e=>{if(!e.target.closest?.('.art-pop')&&action)save()});
 document.addEventListener('keydown',queue,true);
 window.addEventListener('scroll',queue,{passive:true});modal.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('pagehide',()=>save());
 return {save,queue,push,back,has,openArt,renderHash,personURL,look,get loading(){return current()},restore,get restoring(){return restoring}}
}
