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
function skyProfile(p,pane,idx){
 const b=brands[p.b],id=p.i,logo=markFor(p),a=NAVI_ART[id],sign=window.NAVI_MARKS?.signs[id]?.[0],prev=trail.length;
 const cv=p.cv&&p.cv!=='—'?`<button class=sn-cv data-query="${safe(p.cv)}"><b>CV</b>${safe(p.cv)} ${Sky.ic('next',16)}</button>`:'';
 const names=p.cn.length;
 return `<div class="sn-top"><div class="sn-width"><button data-page="guide" aria-label="首页">${Sky.logo}</button><div class="sn-nav">${skyTabs('idols')}</div><div class="sn-actions"><button data-sky="search" aria-label="搜索">${Sky.ic('search',22)}</button><button data-page="favs" aria-label="收藏">${Sky.ic('heart',21)}<span>我的收藏</span></button></div><button data-act="options" aria-label="更多">${Sky.ic('more')}</button></div></div>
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
 <div id="sections">${tabsFor(id,pane)}</div></div></div></div>`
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
function skyFacts(p,groups){
 const id=p.i,others=new Map();
 const add=(i,l)=>{if(i!==id&&people.has(i)&&!others.has(i))others.set(i,l)};
 for(const n of REL_STORIES)if(n.ids.includes(id)&&!n.spoiler&&n.ids.length<=5)for(const j of n.ids)add(j,'共同故事');
 for(const g of groups.slice().sort((a,b)=>a.members.length-b.members.length))for(const i of g.members)add(i,g.extra?'共同企划':'同组成员');
 const friends=[...others].slice(0,3);
 const songs=songIndex.get(id).filter((s,i,all)=>all.findIndex(t=>norm(t.name)===norm(s.name))===i).slice(0,3);
 const logo=markFor(p),sign=NAVI_MARKS.signs[id]?.[0];
 const stats=[['年龄',/^\d+$/.test(p.age)?p.age+' 岁':p.age],['生日',p.bd?.replace('月',' 月 ').replace('日',' 日')],['身高',p.height?.replace(/\s*cm/,' cm')],['出身地',p.place]];
 return `<div class=sn-stats>${stats.map(([k,v])=>`<div><span>${k}</span><b class="${v?.length>7?'sn-long':''}">${safe(v||'—')}</b></div>`).join('')}</div>
 <p class="sn-bio">${Guide.annotate(p.bio)}</p>
 ${friends.length?skyHeading('身边的人','relations','全部关系')+`<div class="sn-friends">${friends.map(([i,t])=>{let a=people.get(i);return `<button data-id="${i}">${picture(a,'small')}<div><b>${safe(a.cn)}</b><small>${t}</small></div></button>`}).join('')}</div>`:''}
 ${songs.length?skyHeading('代表歌曲','songs','全部歌曲')+`<div class=sn-tracks>${songs.map((s,i)=>{
 const l=Live.network,key=l.songKey(s.name,p.b),html=`<b>0${i+1}</b><span lang=ja>${safe(s.name)}</span><i>${s.category==='个人曲'?'Solo':s.category}</i>${Sky.ic('next',17)}`;
 return l.music.has(key)?l.songButton(key,html,'sn-track'):`<button class=sn-track data-pane="songs">${html}</button>`}).join('')}</div>`:''}
 <div class="sn-details">${headerData(p)}<p>${[p.trait,p.pcall?'对制作人的称呼　'+p.pcall:'',p.blood?'血型　'+p.blood:''].filter(Boolean).map(safe).join('　·　')}</p>
 <div class="chips">${p.official?`<a href="${safe(p.official)}" rel="noopener" target="_blank">官方资料 ↗</a>`:''}
 <button data-art="${id}">完整立绘 ${Sky.ic('expand',14)}</button>
 ${sign?`<button data-sign="${id}">角色签名 ${Sky.ic('expand',14)}</button>`:''}
 ${logo?`<a href="${safe(logo.page||logo.url)}" rel="noopener" target="_blank">标志出处 ↗</a>`:''}
 <button data-sky=share>分享 ${Sky.ic('share',14)}</button></div></div>
 ${factsPanel(p,groups)}`
}
function skyLife(p){
 const mentions=NAVI.events.filter(e=>e.people?.includes(p.i));
 const shows=LIVE_DB.shows.filter(s=>s.cast.includes(p.i)).sort((a,b)=>a.d.localeCompare(b.d));
 const years=new Map();
 shows.forEach(s=>{const key=s.d.slice(0,4);if(!years.has(key))years.set(key,[]);years.get(key).push(s)});
 return `<div class=sn-life>${mentions.length?'<h3>相关历史节点</h3>'+mentions.map(e=>`<button data-guide="history/${e.date.slice(0,4)}/any/any/${e.id}" class=sn-track><b>${safe(e.date)}</b><span>${safe(e.title)}</span>${Sky.ic('next',16)}</button>`).join(''):''}<h3>舞台足迹</h3><p>按已收录的出演日期排列。场次与角色关联，详情请参看公演阵容。</p>
 <div class=chips><button data-guide=history>系列发展时间线 ${Sky.ic('next',14)}</button><button data-pane=live>Live 档案</button></div>
 ${[...years].map(([year,arr])=>`<h4>${year}</h4>${arr.map(s=>Live.network.trigger(s,`<b>${safe(s.d.slice(5))}</b><span>${safe(s.n)} ${safe(s.day||'')}</span>${Sky.ic('next',16)}`,'','sn-track')).join('')}`).join('')||'<p>暂未收录相关出演。</p>'}</div>`
}
