'use strict';
function createCalendar(){
 const DayIndex=createDayIndex();
 const star=()=>'<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="m12 1 3.4 7.1 7.7.9-5.7 5.5 1.4 7.5-6.8-3.6L5.2 22l1.4-7.5L1 9l7.6-.9Z"/></svg>';
 const cake='<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M3 20h18M4 20v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M4 14q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0M8 10V7m4 3V6m4 4V7M12 3V2"/></svg>';
 const filters=[['all','全部企划'],['as','765 本家'],['cg','灰姑娘'],['ml','百万现场'],['sm','SideM'],['sc','闪耀色彩'],['gk','学园偶像'],['other','其他']];
 const hue=['#1671ed','#eb5279','#2679ea','#fca107','#11aa90','#9373ee','#f77448','#889aba'];
 const state={zone:'Asia/Tokyo',filter:'all',picked:'',follow:true,choose:false,chooserYear:null,open:false,moreB:false,moreH:false};
 const zoneKey='imasAtlas.calendar.zone.v1';
 try{if(localStorage.getItem(zoneKey)==='local')state.zone=''}catch{}
 const fmt=(zone)=>new Intl.DateTimeFormat('en-CA',{...(zone?{timeZone:zone}:{}),year:'numeric',month:'2-digit',day:'2-digit'});
 const iso=(y,m,d)=>new Date(Date.UTC(y,m-1,d)).toISOString().slice(0,10);
 const now=()=>{const p=Object.fromEntries(fmt(state.zone).formatToParts(new Date()).map(t=>[t.type,t.value]));return p.year+'-'+p.month+'-'+p.day};
 const today=()=>refDay, parts=v=>v.split('-').map(Number), weekday=v=>new Date(v+'T00:00:00Z').getUTCDay();
 const offset=(v,n)=>{const [y,m,d]=parts(v);return iso(y,m,d+n)};
 const md=v=>+v.slice(5,7)+' 月 '+(+v.slice(8))+' 日', md2=v=>+v.slice(5,7)+'/'+(+v.slice(8));
 const brand=p=>p.i?brands[p.b]?.[0]||p.b:(brands[p.brands[0]]?.[0]||'')+' · '+p.job;
 const data=v=>DayIndex.forDay(v,state.filter,today());
 let refDay=now();state.picked=refDay;
 let recent=false,returnY=0,pointer,monthTap;
 const seenDates=new Map(),dayNames='日一二三四五六',liveById=new Map(window.LIVE_DB.shows.map(s=>[s.id,s]));
 function quick(v){
   const id=[refDay,state.filter,v].join('/');
   if(seenDates.size>900)seenDates.clear();
   if(!seenDates.has(id))seenDates.set(id,data(v));
   return seenDates.get(id)
 }
 function glimpse(kind,n=7){
   const arr=[];for(let step=1;step<=n;step++){
     const date=offset(state.picked,step),info=quick(date);
     if(kind==='b'&&info.births.length)arr.push(...info.births.map(person=>({person,date})));
     if(kind==='h'&&(info.events.length||info.live.length)){arr.push({date,info});break}
   }
   return arr
 }
 function nextPerson(p){
   const found=/^(\d+)-(\d+)$/.exec(naviBirthMD(p));
   if(!found)return null;
   for(let y=+refDay.slice(0,4);y<+refDay.slice(0,4)+9;y++){
     const tmp=iso(y,+found[1],+found[2]);if(tmp>=refDay&&parts(tmp)[1]===+found[1])return tmp
   }return null
 }
 function resetSee(){state.open=state.moreB=state.moreH=state.choose=false}
 const inRange=date=>date>='2005-01-01'&&date<='2199-12-31';
 const disable=condition=>condition?' disabled':'';
 const active=(x)=>state.filter===x;
 const zoneText=()=>state.zone?'日本时间':'本地时间';
 const pref=()=>`<div class="nc-filters" role="group" aria-label="按企划筛选">${filters.map(([k,n],i)=>`<button data-cal="filter" data-k="${k}" style="--filter:${hue[i]}" aria-pressed="${active(k)}">${i?'<i></i>':''}${n}</button>`).join('')}</div>`;
 function heading(){
   return `<div class="s-section s-line nc-head"><h2>${Sky.spark('#3daeff',24)}iM@S 日历</h2><i>CALENDAR</i><div class="nc-time">${icon('clock',16)}<select aria-label="日历时区" data-zone><option value="Asia/Tokyo" ${state.zone?'selected':''}>日本时间</option><option value="" ${state.zone?'':'selected'}>本地时间</option></select>${icon('down',14)}</div><button type="button" class="nc-share" data-cal="share" aria-label="复制日历链接" title="复制日历链接">${Sky.ic('share',17)}<span>分享</span></button></div>`
 }
 function month(){
   const [year,mm,dd]=parts(state.picked),dow=weekday(iso(year,mm,1)),length=parts(iso(year,mm+1,0))[2],count=Math.ceil((length+dow)/7)*7;
   const grid=Array.from({length:count},(_,i)=>{
    const date=iso(year,mm,i+1-dow),p=quick(date),isCurrent=date===refDay,selected=date===state.picked,other=date.slice(0,7)!==state.picked.slice(0,7),fav=p.births.some(b=>favs.has(b.i));
    const birthday=p.births.length,live=p.live.length,hist=p.events.length+p.live.filter(g=>g.event&&!['Live','合作'].includes(g.event.type)).length;
    const description=[(isCurrent?'今天，':'')+md(date),birthday?p.births.map(b=>b.cn).join('、')+'生日':'',fav?'担当生日':'',live?live+' 项 Live':'',hist?hist+' 件大事':''].filter(Boolean).join('，');
    return `<button data-cal="date" data-k="${date}" class="nc-day${isCurrent?' is-now':''}${other?' nc-dim':''}" aria-label="${safe(description)}" title="${safe(description)}" aria-pressed="${selected}" ${isCurrent?'aria-current="date"':''} tabindex="${selected?0:-1}"${disable(!inRange(date))}><strong>${+date.slice(8)}${fav?'<i>'+star()+'</i>':''}</strong><span class="nc-pips">${birthday?'<i class="nc-bdmark"></i>':''}${live?'<i class="nc-lvmark"></i>':''}${hist?'<i class="nc-evmark"></i>':''}</span></button>`
   }).join('');
   const y=state.chooserYear||year;
   const picker=`<div class="nc-monthpick"><div><button data-cal="year" data-k="-1" aria-label="上一年"${disable(y<=2005)}>${icon('back',19)}</button><b>${y} 年</b><button data-cal="year" data-k="1" aria-label="下一年"${disable(y>=2199)}>${icon('next',19)}</button></div><div class="nc-monthlist">${Array.from({length:12},(_,i)=>`<button data-cal="pick" data-k="${i+1}" aria-pressed="${mm===i+1&&year===y}">${i+1} 月</button>`).join('')}</div></div>`;
   return `<div class="nc-month"><div class="nc-nav"><button class="nc-move" data-cal="move" data-k="-1" aria-label="上个月"${disable(year===2005&&mm===1)}>${icon('back',19)}</button><button class="nc-caption" data-cal="months" aria-label="选择月份" aria-expanded="${state.choose}">${year} 年 ${mm} 月 ${icon('down',15)}</button><button class="nc-move" data-cal="move" data-k="1" aria-label="下个月"${disable(year===2199&&mm===12)}>${icon('next',19)}</button><button data-cal="today" class="nc-now">回到今天</button></div>
   <div class="nc-plane">${state.choose?picker:`<div class="nc-week" aria-hidden="true">${[...dayNames].map(n=>'<span>'+n+'</span>').join('')}</div><div class="nc-days" role="group" aria-label="${year}年${mm}月">${grid}</div>`}</div>
   <div class="nc-legend"><span><i class="nc-bdmark"></i>生日</span><span><i class="nc-lvmark"></i>Live</span><span><i class="nc-evmark"></i>大事记</span><span>${star()}担当生日</span></div></div>`
 }
 function face(p){
   if(p.i)return picture(p,'small',p.art,1,false);
   return '<span class="pd-face small" style="--pc:#68a9dd">'+Directory.personImage(p)+'</span>'
 }
 function idol(p,date,future=false){
   const liked=favs.has(p.i),target=p.i?`data-id="${p.i}"`:`data-person="${safe(p.id)}"`;
   return `<div class="nc-who" style="--accent:${p.color||brands[p.b]?.[3]||'#3995ef'}">
    <button ${target} aria-label="查看${safe(p.cn)}的资料" class="nc-face" title="${safe(p.bio)}">${face(p)}<span><b>${safe(p.cn)}</b><small>${safe(brand(p))}</small></span></button>
    ${p.i?`<button data-cal="like" data-k="${p.i}" class="nc-love" aria-label="${liked?'取消收藏':'收藏'}${safe(p.cn)}" title="${liked?'取消收藏':'加为担当'}" aria-pressed="${liked}">${icon('heart',16)}</button>`:''}${future?`<button class="nc-bdate" data-cal="date" data-k="${date}" aria-label="前往${md(date)}">${md2(date)}</button>`:''}</div>`
 }
 function birthdays(info,home){
   const same=info.births.length>0;
   const upcoming=same?info.births.map(person=>({person,date:state.picked})):glimpse('b');
   let sub=same?'共 '+upcoming.length+' 位':'';
   const trunc=!same&&upcoming.length>2&&!state.moreB;
   const entries=trunc?upcoming.slice(0,2):upcoming;
   const more=(!same&&upcoming.length>2)?`<button class="nc-all" data-cal="moreB">${trunc?'共 '+upcoming.length+' 位':'收起'} ${icon('down',14)}</button>`:'';
   return `<section class="nc-birth"><div class="nc-sublabel"><span>${cake}</span><h3>${same?(home?'今日生日':'当日生日'):'近期生日'}</h3><small>${same?sub:home?'未来 7 天':'随后 7 天'}</small>${more}</div>
     ${entries.length?`<div class="nc-idols">${entries.map(o=>idol(o.person,o.date,!same)).join('')}</div>`:'<p class="nc-none">当天和接下来 7 天未收录相关生日。</p>'}</section>`
 }
 const historyLink=e=>`history/${e.date.slice(0,4)}/any/any/${e.id}`;
 const titleEvent=(t,tt)=>`<span class="nc-ett"><b>${safe(t)}</b>${tt?`<small>${safe(tt)}</small>`:''}</span>`;
 const image=(file,ic)=>file?`<img alt="" loading="lazy" src="${window.POSTERS?.[file]||safe("assets/live/"+file)}">`:`<span class="nc-fi">${icon(ic,23)}</span>`;
 const forHistory=info=>info.live.map(x=>({...x,isLive:true})).concat(info.events).sort((a,b)=>b.date.localeCompare(a.date));
 function eventCard(item,api,near){
   const live=item.isLive,first=item.shows?.[0],ev=live?item.event:item;
   const delta=Number(state.picked.slice(0,4))-Number(item.date.slice(0,4));
   const stamp=near?md2(item.date):item.date.slice(0,4);
   const when=near?item.date.slice(0,4)+' 年':delta>0?delta+' 年前':'当年';
   const dateButton=`<${near?'button data-cal="date" data-k="'+near+'"':'span'} class="nc-year"><b>${stamp}</b><small>${when}</small></${near?'button':'span'}>`;
   let inner='',links='';
   if(live){
     const day=first.sub||first.day||'',shortTitle=item.title||api.fullName(first);
     const meta=[item.shows.length>1?item.shows.length+' 场':day,ev?.place||first.v].filter(Boolean).join(' · ');
     inner=api.trigger(first,image(first.art,'live')+titleEvent(shortTitle,meta)+icon('next',16),'','nc-gohist');
     if(item.shows.length>1)links=item.shows.map(s=>api.trigger(s,safe(DayIndex.slot(s,item.shows)),'','nc-sublink')).join('');
     if(ev)links+=`<button class="nc-sublink" data-guide="${historyLink(ev)}">${['Live','合作'].includes(ev.type)?'时间线':'大事记 · '+safe(ev.title)}</button>`;
   }else{
     const symbol={游戏:'game',动画:'tv',音乐:'music',Live:'live',合作:'people',人物:'user',周年:'star'}[item.type]||'book';
     inner=`<button data-guide="${historyLink(item)}" class="nc-gohist">${image(null,symbol)}${titleEvent(item.title,[item.type,item.subtitle].filter(Boolean).join(' · '))}${icon('next',16)}</button>`;
   }
   return `<div class="nc-event ${live?'nc-live':'nc-past'}">${dateButton}<div>${inner}${links?`<div class="nc-links">${links}</div>`:''}</div></div>`
 }
 function memories(info,api,home){
   const list=forHistory(info),same=list.length>0,near=same?null:glimpse('h')[0],items=near?forHistory(near.info):list,limit=same?2:1,cut=!state.moreH&&items.length>limit;
   const more=items.length>limit?`<button class="nc-all" data-cal="moreH">${cut?'全部 '+items.length+' 项':'收起'} ${icon('down',14)}</button>`:'';
   const label=same?(home?'那年今天':'那年这一天'):'近期纪念日';
   return `<section class="nc-history"><div class="nc-sublabel"><span>${Sky.ic('timeline',21)}</span><h3>${label}</h3>${!same?'<small>'+(home?'未来 7 天':'随后 7 天')+'</small>':''}${more}</div>
     ${items.length?(cut?items.slice(0,limit):items).map(it=>eventCard(it,api,near?.date)).join(''):'<p class="nc-none">当天和接下来 7 天未收录相关事件。</p>'}</section>`
 }


 function music(api,home){
   const song=DayIndex.song(state.picked,state.filter,refDay);if(!song)return '';
   const rec=window.DISCS.tracks[song.record],s=liveById.get(song.show),r=s?.tracks[song.row];
   const key=rec?api.songKey(rec[0],rec[4]):r?.key||api.songKey(song.name);
   const doc=api.music.get(key),row=rec?doc?.records.concat(doc.games).find(t=>t.row===song.record):r?{s,r,j:song.row}:null;
   const singers=song.ids.filter(i=>people.has(i)).map(i=>people.get(i));
   const line=singers.slice(0,4).map(p=>p.cn).join('、')+(singers.length>4?' 等 '+singers.length+' 人':'');
   const body=`<span class="nc-disc">${Sky.ic('song',22)}</span><span class="nc-ett"><b>${safe(song.name)}</b><small>${safe(line)}</small></span><span class="nc-singers">${singers.slice(0,3).map(face).join('')}</span>${icon('next',16)}`;
   return `<section class="nc-music"><div class="nc-sublabel"><span>${Sky.ic('song',20)}</span><h3>${home?'今日歌曲':'当日歌曲'}</h3><small>${safe(song.reason)}</small></div>${api.songButton(key,body,'nc-songline',row)}</section>`
 }
 function detail(api){
   const d=state.picked,info=quick(d),isHome=d===refDay;
   return `<div class="nc-detail" aria-live="polite"><div class="nc-when"><h3>${md(d)}</h3><span>星期${dayNames[weekday(d)]}</span>${isHome?'<b>今天</b>':''}<button class="nc-mini" aria-label="前一天"${disable(!inRange(offset(d,-1)))} data-cal="step" data-k="-1">${icon('back',17)}</button><button class="nc-mini" aria-label="后一天"${disable(!inRange(offset(d,1)))} data-cal="step" data-k="1">${icon('next',17)}</button></div>
    ${birthdays(info,isHome)}${memories(info,api,isHome)}${music(api,isHome)}</div>`
 }
 function faves(api){
  const list=[...favs].filter(i=>people.has(i)).map(i=>{const p=people.get(i),d=nextPerson(p);return {p,d}}).sort((a,b)=>(a.d||'9999').localeCompare(b.d||'9999'));
  const caption=a=>!a.d?'生日未公开':a.d===refDay?'今天生日':md(a.d)+' · '+Math.round((Date.parse(a.d)-Date.parse(refDay))/86400000)+' 天后';
  const showList=LIVE_DB.shows.filter(s=>s.d<=refDay&&s.cast.some(i=>favs.has(i))).slice(0,3);
  return `<section class="nc-faves"><div class="nc-fline"><span>${icon('heart',23)}</span><h3>我的担当</h3>
   ${list.length?'':'<p>在生日名单里点亮爱心，就能在这里查看担当的生日和近期演出。</p>'}
   <button data-page="favs" class="nc-viewf">我的收藏 ${icon('next',15)}</button></div>
   ${list.length?`<div class="nc-liked">${list.slice(0,state.open?list.length:5).map(a=>`<div><button data-id="${a.p.i}">${face(a.p)}${safe(a.p.cn)}</button>${a.d?`<button data-cal="favday" data-k="${a.d}">${caption(a)}</button>`:`<small>${caption(a)}</small>`}</div>`).join('')}${list.length>5?`<button data-cal="moreF" class="nc-viewf">${state.open?'收起':'全部 '+list.length+' 位'}</button>`:''}</div>`:''}
   ${showList.length?`<div class="nc-recent"><b>近期演出</b>${showList.map(s=>api.trigger(s,'<time>'+s.d.replaceAll('-','.')+'</time><span>'+safe(api.fullName(s))+'　'+safe(s.day)+'</span>'+icon('next',15),'','nc-fshow')).join('')}</div>`:''}</section>`
 }
 function render(api){
    return `<div id="navi-cal" class="nc" aria-label="iM@S 日历">${heading()}${pref()}<div class="nc-grid">${month()}${detail(api)}</div>${faves(api)}</div>`
 }
 function redraw(focus=false){
   const el=document.getElementById('ng-daily');if(!el)return;
   const old=document.activeElement, q=old&&old.closest?.('[data-cal]'), f=q&&q.dataset,scroll=el.querySelector('.nc-filters')?.scrollLeft||0;
   el.innerHTML=render(Live.network);
   const group=el.querySelector('.nc-filters');group.scrollLeft=scroll;
   let target=focus?el.querySelector('.nc-day[aria-pressed=true]'):f?[...el.querySelectorAll('[data-cal]')].find(a=>a.dataset.cal===f.cal&&a.dataset.k===f.k):null;
   if(old?.matches('[data-zone]'))target=el.querySelector('[data-zone]');
   if(target)target.focus({preventScroll:true});
   if(target?.matches('[data-cal=filter]')){const a=group.getBoundingClientRect(),b=target.getBoundingClientRect();if(b.right>a.right||b.left<a.left)group.scrollLeft+=b.left-a.left-(a.width-b.width)/2}
   window.NaviHistory?.queue()
 }
 function selectDay(isoDay,focus=false){if(!inRange(isoDay))return;state.picked=isoDay;state.follow=isoDay===refDay;resetSee();redraw(focus)}
 function monthTo(y,m,focus=false){
   const ym=parts(iso(y,m,1)),d=Math.min(parts(state.picked)[2],parts(iso(ym[0],ym[1]+1,0))[2]);
   if(ym[0]<2005||ym[0]>2199)return;
   selectDay(iso(ym[0],ym[1],d),focus)
 }
 function changeMonth(n,focus=false){const [y,m]=parts(state.picked);monthTo(y,m+n,focus)}
 function scrollCal(){document.querySelector('#navi-cal')?.scrollIntoView({behavior:'instant',block:'start'})}
 function handle(el){
   const {cal,k}=el.dataset;
   switch(cal){
    case 'share':return skyAction('copy',el);
    case 'like':like(+k);return;
    case 'filter':state.filter=k;resetSee();redraw();return;
    case 'date':selectDay(k);return;
    case 'favday':state.filter='all';selectDay(k);scrollCal();return;
    case 'step':selectDay(offset(state.picked,+k));return;
    case 'months':state.chooserYear=+state.picked.slice(0,4);state.choose=!state.choose;redraw();return;
    case 'move':changeMonth(+k);return;
    case 'pick':monthTo(state.chooserYear,+k,true);return;
    case 'year':state.chooserYear=Math.min(2199,Math.max(2005,state.chooserYear+(+k)));redraw();return;
    case 'today':refDay=now();selectDay(refDay);return;
    case 'moreB':state.moreB=!state.moreB;break;
    case 'moreH':state.moreH=!state.moreH;break;
    case 'moreF':state.open=!state.open;break
   }
   redraw()
 }
 function refresh(force){
   const next=now();if(refDay===next&&!force)return;
   if(refDay!==next){refDay=next;seenDates.clear();if(state.follow){state.picked=next;resetSee()}}
   redraw()
 }
 function beforeDay(){
   let t=new Date();setTimeout(()=>{refresh(false);beforeDay()},(60-t.getSeconds())*1000-t.getMilliseconds()+70)
 }
 function wire(){
  document.addEventListener('click',e=>{
    if(document.querySelector('#navi-cal')&&!modal.open){
      recent=!!e.target.closest?.('#navi-cal');
      if(recent)returnY=window.scrollY;
    }
    const b=e.target.closest?.('[data-cal]');if(b){
      e.stopImmediatePropagation();e.preventDefault();handle(b)
    }
  },true);
  document.addEventListener('keydown',e=>{
    if(!modal.open&&document.querySelector('.nc-monthpick')&&state.choose&&e.key==='Escape'){state.choose=false;redraw();return}
    if(!e.target.matches('.nc-day'))return;
    const keymap={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
    if(e.key in keymap){e.preventDefault();selectDay(offset(state.picked,keymap[e.key]),true)}
    if(['PageDown','PageUp'].includes(e.key)){e.preventDefault();changeMonth(e.key==='PageDown'?1:-1,true)}
  });
  document.addEventListener('change',e=>{if(e.target.matches('[data-zone]')){state.zone=e.target.value;try{localStorage.setItem(zoneKey,state.zone||'local')}catch{}refresh(true)}});
  document.addEventListener('touchstart',e=>{
    const t=e.touches.length===1?e.touches[0]:null;
    pointer=t&&e.target.closest('.nc-days')?t:null;
    const b=e.target.closest('.nc-move:not(:disabled)');
    monthTap=t&&b?{t,b}:null
  },{passive:true});
  document.addEventListener('touchcancel',()=>{pointer=monthTap=null});
  document.addEventListener('touchend',e=>{
    const start=pointer,nav=monthTap,a=e.changedTouches[0];
    pointer=monthTap=null;
    // A browser may discard the first simulated mouse click after a horizontal swipe.
    // Activate a stationary arrow tap once, without intercepting pans or long drags.
    if(nav&&e.cancelable&&Math.hypot(a.clientX-nav.t.clientX,a.clientY-nav.t.clientY)<10){
      e.preventDefault();nav.b.click();return
    }
    if(!start)return;
    const dx=a.clientX-start.clientX,dy=a.clientY-start.clientY;
    if(Math.abs(dx)>47&&Math.abs(dx)>Math.abs(dy)*1.6){
      if(e.cancelable)e.preventDefault();
      changeMonth(dx>0?-1:1)
    }
  },{passive:false});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(false)});
  window.addEventListener('focus',()=>refresh(false));window.addEventListener('pageshow',()=>refresh(false));beforeDay();
 }
 // Only public selections belong in a link. Never share favourites or scroll state.
 function shareHash(explicit=false){
   const box=document.getElementById('navi-cal')?.getBoundingClientRect();
   if(!box||!box.height||(!explicit&&(box.top>innerHeight*.55||box.bottom<100)))return '';
   return '#guide/calendar?'+new URLSearchParams({date:state.picked,brand:state.filter,zone:state.zone?'jst':'local'})
 }
 function jump(addressHash=''){
   if(addressHash.startsWith('#guide/calendar?')){
     const params=new URLSearchParams(addressHash.split('?')[1]),date=params.get('date')||'';
     if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&inRange(date)&&iso(...parts(date))===date){
       const zone=params.get('zone');
       if(zone==='jst'||zone==='local')state.zone=zone==='jst'?'Asia/Tokyo':'';
       state.filter=filters.find(([id])=>id===params.get('brand'))?.[0]||'all';
       refDay=now();state.follow=false;state.picked=date;
       recent=false;returnY=0;resetSee();redraw();
     }
   }
   const returning=recent&&!addressHash&&!!document.querySelector('.nc-return');
   if(!document.getElementById('navi-cal'))Guide.go('map',true);
   if(returning&&returnY>0){
     window.scrollTo({top:returnY,behavior:'instant'});NaviHistory.save();return
   }
   const target=document.getElementById('navi-cal'),address=location.href;
   requestAnimationFrame(()=>{
     if(location.href!==address||!target?.isConnected)return;
     scrollCal();
     // A refresh may capture the entry before the throttled scroll handler.
     NaviHistory.save()
   })
 }
 function restore(s){
   if(!filters.some(([key])=>key===s.filter)||!/^\d{4}-\d{2}-\d{2}$/.test(s.picked)||
      s.picked<'2005-01-01'||s.picked>'2199-12-31'||iso(...parts(s.picked))!==s.picked)return;
   for(const key of ['open','moreB','moreH','choose','follow'])state[key]=!!s[key];
   if(s.zone==='Asia/Tokyo'||s.zone==='')state.zone=s.zone;
   state.filter=s.filter;state.chooserYear=Number.isInteger(s.chooserYear)?s.chooserYear:null;
   recent=!!s.recent;returnY=Number(s.returnY)||0;refDay=now();state.picked=state.follow?refDay:s.picked;
 }
 return {render,wire,jump,shareHash,get recent(){return recent},snapshot(){return {...state,recent,returnY}},restore}
}
