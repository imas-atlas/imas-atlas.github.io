'use strict';
// The card is a viewport on the original photograph/illustration. The viewer
// uses the full official file, independently of this card framing.
function skyHeart(p){
 const on=favs.has(p.i);
 return `<button data-like="${p.i}" class="sn-heart" aria-pressed="${on}" aria-label="${on?'取消收藏':'收藏'}${safe(p.cn)}">${Sky.ic('heart',23)}</button>`
}
function markFor(p){
 const k=({as:'765',ml:'765',sm:'315',sc:'283',gk:p.campus!=='goku'?'school':'',va:'876',ds:'876',rival:'961'})[p.b];
 return window.NAVI_MARKS?.logos[k]||window.NAVI_MARKS?.brands[p.b]
}
function profileNav(){
 return `<div class="sn-top"><div class="sn-width"><button data-page="guide" aria-label="首页">${Sky.logo}</button><div class="sn-nav">${skyTabs('idols')}</div><div class="sn-actions"><button data-sky="search" aria-label="搜索">${Sky.ic('search',22)}</button><button data-page="favs" aria-label="收藏">${Sky.ic('heart',21)}<span>我的收藏</span></button></div>${window.AtlasLocale?.toggle()||''}<button data-act="options" aria-label="更多">${Sky.ic('more')}</button></div></div>`
}
function skyProfile(p,pane,idx){
 const b=brands[p.b],id=p.i,logo=markFor(p),a=NAVI_ART[id],sign=window.NAVI_MARKS?.signs[id]?.[0],prev=trail.length;
 const cv=p.cv&&p.cv!=='—'?`<button class=sn-cv data-query="${safe(p.cv)}"><b>CV</b>${safe(p.cv)} ${Sky.ic('next',16)}</button>`:'';
 const names=p.cn.length;
 return `${profileNav()}
 <div class="sn-width">
 <div class="sn-crumb"><button data-act="${prev?'return':'close'}">${Sky.ic('back',16)}${prev||kw||page!=='idols'||NaviHistory.has('person')?'返回':'人物图鉴'}</button><span>${Sky.ic('next',13)}<button data-atlas-brand="${p.b}">${b[0]}</button></span>${Sky.ic('next',13)}<strong>${safe(p.cn)}</strong>
 <aside>${idx>=0&&detailList.length>1?`<button data-act="prev">${Sky.ic('back',16)}上一位</button><button data-act="next">下一位${Sky.ic('next',16)}</button>`:''}<button data-act="close" class=sn-exit aria-label="关闭">${icon('x',19)}</button></aside></div>
 <div class="sn-layout" style="--accent:${b[3]}">
 <div class="sn-card s-breezy">${Sky.sky}<i class=sn-ring></i>
 ${logo?`<img class="sn-official" alt="${safe(logo.label)}" src="${logo.src}">`:''}
 <button class="sn-stage" data-art="${id}" aria-label="放大查看完整原图"><img alt="${safe(p.cn)}" decoding="async"></button>
 ${sign?`<button class="sn-sign" data-sign="${id}" aria-label="单独查看官方角色签名"><img src="${sign.src}" alt="角色签名"></button>`:''}
 <button data-art="${id}" class="sn-expand" aria-label="查看完整原图">${Sky.ic('expand',24)}</button>
 ${skyHeart(p)}
 <div class=sn-cuts>${a.filter(f=>!f.previewOnly).length>1?a.map((f,i)=>`<button data-cut="${i}" title="${safe(f.label)}" aria-label="${safe(f.label)}"><img src="${src(f.key)}" alt="" style="${frameStyle(f,true)}"></button>`).join(''):''}</div>
 </div>
 <div class="sn-main">
 <div class="sn-name"><div class=sn-identity><div class="sn-brandname">${p.b==='gk'?(p.campus==='goku'?'极月学园 · N.I.A':'初星学园'):b[2]}</div>
 <h1 style="--count:${Math.max(5,names)}">${safe(p.cn)}</h1>
 <div class="sn-reading" lang=ja>${safe(p.yomi)}</div><div class=sn-roman>${safe(p.roman)}</div>${cv}</div>
 <div class=sn-tools>${skyHeart(p)}<button data-sky=share aria-label="复制人物链接">${Sky.ic('share',21)}</button></div></div>
 ${window.AtlasCast.panel(p)}<div id="sections">${tabsFor(id,pane)}</div></div></div></div>`
}
function frameStyle(f,thumb=false){
 const [w,h]=f.size,[x,y,bw,bh]=f.box||[0,0,w,h];
 const center=(x+bw/2)/w,ratio=bw/bh,cg=f.key.startsWith('hd-2');
 const height=thumb?Math.min(cg?315:367,178/ratio):Math.min(cg?139:165,Math.max(108,73/ratio));
 const small=Math.min(cg?168:207,Math.max(116,83/ratio));
 return `--top:${-100*y/h}%;--mid:${-100*center}%;--zoom:${height*h/bh}%;--phone:${small*h/bh}%`
}
function swapLook(i){
 const f=NAVI_ART[cur]?.[i],box=modal.querySelector('.sn-card');if(!box||!f)return;
 const im=box.querySelector('.sn-stage img');
 im.style.cssText=frameStyle(f);
 im.src=src(f.key);im.alt=people.get(cur).cn+' · '+f.label;
 modal.querySelectorAll('[data-art],[data-sign]').forEach(b=>b.dataset.frame=i);
 box.querySelectorAll('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.cut===i)));
 box.classList.toggle('has-signature',/签名|サイン/.test(f.label));
 box.classList.toggle('sn-print',/^va-/.test(f.key));
 box.classList.toggle('sn-sheet',/^other-|^gk-rinha/.test(f.key))
}
function placeLook(){swapLook(0)}
function skyHeading(title,pane,cta){
 return `<div class="sn-heading">${Sky.spark('#39afff',19)}<h3>${title}</h3><button data-pane="${pane}">${cta}${Sky.ic('next',15)}</button></div>`
}
// These are the catalog's work-level ensembles, not a priority list of individuals.
// The two "signal light" trios are presented under their recorded name or nickname.
function coreEnsemble(g){
 return [16,20,34,315,316,318].includes(g.uid) ||
  (g.kind==='组合'&&!g.series&&g.members.length<=5&&g.brand!=='rival')
}
function profilePeers(id,groups){
 const peers=new Map();
 const compare=(a,b)=>a.rank-b.rank||a.size-b.size||a.reason.localeCompare(b.reason,'ja')||a.i-b.i;
 const add=(i,tag,reason,rank,size=2)=>{
  if(i===id||!people.has(i))return;
  const candidate={i,tag,reason,rank,size};
  if(!peers.has(i)||compare(candidate,peers.get(i))<0)peers.set(i,candidate)
 };
 for(const [i,{source,description}] of Directory.relatedList(id)){
  if(source!==id||/剧透|核心剧情|涉及剧情/.test(description))continue;
  // Never invert a directional role when traversing a reverse link.
  const kin=/^(姐姐|妹妹|哥哥|弟弟)$/.test(description);
  const stage=/《.*》搭档|演出.*搭档/.test(description);
  add(i,kin?description:stage?'演出搭档':description.includes('对手')?'作品对手':'人物设定',description,kin?0:stage?6:2)
 }
 for(const g of groups){
  if(g.members.length>6||g.members.length<2)continue;
  const base=coreEnsemble(g),past=g.kind==='过往组合';
  if(!base&&!past&&!['组合','衍生组合'].includes(g.kind))continue;
  const label=base?(g.kind==='通称'?'常见合称':g.kind==='组合'?'同组成员':'同作成员'):past?'昔日队友':g.kind==='衍生组合'?'跨组合作':'组合搭档';
  for(const i of g.members)add(i,label,g.name,base?(g.brand===people.get(id).b?1:1.5):past?3:g.kind==='组合'?4:7,g.members.length)
 }
 for(const n of REL_STORIES){
  if(n.spoiler||n.recordings||n.evidence||n.unit!=null||!n.ids.includes(id))continue;
  if(n.kin&&n.ids.length===2){
   const at=n.ids.indexOf(id);
   add(n.ids[1-at],n.kin[at],n.title,0);
  }else if(n.ids.length===2&&people.get(n.ids[0])?.b===people.get(n.ids[1])?.b){
   const i=n.ids.find(i=>i!==id);
   if(n.kind==='official')add(i,'人物设定',n.title,2);
   if(n.kind==='story')add(i,n.context||'剧情互动',n.title,5)
  }
 }
 const ranked=[...peers.values()].sort(compare);
 // A temporary collaboration never displaces a main unit. The full list stays one click away.
 return ranked.filter(p=>p.rank<=5||!ranked.some(q=>q.rank<=2)).slice(0,3)
}
function profileFriends(id,groups){
 const rows=profilePeers(id,groups);
 if(!rows.length)return '';
 const subjects=new Map();
 for(const r of rows){
  const label=r.tag+' · '+r.reason;
  if(!subjects.has(label))subjects.set(label,[]);
  subjects.get(label).push(people.get(r.i).cn)
 }
 const core=groups.filter(coreEnsemble);
 return skyHeading('身边的人','relations','全部关系')+
   '<div class="sn-friends">'+rows.map(({i,tag:type,reason})=>{
    const a=people.get(i);
    return `<button data-id="${i}" title="${safe(reason)}">${picture(a,'small')}<div><b>${safe(a.cn)}</b><small>${safe(type)}</small></div></button>`
   }).join('')+'</div>'+
   (core.length?'<div class="pr-rosters">'+core.map(g=>`<button data-unit="${g.uid}">${safe(g.name)} · 查看全部 ${g.members.length} 人 ${icon('next',12)}</button>`).join('')+'</div>':'')+
   '<details class="pr-why"><summary>他们有什么联系？</summary>'+Array.from(subjects,([label,names])=>'<p><b>'+safe(names.join('、'))+'</b><span>'+safe(label)+'</span></p>').join('')+'<button data-pane="relations">查看关系与出处</button></details>'
}
function skyFacts(p,groups){
 const id=p.i,scope=ProfileLinks.scope(id);
 const songs=songIndex.get(id).filter((s,i,all)=>all.findIndex(t=>norm(t.name)===norm(s.name))===i).slice(0,3);
 const logo=markFor(p),sign=NAVI_MARKS.signs[id]?.[0];
 const stats=[['性别',window.NAVI_GENDERS?.[p.i]],['年龄',/^\d+$/.test(p.age)?p.age+' 岁':p.age],['生日',p.bd],['身高',p.height?.replace(/\s*cm/,' cm')],['出身地',p.place]];
 return `<div class=sn-stats>${stats.map(([k,v])=>`<div><span>${k}</span><b>${safe(v||'—')}</b></div>`).join('')}</div>
 <p class="sn-bio">${Guide.annotate(p.bio)}</p>
 ${profileFriends(id,groups)}
 ${!scope.songs&&!scope.history?'<p class="pr-availability">暂未收录可核实的演唱曲目或演出记录。可从人物关系'+(scope.groups?'和组合':'')+'了解这位角色。'+(p.upcoming?.length?'<button data-pane="live">已公布的演出 '+icon('next',13)+'</button>':'')+'</p>':''}
 ${songs.length?skyHeading('代表歌曲','songs','全部歌曲')+`<div class=sn-tracks>${songs.map((s,i)=>{
 const hit=ProfileLinks.pick(s,id),type=hit.exact?s.category:'关联曲';
 const html=`<b>0${i+1}</b><span lang=ja>${safe(s.name)}</span>${hit.row&&!['gamecast','game'].includes(hit.row.type)?'<i>'+type+'</i>':''}${Sky.ic('next',17)}`;
 return ProfileLinks.render(hit,html,'sn-track')||`<button class=sn-track data-pane="songs">${html}</button>`}).join('')}</div>`:''}
 ${window.AtlasWorks?.forPerson(p.i)||''}
 <div class="sn-details">${headerData(p)}<p>${[p.trait,p.pcall?'对制作人的称呼　'+p.pcall:'',p.blood?'血型　'+p.blood:''].filter(Boolean).map(safe).join('　·　')}</p>
 ${p.placeJa?'<p>出身地原文　<span lang="ja">'+safe(p.placeJa)+'</span></p>':''}
 <div class="chips">
 <button data-art="${id}">完整立绘 ${Sky.ic('expand',14)}</button>
 ${sign?`<button data-sign="${id}">角色签名 ${Sky.ic('expand',14)}</button>`:''}
 ${logo?`<a href="${safe(logo.page||logo.url)}" rel="noopener" target="_blank">标志出处 ↗</a>`:''}
 <button data-sky=share>分享 ${Sky.ic('share',14)}</button></div></div>
 ${readingPanel(p.i)}
 ${factsPanel(p,groups)}`
}
function skyLife(p){
 const {disc,mentions,shows}=ProfileLinks.scope(p.i),api=Live.network;
 const records=disc.flatMap(k=>api.music.get(k).records).filter(t=>t.date&&t.date<=NAVI_RELEASE.checkedThrough&&!t.partial&&t.ids.includes(p.i)).sort((a,b)=>a.date.localeCompare(b.date));
 const solo=records.find(t=>t.ids.length===1&&!t.guests.length);
 const links=[];
 function milestone(t,label){
  links.push([t.date,api.songButton(t.key,`<b>${safe(t.date)}</b><span>${label}<strong>${safe(t.title)}</strong></span>${Sky.ic('next',16)}`,'sn-track',t)])
 }
 if(records.length)milestone(records[0],solo===records[0]?'最早发行 · 个人演唱':'最早发行');
 if(solo&&solo!==records[0])milestone(solo,'最早发行的个人演唱版');
 if(shows.length){
  const s=shows[0];
  links.push([s.d,api.trigger(s,`<b>${safe(s.d)}</b><span>最早出演记录${api.roleName(s,p.i)?' · '+safe(api.roleName(s,p.i)):''}<strong>${safe(api.fullName(s)+' '+(s.day||''))}</strong></span>${Sky.ic('next',16)}`,'','sn-track')])
 }
 const years=new Map();
 for(const s of shows){const year=s.d.slice(0,4);if(!years.has(year))years.set(year,[]);years.get(year).push(s)}
 return `<div class="sn-life">
 ${links.length?'<h3>站内最早记录</h3><p>这些日期来自本站已收录的唱片与公演资料。</p>'+links.sort((a,b)=>a[0].localeCompare(b[0])).map(a=>a[1]).join(''):''}
 ${mentions.length?'<h3>相关历史节点</h3>'+mentions.map(e=>`<button data-guide="history/${e.date.slice(0,4)}/any/any/${e.id}" class=sn-track><b>${safe(e.date)}</b><span>${safe(e.title)}</span>${Sky.ic('next',16)}</button>`).join(''):''}
 ${shows.length?'<h3>舞台足迹</h3><p>按已收录的出演日期排列。场次与角色关联，演出形式见场次详情。</p>':''}
 <div class=chips><button data-guide=history>系列发展时间线 ${Sky.ic('next',14)}</button>${shows.length?'<button data-pane=live>Live 档案 '+Sky.ic('next',14)+'</button>':''}</div>
 ${[...years].map(([year,arr])=>`<h4>${year}</h4>${arr.map(s=>api.trigger(s,`<b>${safe(s.d.slice(5))}</b><span>${safe(s.n)} ${safe(s.day||'')}${api.roleName(s,p.i)?' · '+safe(api.roleName(s,p.i)):''}</span>${Sky.ic('next',16)}`,'','sn-track')).join('')}`).join('')}</div>`
}

// A song title can point to several recordings. Keep the exact ensemble
// separate from related performances and credits, including undivided names.
const ProfileLinks=(()=>{
 const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
 const spelling=s=>s.normalize('NFKC').toLowerCase().replace(/[ \t　"'’“”~〜]/gu,'');
 const labels={cd:'CD',digital:'配信',short:'短版',arrange:'改编',cover:'翻唱',solo:'Solo 版',gamecast:'游戏署名',game:'游戏可选'};
 const format=t=>labels[t.type]||'发行';
 function pick(s,id){
  const api=Live.network,key=api.songKey(s.name,s.brand||people.get(id)?.b);
  const d=api.music.get(key),group=s.ids,guests=s.guests||[];
  if(!d)return {key,choices:[],live:[]};
  const verified=t=>!t.partial&&t.ids.length>0&&t.ids.every(i=>i!==-1);
  const exact=t=>verified(t)&&same(t.ids,group)&&same(t.guests,guests);
  if(Number.isInteger(s.record)){
   const target=d.records.find(t=>t.row===s.record&&exact(t));
   if(target)return {key,d,row:target,choices:[target],exact:true,live:[]}
  }
  const preferred=t=>{
   const name=spelling(t.title);
   if(name===spelling(s.name))return 0;
   if(name===spelling(s.name)+'(m@sterversion)')return 1;
   if(t.type==='short'||/[(（](?:game|tv)(?:size|version)/i.test(name))return 4;
   return t.type==='arrange'?3:2
  };
  // Reissues with equivalent credited rosters, titles and version types
  // share a link. Distinct edits remain choices when the title cannot tell.
  function distinct(rows){
   const known=new Set();
   return rows.filter(v=>{
    const k=JSON.stringify([spelling(v.title),[...v.ids].sort(),[...v.guests].sort(),['cd','digital'].includes(v.type)?'release':v.type]);
    if(known.has(k))return false;
    known.add(k);return true
   })
  }
  const matching=[d.records,d.games.filter(t=>t.type==='gamecast'),d.games.filter(t=>t.type==='game')].map(a=>a.filter(exact)).find(a=>a.length);
  if(matching){
   const min=Math.min(...matching.map(preferred)),choices=distinct(matching.filter(t=>preferred(t)===min));
   return {key,d,row:choices.length===1?choices[0]:null,choices,exact:true,live:[]}
  }
  const twins=group.includes(10009)&&group.includes(10010);
  // Never infer individual singing from an unsplit 双海 credit. The joint
  // credit may be shown as a separate, expressly marked alternative.
  const collective=t=>twins&&t.ids.includes(-1)&&same(t.ids,group.filter(i=>![10009,10010].includes(i)).concat(-1))&&same(t.guests,guests);
  const relevant=t=>!t.partial&&(collective(t)||(!t.ids.includes(-1)&&(id?t.ids.includes(id):t.ids.filter(i=>group.includes(i)).length>=Math.min(group.length,2))));
  const candidates=d.records.concat(d.games.filter(t=>t.type==='gamecast')).filter(relevant);
  const choices=distinct(candidates.sort((a,b)=>Number(collective(b))-Number(collective(a))||b.ids.filter(i=>group.includes(i)).length-a.ids.filter(i=>group.includes(i)).length||preferred(a)-preferred(b)));
  const live=d.live.filter(({r,s})=>!r[5]&&!r.external&&!r[2].includes(-1)&&same(r[2],group)&&!guests.length&&!/演奏$/.test(api.trackMeta(r,s)));
  return {key,d,choices,live}
 }
 function render(hit,label,cls='lv-jump'){
  const {key,d,row,choices,live}=hit,api=Live.network;
  if(!d)return '';
  if(row){
   const badge=row.type==='gamecast'||row.type==='game'?'<small class="pr-source">'+format(row)+'</small>':'';
   return api.songButton(key,label+badge,cls,row)
  }
  if(!d.records.length&&!d.games.length)return api.songButton(key,label,cls);
  const list=choices.map(t=>{
   const peopleLine=t.ids.map(api.name).concat(t.guests).join('、');
   const credit=t.ids.includes(-1)?' · 含双海姐妹合并署名':'';
   return api.songButton(key,`<b>${format(t)} · ${safe(t.title)}${credit}</b><span>${safe(peopleLine)}</span><small>${safe([t.date,t.code||t.album].filter(Boolean).join(' · '))}</small>`,'pr-version',t)
  });
  if(live.length)list.unshift(api.trigger(live[0].s,`<b>同阵容舞台 · ${safe(live[0].r[1])}</b><span>${safe(live[0].s.d+' · '+api.fullName(live[0].s))}</span>`,live[0].j,'pr-version'));
  const note=hit.exact?'有多个版本符合当前阵容，选择要查看的署名。':list.length?'暂未查到这组人一起发行的版本。可按下方的实际署名继续查看。':'这是所属组合的关联曲目，暂未找到这位角色的确切演唱版本。';
  return `<details class="pr-choice"><summary class="${cls}">${label}<small class="pr-source">${list.length?'选版本':'组合关联'}</small></summary><div class="pr-list"><p>${note}</p>${list.join('')}</div></details>`
 }
 function song(s,id,label,cls){
  const hit=pick(s,id);
  const text=label||icon('music',15)+(hit.row?format(hit.row)+' · 查看本版':hit.choices.length||hit.live.length?'查看相关记录':'歌曲资料')+icon('next',14);
  return render(hit,text,cls)
 }
 // Tabs are based on the data present in this release. Announced shows
 // remain visible without affecting the historical performance count.
 const availability=new Map();
 function scope(id){
  if(!availability.has(id)){
   const api=Live.network,p=people.get(id);
   const disc=api.discKeys(id),stage=api.vocalKeys(id);
   const shows=LIVE_DB.shows.filter(s=>s.cast.includes(id)||s.visual?.[id]).sort((a,b)=>a.d.localeCompare(b.d));
   const mentions=NAVI.events.filter(e=>e.people?.includes(id));
   const songs=!!(songIndex.get(id).length||disc.length||stage.length);
   const live=!!(shows.length||p.upcoming?.length);
   const history=!!(shows.length||mentions.length||disc.length);
   availability.set(id,{disc,stage,shows,mentions,songs,live,history,groups:!!belongs(p).length})
  }
  return availability.get(id)
 }
 const pane=(id,key)=>key==='facts'||key==='relations'||scope(id)[key]===true?key:'facts';
 return {scope,pane,song,pick,render}
})();
