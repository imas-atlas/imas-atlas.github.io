'use strict';
function createLive(data){
 const shows=data.shows,guest=data.guests, index=new Map(), events=new Map(),songs=new Map(), entries=new Map(), refs=new Map();
 const rowById=new Map(), original=new Map();
 const meta={mix:['联合 Live','#725de4'],...Object.fromEntries(Object.entries(brands).map(([k,v])=>[k,[v[0],v[3]]])),ot:['其他企划','#49648a']};
 const dest=$('#list'), esc=safe, when=s=>s.d.replaceAll('-','.'), btn=(cmd,body,params='',css='')=>`<button type="button" class="${css}" data-l="${cmd}" ${params}>${body}</button>`;
 const txt=s=>norm(s).replace(/[▽▼★☆♥♡♬♪✩～〜~「」“”{}.,，?？:：()/／\\\[\]]/g,'');
 const songKey=s=>txt(s.replace(/\s*[(（](?:M@STER VERSION|GAME VERSION|short ver\.?|short version|フルver\.?|LIVE VERSION)[）)]/ig,''));
 const name=i=>people.get(i)?.cn||guest[i]?.[0]||'特别嘉宾';
 const actor=(i,s)=>s.cv?.[i]||people.get(i)?.cv||guest[i]?.[1]||'';
 const count=i=>(entries.get(i)||[]).length;
 const listYear=s=>s.d.slice(0,4);
 const yr=Array.from(new Set(shows.map(listYear)));
 const alias=s=>s.id.startsWith('shinycolors_refrac')?'pj7 闪彩 重组':s.g.startsWith('moiw')?'MOIW'+listYear(s)+' 合同':s.id.includes('shanghai')?'上海':s.id.startsWith('million6th092')?'ssa追加':'';
 const title=s=>s.n.replace(/^THE IDOLM@STER\s*/i,'').replace(/^(SHINY COLORS|MILLION LIVE!|CINDERELLA GIRLS|SideM|学園アイドルマスター)\s+/i,'').replace(/\s*\[DAY\d\]$/i,'').replace(/\s*\d日目$/,'').trim()||s.n;
 const fullName=s=>s.sub||title(s);
 function add(m,k,v){if(!m.has(k))m.set(k,[]);m.get(k).push(v)}
 for(const p of idols){
  for(const r of songIndex.get(p.i)){
   const k=songKey(r.name);
   if(!k)continue;
   if(!original.has(k))original.set(k,[]);
   let ar=original.get(k);
   if(!ar.some(x=>x.ids===r.ids||x.ids.join()===r.ids.join()))ar.push(r)
  }
 }
 for(const s of shows){
  index.set(s.id,s);add(events,s.g,s);
  s.search=txt([s.n,s.day,s.v,s.d,s.sub,s.alias,alias(s),meta[s.b][0],s.g].join(' '));
  for(const i of s.cast)add(entries,i,s);
  if(s.visual) s.search+=txt(Object.keys(s.visual).map(i=>name(+i)).join(' '));
  s.tracks.forEach((r,j)=>{
   const k=songKey(r[1]);r.key=k;
   const rec={r,j,s};add(songs,k,rec);rowById.set(s.id+':'+j,rec);
   for(const i of r[2])add(refs,i,rec)
  })
 }
 const byDay=(x,y)=>x.d.localeCompare(y.d)||(Number(x.id.split('~')[1])-Number(y.id.split('~')[1]))||x.day.localeCompare(y.day,'zh-Hans-CN',{numeric:true});
 for(const a of events.values())a.sort(byDay);
 let route='home',selected='',active=false,focusRow='',mode='all',category='',year='',limit=18,scope='all',peoplePick=[],joint='both',historyMode='',opened=[],stack=[],backProfile=null,highlight=null;
 let personal={}, timer=null,tick=0,running=false,anchor=0,now=0,last=-1,clockError='',spotlight=0;
 const tagName=(s)=>`<span class="lv-brand" style="--accent:${meta[s.b][1]}">${meta[s.b][0]}</span>`;
 const details=(s)=>`${when(s)}　${esc(s.day)}`;
 const trigger=(s,body,j='',cls='')=>btn('show',body,`data-show="${s.id}" data-j="${j}"`,cls);
 const songButton=(k,body,cls='')=>btn('song',body,`data-key="${esc(k)}"`,cls);
 const named=i=>people.has(i);
 function mug(i){
  const p=people.get(i);
  return p?picture(p,'small',p.art,1,false):`<span class="lv-guest" aria-hidden="true">${esc(name(i).slice(0,1))}</span>`;
 }
 function person(i,s,detail=true){
  let label=`${mug(i)}<span>${esc(name(i))}${s.pre?.includes(i)?'<em>预录</em>':''}${detail&&actor(i,s)?`<small>${esc(actor(i,s))}</small>`:''}</span>`;
  if(i===-1)return `<button class="lv-person" data-l="twins">${label}</button>`;
  return named(i)?`<button data-id="${i}" class="lv-person" aria-label="查看${esc(name(i))}">${label}</button>`:`<span class="lv-person">${label}</span>`;
 }
 const castList=(ids,s,large=false)=>`<div class="lv-people ${large?'lv-big':''}">${ids.map(i=>person(i,s)).join('')}</div>`;
 const faces=(ids,n=5)=>`<span class="lv-faces">${ids.slice(0,n).map(mug).join('')}${ids.length>n?`<small>+${ids.length-n}</small>`:''}</span>`;
 function isFull(r,s){return r[3]==='全员'||(s.cast.length>=9&&r[2].length===s.cast.length)}
 const flag=(r,s)=>r[5]?'名单待核':isFull(r,s)?'全员':!r[2].length?'见署名':r[2].length===1?'独唱':new Set(r[2].map(i=>people.get(i)?.b).filter(Boolean)).size>1?'跨企划':'合唱';
 const options=[['all','全部'],['less','隐藏全员曲'],['solo','独唱'],['small','小组合唱'],['cross','跨企划'],['mix','特别合作']];
 function test(r,s,m){
  const ids=r[2],k=flag(r,s);
  if(m==='all')return true;
  if(m==='less')return !isFull(r,s);
  if(m==='solo')return k==='独唱';
  if(m==='small')return !r[5]&&ids.length>1&&ids.length<=8&&!isFull(r,s);
  if(m==='cross')return k==='跨企划';
  if(m==='mix')return !r[5]&&ids.length>1&&!isFull(r,s)&&(k==='跨企划'||(original.has(r.key)&&!original.get(r.key).some(x=>!x.guests?.length&&same(x.ids,ids))));
  return true
 }
 const same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
 const cover=(s,large=false)=>s.art?`<img alt="" loading="${large?'eager':'lazy'}" src="${window.POSTERS?.[s.art]||'assets/live/'+s.art}">`:`<span class="lv-fallback">${icon('live',38)}${esc(meta[s.b][0])} <strong>${listYear(s)}</strong></span>`;
 const empty=(t,sub='')=>`<div class="lv-empty">${icon('music',24)}<strong>${esc(t)}</strong><p>${esc(sub)}</p></div>`;
 const chips=(opts,act,on)=>`<div class="lv-chips">${opts.map(([k,n])=>btn(act,esc(n),`data-val="${k}" aria-pressed="${k===on}"`)).join('')}</div>`;
 const yearSelect=(sel,field='year',a=yr)=>`<select data-lsel="${field}" aria-label="筛选年份"><option value="">全部年份</option>${a.map(y=>`<option ${sel===y?'selected':''}>${y}</option>`).join('')}</select>`;
 const up=()=>btn('up',icon('back',16)+(stack.length?'返回上一页':backProfile?'返回人物卡':'Live 档案馆'),'','lv-back');
 const path=()=>route==='home'?(scope==='joint'?'#live/joint/'+peoplePick.join(',')+'/'+joint+'/'+mode:'#live'):'#live/'+route+'/'+encodeURIComponent(selected)+(route==='stage'?'/'+spotlight:route==='show'&&focusRow!==''?'/'+focusRow:'');
 function address(){
  try{history.replaceState(null,'',location.pathname+location.search+path())}catch{}
 }
 function restore(){
  if(typeof location==='undefined'||!location.hash.startsWith('#live'))return;
  page='live';const parts=location.hash.split('/');
  let k;try{k=decodeURIComponent(parts[2]||'')}catch{return}
  if(parts[1]==='idol'&&people.has(+k)){
   requestAnimationFrame(()=>{if(page==='live')profile(+k,true,'live')})
  }
  if(parts[1]==='joint'){
   scope='joint';peoplePick=uniqIds(k.split(',').map(Number).filter(i=>people.has(i)||i===-1));
   joint=['sing','disc'].includes(parts[3])?parts[3]:'both';mode=options.some(i=>i[0]===parts[4])?parts[4]:'all'
  }
  if(parts[1]==='stage'&&index.has(k)){route='stage';selected=k;spotlight=index.get(k).tracks[+parts[3]]?+parts[3]:0;clockError='';now=0;last=-1}
  if(parts[1]==='show'&&index.has(k)){route='show';selected=k;if(index.get(k).tracks[+parts[3]])focusRow=+parts[3]}
  if(parts[1]==='song'&&songs.has(songKey(k))){route='song';selected=songKey(k)}
 }
 function stop(){clearInterval(timer);running=false;timer=null}
 function clearRoute(){
  stop();selected='';route='home';stack=[];limit=18;mode='all';focusRow='';historyMode='';highlight=null;opened=[];backProfile=null
 }
 function reset(){clearRoute();year='';category='';scope='all';peoplePick=[];joint='both'}
 function leave(){reset();active=false;try{if(location.hash.startsWith('#live'))history.replaceState(null,'',location.pathname+location.search)}catch{}}
 function run(to,k='',j='',replace=false){
  stop();
  if(modal.open){
   if(dmode==='detail')backProfile=[cur,activePane,modal.scrollTop,Array.from(modal.querySelectorAll('details')).map(t=>t.open),detailList,page==='live'?Math.min(19,stack.length):0,page,kw,window.scrollY,[...trail]];
   hide()
  }
  if(page==='live'&&!replace)stack.push({route,selected,focusRow,mode,historyMode,limit,kw,y:window.scrollY,opened:[...opened],expanded:[...dest.querySelectorAll('details')].map(d=>d.open)});
  if(stack.length>20)stack.shift();
  page='live';kw=search.value='';selected=k;route=to;focusRow=j;mode='all';historyMode='';limit=24;opened=[];
  if(to==='stage'){now=0;anchor=0;tick=0;last=-1;clockError='';spotlight=Number(j)||0}
  all();pageTop();
  if(to==='show'&&j!=='')scrollTrack()
 }
 function scrollTrack(){requestAnimationFrame(()=>dest.querySelector('[data-track="'+focusRow+'"]')?.scrollIntoView({block:'center'}))}
 function goUp(){
  stop();const p=stack.pop();
  if(p){({route,selected,focusRow,mode,historyMode,limit,kw,opened}=p);search.value=kw;all();dest.querySelectorAll('details').forEach((d,i)=>d.open=!!p.expanded[i]);window.scrollTo(0,p.y)}
  else if(route!=='home'){route='home';mode='all';selected='';focusRow='';all();pageTop()}
  if(backProfile&&backProfile[5]===stack.length&&(!p||backProfile[6]==='live')){
   const [id,tab,y,ds,list,,origin,query,scroll,older]=backProfile;backProfile=null;
   if(origin!=='live'){page=origin;kw=search.value=query;all();window.scrollTo(0,scroll)}
   detailList=list;trail=older;profile(id,false,tab);modal.querySelectorAll('details').forEach((d,i)=>d.open=!!ds[i]);modal.scrollTop=y}
 }
 function filterIds(q){
  if(!q)return [];
  const exact=idols.filter(p=>direct.get(p.i).includes(q)||norm(p.cv)===q);
  return (exact.length?exact:idols.filter(p=>[p.cn,p.jp,p.roman,p.en,p.cv,p.yomi,...p.nickC,...p.nickJ,...p.terms].some(w=>w&&norm(w).includes(q)))).map(p=>p.i);
 }
 function link(name){
  let k=songKey(name);return songs.has(k)?songButton(k,icon('live',15)+'Live · '+songs.get(k).length,'lv-jump'):''
 }
 function searchHints(q){
  const k=songKey(q);
  if(songs.has(k))return `<div class="lv-hits">${songButton(k,icon('live',17)+esc(songs.get(k)[0].r[1])+' · '+songs.get(k).length+' 条 Live 演唱记录 '+icon('next',14))}</div>`;
  if(k.length<3)return '';
  const sample=shows.find(s=>s.search.includes(k));
  return sample?`<div class="lv-hits">${btn('find','在 Live 档案馆搜索「'+esc(q)+'」'+icon('next',14))}</div>`:''
 }
 function archiveCard(a){
  const s=a[0],badges=a.map(x=>`<i>${esc(x.day)}</i>`),sameDate=a.every(z=>z.d===s.d),how=uniqIds(a.flatMap(e=>e.cast)).length;
  return trigger(s,`<span class="lv-image">${cover(s)}</span><span class="lv-card-info"><span class="lv-pair">${tagName(s)}<small>${when(s)}${sameDate?'':' – '+when(a.at(-1)).slice(5)}</small></span><strong>${esc(a.length>1?title(s).replace(/DAY\s*\d.*$/i,'').trim()||title(s):fullName(s))}</strong><span class="lv-loc">${new Set(a.map(t=>t.v)).size>1?'多地巡演':esc(s.v)} · ${how} 位</span><span class="lv-pair"><span class="lv-days">${a.length<=3?badges.join(''):a.length+' 个场次'}</span>${icon('next',16)}</span></span>`,'','lv-card')
 }
 const uniqIds=a=>[...new Set(a)];
 function shortlist(){
  const q=txt(kw),ids=filterIds(norm(kw));
  const filtered=shows.filter(s=>(!category||s.b===category)&&(!year||listYear(s)===year));
  const hits=filtered.filter(s=>!q||s.search.includes(q)||s.cast.some(i=>ids.includes(i)||txt(actor(i,s)).includes(q))||ids.some(i=>s.visual?.[i])||s.tracks.some(r=>r.key.includes(q)));
  const groups=new Map();for(const s of hits)add(groups,s.g,s);
  const lists=[...groups.values()].map(a=>a.sort(byDay));
  const sh=q?[...songs].filter(([k,v])=>k.includes(q)&&v.some(t=>filtered.includes(t.s))).sort(([u],[v])=>u.length-v.length):[];
  const nav=chips([['','全部'],...Object.entries(meta).map(([k,v])=>[k,v[0]])],'brand',category);
  return `<div class="lv-filters">${nav}${yearSelect(year)}</div>
  ${sh.length?`<div class="lv-hits">${sh.slice(0,7).map(([k,v])=>songButton(k,icon('music',16)+esc(v[0].r[1])+' · '+v.length)).join('')}</div>`:''}
  <div class="lv-pair lv-count"><strong>${kw?'搜索结果':'公演一览'}</strong><span>${lists.length} 组公演 · ${hits.length} 个场次</span></div>
  ${lists.length?`<div class="lv-grid">${lists.slice(0,limit).map(archiveCard).join('')}</div>`:empty('没有找到匹配的公演','试试清空年份或更换关键词。')}
  ${more(lists.length)}`
 }
 function more(n){return n>limit?btn('more',`加载更多 · 还有 ${n-limit} 项 ${icon('down',14)}`,'','lv-more'):''}
 function home(){
  const hero=index.get('shinycolors_refrac7ions_sb~0')||shows[0];
  return `${backProfile?up():''}<section class="lv-hero">
   <div><div class="lv-kicker">${icon('live',20)} LIVE ARCHIVE</div><h1>Live 档案馆</h1>
    <p>${shows.length} 个场次 <b>·</b> ${rowById.size.toLocaleString('en-US')} 条曲目记录</p>
    <div class="lv-trends">${trigger(hero,'PJ7 · 看两天阵容 '+icon('next',14))}${songButton(songKey('ラスト・アクトレス'),'ラスト・アクトレス '+icon('next',14))}</div>
   </div>
   ${trigger(hero,cover(hero,true),'','lv-feature')}</section>
   <div class="lv-pair lv-bar">${chips([['all','全部公演'],['joint','一起唱过什么'],['fav','我的担当']],'scope',scope)}
   ${btn('info','收录说明','','lv-note-btn')}</div>
   ${scope==='all'?shortlist():partners()}`
 }

 function rosterText(t){
  const guestNames=t.guests||[];
  return castList(t.ids,{})+(guestNames.length?`<p class="lv-muted">另有 ${guestNames.map(esc).join('、')}</p>`:'')
 }
 const songCount=t=>t.ids.length+(t.guests?.length||0);
 function discInfo(t,showRoster=false){
  const dataRow=data.recordings?.[t.name],s=index.get(dataRow?.show);
  const j=s?s.tracks.findIndex(r=>r.key===songKey(t.name)):-1;
  const body=showRoster?`<details class="lv-disc-singers"><summary>查看 ${songCount(t)} 人阵容 ${icon('down',14)}</summary>${rosterText(t)}</details>`:'';
  return `${dataRow?`<p class="lv-disctext">${esc(dataRow.text)}</p>`:''}${body}
   ${j<0?'':`<div class="lv-acts">${trigger(s,'看 '+when(s)+' · '+s.day+' 第 '+s.tracks[j][0]+' 首 '+icon('next',14),j)}</div>`}`
 }
 function recordingList(titles){
  return `<section class="lv-box lv-discs"><h2>共同录音 <small>${titles.length}</small></h2>
   <p class="lv-muted">仅统计所选人物都参与的同一版录音。</p>
   ${titles.map(t=>`<article><h3>${esc(t.name)}</h3><div class="lv-disc-meta">${esc(t.unitName)} · ${songCount(t)} 人</div>
   ${discInfo(t,true)}${link(t.name)}</article>`).join('')}</section>`;
 }
 function stageLabel(s,i){
  return s.pre?.includes(i)?'预录':s.format==='xr'?'角色舞台':s.format==='stage'?'现场':''
 }
 function partners(){
  const favorite=scope==='fav',ids=favorite?[...favs]:peoplePick;
  if(favorite&&!ids.length)return empty('还没有收藏的担当','在人物卡上点爱心，这里就会汇总出演场次和曲目。');
  const pset=new Set(ids),overlap=x=>x.filter(i=>pset.has(i)),showsFound=shows.filter(s=>favorite?overlap(s.cast).length:ids.length&&ids.every(i=>s.cast.includes(i)));
  if(favorite)showsFound.sort((a,b)=>overlap(b.cast).length-overlap(a.cast).length);
  const allRows=showsFound.flatMap(s=>s.tracks.map((r,j)=>({r,j,s}))).filter(({r})=>favorite?overlap(r[2]).length:ids.every(i=>r[2].includes(i)));
  const rows=allRows.filter(({r,s})=>test(r,s,mode)),first=allRows.at(-1),common=ids.length>=2&&!favorite?units.filter(u=>ids.every(i=>u.members.includes(i))):[];
  const discs=!favorite&&ids.length>=2?(songIndex.get(ids[0])||[]).filter(t=>ids.every(i=>t.ids.includes(i))):[];
  const selectedTab=!discs.length&&joint==='disc'?'sing':joint;
  const summary=!favorite&&ids.length>=2&&!allRows.length?`<p class="lv-notice">${showsFound.length?'已查到同场出演，暂未查到同一曲目合唱。':'已收录的 Live 中，暂未查到同场出演或合唱。'}${discs.length?`<b>${discs.length===1?'共同录音 · '+esc(discs[0].name):'有 '+discs.length+' 首共同录音'}</b>`:''}</p>`:'';
  return `<section class="lv-box">
  <h2>${favorite?'担当的演出':'查询共同舞台'}</h2>
  <p class="lv-muted">${favorite?'按同场担当人数排序，点人物可查看个人演唱记录。':'选择两位或更多角色，分别查同场、同曲和共同录音。'}</p>
  <div class="lv-picks">${ids.map(i=>btn(favorite?'favperson':'drop',mug(i)+`<span>${esc(name(i))}<small>${count(i)} 场</small></span>`+icon(favorite?'next':'x',15),`data-i="${i}"`)).join('')}</div>
  ${favorite?'':`<div class="lv-searchrow"><input id="lv-find" placeholder="输入角色名、别称或声优名" aria-label="选择同台人物" autocomplete="off">${btn('duo','甜花 × 冬优子')}${btn('tsv','TSV')}${btn('sisters','琴叶 × 大崎姐妹')}</div><div id="lv-suggestions"></div>`}
  ${common.length?`<div class="chips">${common.map(g=>`<button data-unit="${g.id}">${esc(tag(g))} ${icon('next',13)}</button>`).join('')}</div>`:''}
  ${first&&!favorite&&ids.length>=2?`<p class="lv-found">已收录的最早 Live 合唱　${trigger(first.s,when(first.s)+' · '+esc(first.r[1]),first.j)}</p>`:''}
  ${summary}</section>
  ${!favorite&&ids.length<2&&!ids.includes(-1)?empty('选两位或更多角色试试','可以直接使用上方的组合示例。'):`
  ${chips([['both',(favorite?'出演场次':'同场出演')+' '+showsFound.length],['sing',(favorite?'演唱曲目':'Live 合唱')+' '+allRows.length],...(discs.length?[['disc','共同录音 '+discs.length]]:[])],'joint',selectedTab)}
  ${selectedTab==='disc'?recordingList(discs):selectedTab==='both'?`<div class="lv-stack">${showsFound.slice(0,limit).map(s=>`<div class="lv-line">${trigger(s,`<span><small>${details(s)}　${esc(meta[s.b][0])}${s.format==='xr'?' · 角色舞台':s.format==='recorded'?' · 预录':''}</small><strong>${esc(fullName(s))}</strong></span>${icon('next',17)}`)}${castList(overlap(s.cast),s)}</div>`).join('')}</div>${more(showsFound.length)}`:!allRows.length&&!favorite?'':`${chips(options,'mode',mode)}${rowList(rows)}`}`}`;
 }


 function sources(s){
  const related=s.tracks.flatMap(t=>{
   const rec=data.recordings?.[t[1]];
   if(!rec)return [];
   const recording=db.tracks.find(r=>r[0]===t[1]);
   return [[rec.url,rec.title+'剧情资料'],[recording?.[3],'唱片演唱名单']]
  });
  const links=[[s.source||'https://imas-db.jp/song/event/'+s.f,s.source?'歌单出处':'アイマスDB · 场次与歌单'],[s.site,'公演资料'],...(s.proof||[]).map(a=>[a[0],(a[1]?'曲目对照 · ':'补充资料 · ')+a[0].split('/')[2]]),...related,[data.art[s.art],'主视觉出处']];
  const seen=new Set();
  return `<details class="lv-sources"><summary>资料出处与收录口径 ${icon('down',14)}</summary>
  <p>${s.proof?.length?'下方附有本场的补充资料，部分只覆盖特定曲目或出演信息。':'本场暂无附加的曲目对照资料。'}按本场署名和曲序整理。全员及组合曲按当场名单展开。部分声优曾更名，个人卡显示当前名鉴，场内保留资料所列名义。蓝光分轨、MC 和现场曲序可能不同。</p>
  <div class="chips">${links.filter(([u])=>u&&/^https?:\/\//.test(u)&&!seen.has(u)&&seen.add(u)).map(([u,t])=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} ${icon('out',12)}</a>`).join('')}</div></details>`
 }
 function lvTrack(s,j,context='show',expanded=false){
  const r=s.tracks[j], [num,n,ids,label,note,warning]=r,all=isFull(r,s);
  const co=label&&label!=='全员'?esc(label)+' · ':'';
  const mark=ids.some(i=>s.pre?.includes(i));
  const small=`${co}${ids.length?(warning?'已确认 ':'')+ids.length+' 人':'未拆分个人'}${mark?' · 含预录':''}${note?' · '+esc(note):''}`;
  return `<details class="lv-track" data-track="${j}" ${expanded?'open':''}>
    <summary><span class="lv-no">${esc(String(num).padStart(2,'0'))}</span><span class="lv-tname"><strong>${esc(n)}</strong><small>${small}</small></span><span class="lv-kind ${all?'many':ids.length===1?'one':''}">${flag(r,s)}</span>${icon('down',15)}</summary>
    <div class="lv-credit">${warning?`<p class="lv-warn">${esc(warning)}</p>`:''}
    ${ids.length?castList(ids,s):'<p class="lv-muted">本条保留演出署名，暂不计入个人演唱。</p>'}
    <div class="lv-acts">${context!=='song'?songButton(r.key,icon('live',15)+'历次演唱 · '+(songs.get(r.key)?.length||1)):''}
    ${context!=='show'?trigger(s,'本场完整歌单 '+icon('next',14),j):btn('stage',icon('play',14)+'从这里认人',`data-j="${j}"`)}</div></div>
  </details>`;
 }
 function showPage(){
  const s=index.get(selected),days=events.get(s.g),rows=s.tracks.map((r,j)=>({r,j})).filter(({r})=>test(r,s,mode));
  const spot=s.note||s.tracks.filter(r=>r[4]?.includes('新曲')).map(r=>'新曲《'+r[1]+'》').slice(0,3).join(' · ');
  return `${up()}<section class="lv-event"><div class="lv-poster">${cover(s,true)}</div><div class="lv-head">
    <div class="lv-date">${tagName(s)} ${details(s)}</div>
    <h1>${esc(s.n)}${s.sub?'<br>'+esc(s.sub):''}</h1><p>${esc(s.v)}</p>
    <div class="lv-acts">${btn('stage',icon('play',15)+'看 Live 认人','data-j="0"','lv-primary')}${btn('jump','查看歌单 '+icon('down',14))}</div></div></section>
    ${days.length>1?`<div class="lv-chips lv-days-select">${days.map(t=>btn('switch',esc(t.sub||t.day)+`<small>${when(t).slice(5)}</small>`,`data-show="${t.id}" aria-pressed="${t===s}"`)).join('')}</div>`:''}
    ${spot?`<p class="lv-highlight">${icon('star',16)}${esc(spot)}</p>`:''}
    <details class="lv-cast"><summary><strong>出演阵容　${s.cast.length}</strong>${faces(s.cast,7)}${icon('down',17)}</summary>
    <p class="lv-muted">按角色或演出署名计数。角色登台与声优本人到场有区别。${s.pre?.length?'预录音源已标记。':''}</p>${castList(s.cast,s)}</details>
    <section class="lv-box lv-set" id="lv-set"><div class="lv-pair"><h2>演出歌单 <small>${rows.length}</small></h2>${btn('spread',icon('people',15)+'展开阵容','','lv-note-btn')}</div>
    ${chips(options,'mode',mode)}
    ${rows.length?rows.map(({j})=>lvTrack(s,j,'show',j===focusRow)).join(''):empty('当前筛选下没有歌曲')}</section>${sources(s)}`
 }
 function profileHTML(id){
  const rows=entries.get(id)||[],p=personal[id]||{m:'all',yr:'',n:8};
  const inYear=rows.filter(s=>!p.yr||listYear(s)===p.yr);
  const formats=uniqIds(rows.map(s=>stageLabel(s,id)));
  const visuals=shows.filter(s=>s.visual?.[id]&&(!p.yr||listYear(s)===p.yr));
  const yrs=uniqIds(rows.concat(shows.filter(s=>s.visual?.[id])).map(listYear)).sort().reverse(),sel=inYear.filter(s=>!p.form||stageLabel(s,id)===p.form).map(s=>({s,ss:s.tracks.map((r,j)=>({r,j})).filter(({r})=>r[2].includes(id)&&test(r,s,p.m))})).filter(x=>x.ss.length||p.m==='all');
  if(!rows.length)return empty('暂未收录可确认的演出','这不代表该角色没有参加过 Live。')+btn('browse','浏览 Live 档案馆','','lv-more');
  return `<section class="lv-personal">
   <div class="lv-pair"><strong>${sel.length} 场 · ${sel.reduce((n,x)=>n+x.ss.length,0)} 条演唱记录</strong>${yearSelect(p.yr,'py',yrs)}</div>
   ${formats.length>1&&formats.every(Boolean)?`<div class="lv-form">${chips([['','全部形式'],...formats.sort((a,b)=>a==='现场'?-1:b==='现场'?1:0).map(key=>[key,key+' '+inYear.filter(s=>stageLabel(s,id)===key).length+' 场'])],'pform',p.form||'')}</div>`:''}
   ${!p.form?visuals.map(s=>{const j=s.tracks.findIndex(t=>t[0]===s.visual[id]);return `<div class="lv-appearance">${trigger(s,'另有角色影像 · '+when(s)+' '+s.day+' '+icon('next',14),j)}<small>${esc(s.tracks[j][4])}不计入演唱场次。</small></div>`}).join(''):''}
   ${[10009,10010].includes(id)?`<p class="lv-muted">只统计单独署名。另有 ${count(-1)} 场包含下田麻美的双海姐妹联合署名，<button class="lv-jump" data-l="twins">查看联合记录</button></p>`:''}
   ${chips(options,'pmode',p.m)}
   ${btn('partner',icon('people',16)+'查找和谁一起唱过',`data-i="${id}"`,'lv-jump')}
   ${sel.length?sel.slice(0,p.n).map(({s,ss})=>`<details class="lv-pshow"><summary><span class="lv-pt">${cover(s)}</span><span><small>${details(s)} · ${stageLabel(s,id)?stageLabel(s,id)+' · ':''}${ss.length} 首</small><strong>${esc(fullName(s))}</strong></span>${icon('down',16)}</summary>
   <div class="lv-acts">${trigger(s,'本场歌单与来源 '+icon('next',14))}${actor(id,s)?`<small>${esc(actor(id,s))}${s.pre?.includes(id)?' · 预录':''}</small>`:''}</div>
   ${ss.map(({j})=>lvTrack(s,j,'person')).join('')||'<p class="lv-muted">记录中有出演署名，暂无可确认的分曲演唱。</p>'}</details>`).join(''):empty('当前筛选下没有演唱记录')}
   ${sel.length>p.n?btn('moreperson','更多演出 '+icon('down',14),'','lv-more'):''}
  </section>`
 }
 function rowList(a,compare=false){
  return a.length?`<div class="lv-stack">${a.slice(0,limit).map(({r,j,s})=>{
   const id=s.id+':'+j;return `<article class="lv-line">${trigger(s,`<span><small>${details(s)} · ${esc(meta[s.b][0])}${s.format==='xr'?' · 角色舞台':s.format==='recorded'?' · 预录':''}</small><strong>${esc(fullName(s))}</strong></span>${icon('next',16)}`,j)}
    ${lvTrack(s,j,compare?'song':'joint',compare&&a.length<5)}
    ${compare?btn('choose',opened.includes(id)?'✓ 已选中':'对比这场',`data-ref="${id}" aria-pressed="${opened.includes(id)}"`,'lv-choose'):''}</article>`}).join('')}</div>${more(a.length)}`:empty('暂无符合条件的演唱记录')
 }
 function lineup(r){
  const models=original.get(r.key)||[];
  if(!models.length||!r[2].length||r[5])return 'other';
  return models.some(x=>!x.guests?.length&&same(x.ids,r[2]))?'same':models.some(x=>x.ids.some(i=>r[2].includes(i)))?'part':'cover'
 }
 function historyPage(){
  const a=songs.get(selected),orig=original.get(selected)||[],featured=orig.find(t=>data.recordings?.[t.name]),rows=a.filter(({r,s})=>!historyMode||lineup(r)===historyMode||historyMode==='special'&&/mix|ver[. ]|メドレー|ショート|アレンジ|remix|串烧|短版|重编/i.test(r[1]+' '+(r[4]||''))||historyMode==='cross'&&flag(r,s)==='跨企划');
  const top=opened.map(k=>rowById.get(k)).filter(Boolean),common=top.length===2?top[0].r[2].filter(i=>top[1].r[2].includes(i)):[];
  return `${up()}<section class="lv-box lv-song-head"><div class="lv-kicker">${icon('music',17)} 演唱历史</div><h1>${esc(a[0].r[1])}</h1><p class="lv-muted">已收录 ${a.length} 条记录 · ${when(a.at(-1).s)} 至 ${when(a[0].s)}</p>
  ${featured?`<div class="lv-disc-meta">${esc(featured.unitName)} · ${songCount(featured)} 人录音</div>${discInfo(featured)}`:''}
  ${orig.length?`<details><summary>图鉴收录的演唱阵容 ${icon('down',15)}</summary>${orig.map(o=>`<div class="lv-ref"><strong>${esc(o.unitName)} · ${songCount(o)} 人</strong>${rosterText(o)}</div>`).join('')}</details><p class="lv-muted">下方按图鉴中已知的演唱阵容比对，未必是歌曲最初发行时的版本。</p>`:''}
  </section>
  ${opened.length?`<div class="lv-compare"><div class="lv-pair"><strong>${top.length===2?'两场共有 '+common.length+' 位演唱者':'再选一场对比阵容'}</strong>${btn('unpick','清空')}</div>${top.length===2?castList(common,top[0].s):''}
  <div class="lv-split">${top.map(({s,r})=>`<div><strong>${details(s)}</strong><small>${esc(fullName(s))}</small>${r[5]?`<p class="lv-warn">${esc(r[5])}</p>`:''}${top.length===2?'<b>仅此场</b>':''}${castList(r[2].filter(i=>!common.includes(i)),s)}${r[2].length===common.length?'<small>无额外成员</small>':''}</div>`).join('')}</div></div>`:''}
  <div class="lv-pair lv-count"><strong>历次演唱 · ${rows.length}</strong>${a.length>1&&opened.length!==2?btn('auto','对比最早和最近', '', 'lv-note-btn'):''}</div>
  ${chips([['','全部'],...(orig.length?[['same','阵容一致'],['part','部分重合'],['cover','不同阵容']]:[]),['cross','跨企划'],['special','特别版本']],'history',historyMode)}${rowList(rows,true)}`
 }
 function cueKey(){return 'imasNavi.live.cues.'+selected}
 function times(){try{return JSON.parse(localStorage.getItem(cueKey())||'{}')||{}}catch{return {}}}
 const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function seconds(t){const a=t.trim().replace(/：/g,':').split(':');if(!a.every((x,i)=>/^\d+$/.test(x)&&(!i||+x<60))||a.length>3)return NaN;return a.reduce((n,x)=>n*60+Number(x),0)}
 function stage(){
  const s=index.get(selected),c=times(),r=s.tracks[spotlight];
  return `${up()}<section class="lv-stage">
   <div class="lv-pair"><span>${details(s)}</span><span>${spotlight+1} / ${s.tracks.length}</span></div>
   <p>${esc(fullName(s))}</p><div class="lv-progress"><i style="width:${(spotlight+1)*100/s.tracks.length}%"></i></div>
   <h1>${esc(r[0])}　${esc(r[1])}</h1>
   <div class="lv-status">${r[5]?esc(r[5]):esc(r[3]||flag(r,s))}${r[2].length?' · '+r[2].length+' 人':''}</div>
   ${castList(r[2],s,true)}
   <div class="lv-step">${btn('prev',icon('back',17)+'上一首',!spotlight?'disabled':'')}<select aria-label="跳转曲目" data-lsel="track">${s.tracks.map(([o,t],i)=>`<option value="${i}" ${i===spotlight?'selected':''}>${esc(o)}. ${esc(t)}${c[i]!=null?'　'+fmt(c[i]):''}</option>`).join('')}</select>${btn('next','下一首'+icon('next',17),spotlight===s.tracks.length-1?'disabled':'')}</div>
   </section>
   <section class="lv-box lv-clock"><div class="lv-pair"><h2>我的时间轴</h2><small>已标记 ${Object.keys(c).length} 首</small></div>
   <p class="lv-muted">不同回放的片头长度可能不同。按你观看的回放时间标记每首歌的起点，计时器会在已标记处自动换卡。仅存在本机，不播放音视频。</p>
   <div class="lv-step"><strong id="lv-clock">${fmt(now)}</strong>${btn('clock',running?'暂停':'开始计时')}${btn('stamp','标记本曲起点')}</div>
   <div class="lv-step"><input id="lv-time" value="${c[spotlight]!=null?fmt(c[spotlight]):''}" placeholder="分:秒 或 时:分:秒" aria-label="回放时间">${btn('savecue','保存时间')}${btn('seek','同步到此处')}${c[spotlight]!=null?btn('erase','清除'):''}</div>
   <p class="lv-warn" role="status">${esc(clockError)}</p></section>`
 }
 function move(k,auto=false){
  const s=index.get(selected);if(k<0||k>=s.tracks.length)return;
  spotlight=k;clockError='';if(!auto)last=now;render();
 }
 function sync(force){
  const c=times(),eligible=Object.keys(c).map(Number).filter(i=>c[i]<=now&&(force||c[i]>last)).sort((a,b)=>c[b]-c[a]);
  last=now;if(eligible.length&&eligible[0]!==spotlight)move(eligible[0],true)
 }
 function control(cmd){
  clockError='';
  if(cmd==='clock'){
   if(running)stop();else{
    running=true;tick=now;anchor=Date.now();sync(true);
    timer=setInterval(()=>{now=tick+(Date.now()-anchor)/1000;if(!modal.open)sync(false);const x=$('#lv-clock');if(x)x.textContent=fmt(now)},300)
   }
  }else{
   const n=cmd==='stamp'?Math.floor(now):seconds($('#lv-time').value), c=times();
   if(cmd==='erase')delete c[spotlight];
   else if(!Number.isFinite(n)||n>86400)clockError='请输入有效时间，如 12:35。';
   else if(cmd==='seek'){now=tick=n;anchor=Date.now();sync(true)}
   else if(Object.keys(c).some(j=>+j<spotlight?c[j]>=n:+j>spotlight&&c[j]<=n))clockError='时间要晚于前一首，早于后一首。';
   else c[spotlight]=n;
   if(!clockError&&cmd!=='seek')try{localStorage.setItem(cueKey(),JSON.stringify(c))}catch{clockError='当前浏览器无法保存时间轴。'}
  }
  render()
 }


 function render(){
  active=true;
  if(kw)scope='all';
  if(route==='home'&&!kw)focusRow='';
  dest.innerHTML=(route==='show'?showPage():route==='song'?historyPage():route==='stage'?stage():home());
  address();
 }
 function suggestions(){
  const input=$('#lv-find');if(!input)return;
  const q=norm(input.value),res=(q?filterIds(q):[...favs]).filter(i=>!peoplePick.includes(i)).slice(0,10);
  $('#lv-suggestions').innerHTML=res.map(i=>btn('add',mug(i)+esc(name(i)),`data-i="${i}"`)).join('')||(q?'没有其他匹配角色':'')
 }
 function drawPersonal(){
  const root=$('#sections .lv-personal');
  if(root)root.outerHTML=profileHTML(cur);
  modal.scrollTop=Math.min(modal.scrollTop,$('#sections').offsetTop)
 }
 function handle(d,el){
  const cmd=d.l;
  if(cmd==='up')return goUp();
  if(cmd==='info')return show(`<div class="about-body"><h2>Live 档案馆</h2><p>共收录 ${shows.length} 个场次，包括部分合同、海外、特别及角色演出。这里只统计已收录的记录，公演主视觉缺失时以企划色代替。</p>
   <p>场次歌单参考アイマスDB、官方唱片资料、Fami通等演出报道。可在各场歌单底部核对。角色或全息舞台采用角色署名，不能据此认定声优本人到场。全员、组合署名按当场名单展开，预录和资料分歧另有标记。部分场次只保留组合或嘉宾署名。管弦乐演奏也保留曲序，不计入个人演唱。双海姐妹只写声优名且无角色区分时，合并署名。</p>
   <p>每个昼夜场分别计数。共同录音取自图鉴中的同一演唱阵容，游戏与唱片曲目不计入 Live 合唱。仅影像登场另列，已确认的预录标明形式。全员曲可隐藏，小组指 2 至 8 位合唱。特别合作收录跨企划组合和与图鉴阵容不同的多人合作。特别版本按串烧、短版等标注筛选。场次间对比仅涉及已确认署名。</p>
   <p>看 Live 认人支持手动翻页和自设时间点，可用键盘左右键翻页。收藏和时间轴只保存在当前浏览器。</p></div>`,'about');
  if(cmd==='find'){const q=kw;reset();kw=search.value=q;page='live';all();pageTop();return}
  if(cmd==='twins'){
   reset();scope='joint';peoplePick=[-1];joint='sing';run('home');return
  }
  if(cmd==='browse'||cmd==='partner'){
   reset();scope=cmd==='partner'?'joint':'all';peoplePick=cmd==='partner'?[+d.i]:[];return run('home')
  }
  if(cmd==='pmode'||cmd==='moreperson'||cmd==='pform'){
   const p=personal[cur]??={yr:'',m:'all',n:8};
   if(cmd==='moreperson'){p.n+=15;const at=modal.scrollTop;drawPersonal();modal.scrollTop=at}
   else{if(cmd==='pform')p.form=d.val;else p.m=d.val;p.n=8;drawPersonal()}
   return
  }
  if(cmd==='show'||cmd==='switch')return run('show',d.show,d.j!==undefined&&d.j!==''?+d.j:'',cmd==='switch');
  if(cmd==='song')return run('song',d.key);
  if(cmd==='jump')return $('#lv-set').scrollIntoView({block:'start'});
  if(cmd==='stage')return run('stage',selected,+d.j);
  if(cmd==='prev'||cmd==='next')return move(spotlight+(cmd==='prev'?-1:1));
  if(['clock','stamp','savecue','erase','seek'].includes(cmd))return control(cmd);
  if(cmd==='spread'){
   const all=[...dest.querySelectorAll('.lv-track')],open=all.some(e=>!e.open);
   all.forEach(e=>e.open=open);el.innerHTML=icon('people',15)+(open?'收起阵容':'展开阵容');return
  }
  if(cmd==='brand'){category=d.val;limit=18}
  if(cmd==='scope'){scope=d.val;kw=search.value='';mode='all';limit=18;year='';category='';joint='both';all();return}
  if(cmd==='mode'){mode=d.val;limit=24;focusRow=''}
  if(cmd==='more')limit+=24;
  if(cmd==='add'&&!peoplePick.includes(+d.i)){
   peoplePick.push(+d.i);limit=24;mode='all';
   if(peoplePick.length>1)joint=(songIndex.get(peoplePick[0])||[]).some(t=>peoplePick.every(i=>t.ids.includes(i)))&&!shows.some(s=>s.tracks.some(t=>peoplePick.every(i=>t[2].includes(i))))?'disc':'sing'
  }
  if(cmd==='sisters'){peoplePick=[30017,50005,50006];mode='all';limit=24;joint='disc'}
  if(cmd==='drop'){peoplePick=peoplePick.filter(i=>i!==+d.i);limit=24;if(joint==='disc'&&peoplePick.length<2)joint='both'}
  if(cmd==='duo'||cmd==='tsv'){limit=24;peoplePick=cmd==='duo'?[50006,50020]:[30017,30020,30012];mode='less';joint='sing'}
  if(cmd==='favperson'){profile(+d.i,true,'live');return}
  if(cmd==='joint'){joint=d.val;limit=24}
  if(cmd==='history'){historyMode=d.val;limit=24}
  if(cmd==='unpick')opened=[];
  if(cmd==='choose')opened=opened.includes(d.ref)?opened.filter(e=>e!==d.ref):[...opened.slice(-1),d.ref];
  if(cmd==='auto'){const a=songs.get(selected);opened=[a.at(-1),a[0]].map(t=>t.s.id+':'+t.j)}
  render();
  if(cmd==='add'){$('#lv-find')?.focus({preventScroll:true});suggestions()}
  if(['auto','choose'].includes(cmd)&&opened.length===2)dest.querySelector('.lv-compare')?.scrollIntoView({block:'start'});
  if(['mode','brand','history'].includes(cmd))dest.querySelector(`button[data-l="${cmd}"][aria-pressed=true]`)?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function init(){
  restore();
  dest.addEventListener('toggle',ev=>{
   const row=ev.target;
   if(!active||route!=='show'||!row.matches('.lv-track')||!dest.contains(row))return;
   if(row.open)focusRow=+row.dataset.track;
   else if(focusRow===+row.dataset.track)focusRow='';
   address()
  },true);
  document.addEventListener('input',ev=>{if(ev.target.id==='lv-find')suggestions()});
  document.addEventListener('change',ev=>{
   const t=ev.target,v=t.value;
   if(t.dataset.lsel==='year'){year=v;limit=18;render()}
   if(t.dataset.lsel==='track')move(+v);
   if(t.dataset.lsel==='py'){const p=personal[cur]??={yr:'',m:'all',n:8};p.yr=v;p.n=8;drawPersonal()}
  });
  if(typeof window.addEventListener==='function')window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#live')){reset();kw=search.value='';restore();all();pageTop()}});
  if(route==='show'&&focusRow!=='')scrollTrack()
 }
 function key(e){
  if(!active||e.target.closest('input,select,textarea'))return false;
  if(e.key==='Escape'&&route!=='home'){goUp();return true}
  if(route!=='stage'||!['ArrowLeft','ArrowRight'].includes(e.key))return false;
  e.preventDefault();move(spotlight+(e.key==='ArrowRight'?1:-1));return true
 }
 return {render,handle,leave,reset,key,init,clearRoute,count,link,profileHTML,searchHints,isFavorites:()=>scope==='fav',get active(){return active}}
}
