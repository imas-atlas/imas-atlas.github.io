'use strict';
const $=s=>document.querySelector(s), db=window.IMAS, idols=db.idols, units=db.groups.slice().sort((a,b)=>a.uid-b.uid), people=new Map(idols.map(p=>[p.i,p]));
const glyphs={
network:'<path d="m6 15 5-8m2 0 5 8M8 18h8"/><circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/>',
live:'<path d="M3 10v4m4-9v14m5-17v20m5-17v14m4-9v4"/>',
music:'<path d="M9 18V6l12-3v12M9 10l12-3"/><ellipse cx="5.5" cy="18" rx="3.5" ry="3"/><ellipse cx="17.5" cy="15" rx="3.5" ry="3"/>',
book:'<path d="M12 6C10 4 5 3 2 4v15c3-1 8 0 10 2 2-2 7-3 10-2V4c-3-1-8 0-10 2v15"/>',
people:'<circle cx="9" cy="8" r="3.8"/><path d="M2 20v-1a6 6 0 0 1 6-5h2a6 6 0 0 1 6 5v1m0-15.6a3.8 3.8 0 0 1 0 7.2M18 14a6 6 0 0 1 4 6"/>',
heart:'<path d="M20.8 5.9c-2.6-2.8-6.7-2.5-8.8.4-2.1-2.9-6.2-3.2-8.8-.4C-.4 10 2.4 14 12 21 21.6 14 24.4 10 20.8 5.9Z"/>',
search:'<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
as:'<path fill="currentColor" stroke-width="1.25" d="m12 2 3.15 6.6 7.25.88-5.4 5 .98 7.3L12 18l-6.34 3.7L7 14.5l-5.4-5 7.2-.9Z"/>',
cg:'<path d="M4 17 2 6l6 4 4-7 4 7 6-4-2 11Zm1 3h14"/><circle cx="12" cy="13" r="1" fill="currentColor"/>',
ml:'<path d="M10 17V5l11-2v12M10 9l11-2"/><ellipse cx="6.5" cy="17.5" rx="3.5" ry="2.8" fill="currentColor"/><ellipse cx="17.5" cy="15.5" rx="3.5" ry="2.8" fill="currentColor"/>',
sm:'<path fill="currentColor" stroke="none" d="M3 3.5 13.7 12 3 20.5Zm8 0L21.7 12 11 20.5V16l5.1-4L11 8Z"/>',
sc:'<path fill="currentColor" stroke="none" d="M1 16C3.3 9 9 12 23 2c-1.8 7-7.8 10.4-15.1 11.5 3.1.2 6.3-.2 10.1-1.6-1.6 4-6.4 5-12.5 4.2a15 15 0 0 0 7 1.6C10 22 4 22 1 16Z"/>',
gk:'<path d="m2 9 10-5 10 5-10 5-10-5Zm4 3v5q6 5 12 0v-5m4-3v7"/>',
down:'<path d="m6 9 6 6 6-6"/>',next:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',
out:'<path d="M13 4h7v7m0-7L10 14m-1-9H4v15h15v-5"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
star:'<path stroke="none" fill="currentColor" d="M0 13Q9 11 10 2q1 9 10 11-9 1-10 11Q9 14 0 13ZM15 5q4-1 4-5 1 4 5 5-4 1-5 5 0-4-4-5Z"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 6 0 0 1 16 0v1Z"/>',
play:'<path d="M6 4.5q0-1.9 1.8-.9L21 11q1.6 1 0 2L7.8 20.4Q6 21.4 6 19.5Z" fill="currentColor" stroke="none"/>',
cards:'<rect x="6" y="4" width="15" height="17" rx="3"/><path d="M3 17 1.4 5.6A2.2 2.2 0 0 1 3.3 3L14 1m-4 14 2.5 2.5L17 12M10 8h7"/>',
filter:'<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/>',
check:'<path d="M4 12.5 9.5 18 20 6"/>',arr:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
shuffle:'<path d="M3 6h2c5 0 7 12 12 12h4m-3-3 3 3-3 3M3 18h2c1.8 0 3.3-1.5 4.5-3.3M14.6 7.2Q16 6 17 6h4m-3-3 3 3-3 3"/>'
};
function icon(k,n=20){return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${glyphs[k]}</svg>`}
const brands={
 as:['765 本家','765 本家','765PRO ALLSTARS','#ed4978',[10005,10002,10011],'本家 765as allstars imas'],
 cg:['灰姑娘女孩','灰姑娘女孩','CINDERELLA GIRLS','#5679e9',[20083,20084,20146],'灰姑娘 cg 灰灰 deresute 346'],
 ml:['百万现场','百万现场','765 PRODUCTION','#efa618',[30034,30004,30001],'百万 ml mltd theaterdays Million Live 765'],
 sm:['SideM','SideM','315 PRODUCTION','#17ad91',[40026,40034,40015],'315 side m 男团'],
 sc:['闪耀色彩','闪耀色彩','283 PRODUCTION','#168dea',[50007,50011,50017],'283 闪彩 闪耀色彩 SC shinycolors シャニマス'],
 gk:['学园偶像大师','学园偶像大师','初星学园  ·  极月学园','#ee7948',[60002,60001,60003],'学偶 学园 学院 学マス gk gakumas 初星'],
 ds:['Dearly Stars','Dearly Stars','876 PRODUCTION','#775bd0',[70001,70002,40004],'876 DS dearly stars ディアリースターズ'],
 va:['vα-liv','vα-liv','876 PRODUCTION','#c54488',[70003,70004,70005],'ヴイアラ va-liv valiv 876 虚拟偶像'],
 rival:['961 相关','961 相关','961 PRODUCTION','#5863b1',[70006,70007,70008],'961 DIAMANT ZWEIGLANZ 961プロ'],
 st:['星耀季节','星耀季节','STARLIT SEASON','#148e98',[70009],'星耀季节 星耀季節 スタマス starlit season']
};
Object.assign(glyphs,{ds:glyphs.cards,va:glyphs.live,rival:glyphs.as,st:glyphs.star});
let brand='as',page='guide',unit=-1,sort='unit',kw='',favs=new Set(),detailList=[],dmode='detail',quiz,canSave=true,timer;
const seed=['#4eb5ef','#8a6ad8','#f69633','#ee6996','#ed5b60','#4c9ad8','#13a68d','#645c9c'];
const palettes=['#78c4fb','#e6b1f5','#ffc067','#fb959b','#7d96fa','#8ad1c8','#ec9eca','#94d9e8','#96a0fa','#ffa880','#8ec8ff','#ae9ceb','#87dfce'];
const aliases={50011:'樱木 真乃 星组',50005:'あまな Amana',50006:'甜花ちゃん Tenka',50008:'Chiyuki',50017:'八宫巡 八宫惠留',50026:'斑鸠露卡',50028:'郁田晴希 郁田春树',30012:'岛原艾莲娜 岛原艾蕾娜 岛原埃琳娜',30004:'未来',60008:'篠泽广',60003:'藤田琴音',20147:'前川喵',20086:'城崎美嘉',20087:'城崎莉嘉'};
const tabs=[['guide','compass','首页'],['idols','book','人物图鉴'],['groups','people','组合一览'],['relations','network','关系探索'],['songs','music','歌曲图鉴'],['live','live','Live 档案馆'],['favs','heart','我的收藏']];
const modal=$('#dialog'),search=$('#search');
const clean=t=>String(t).normalize('NFKC').toLowerCase().replace(/[\s\-_.・·’'@!！]/g,'');
function safe(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function src(k,kind){return window.EMBED?.[k]||('assets/'+(kind==='lead'&&['s-teru','ml-mirai','ml-haruka','mano2','cgh-rin','gk-saki'].includes(k)?'lead':'art')+'/'+k+'.webp'+(/^(staff-(vocal|dance|visual)|other-yumeko)$/.test(k)?'?v='+NAVI_RELEASE.version:''))}
function mark(b){return brands[b][3]}
// Public ordering never changes permanent group IDs or the original member list.
const starlitRosters=Object.freeze({
 initial:units.find(g=>g.name==='Project LUMINOUS').members,
 extra:[20098,30017,50015],rival:units.find(g=>g.name==='DIAMANT').members
});
const starlitLabels={initial:'初始成员',extra:'追加成员',rival:'对手组合'};
let starlitPart='initial';
function getUnits(b){
 const x=units.filter(g=>g.brand===b);
 if(b!=='ml')return x;
 const sections=[...new Set(x.map(bandLabel))];
 return x.sort((a,b)=>sections.indexOf(bandLabel(a))-sections.indexOf(bandLabel(b))||
 (a.firstRelease||'9999').localeCompare(b.firstRelease||'9999')||a.name.localeCompare(b.name,'ja'))
}
function groupLabel(g){return tag(g)+(g.cn&&g.cn!==tag(g)&&g.cn!==g.name?' · '+g.cn:'')}
function tag(g){return g.brand==='ml'&&g.cn==='TSV'?'TSV':g.name==='Houkago Climax Girls'?'放課後クライマックスガールズ':g.name}
function firstOf(p){return belongs(p).find(g=>g.brand===p.b)||belongs(p)[0]}
const groupKeys=new Map();
function groupSize(g){return g.members.length+(g.guests?.length||0)}
function groupMatch(g,q){
 if(!q)return false;
 if(groupKeys.has(g))return groupKeys.get(g).includes(q);
 const key=norm([g.name,g.cn,g.series||'',g.series==='PJ: REFRAC7IONS'?'PJ7 REFRACTIONS':'',g.name==='#UNICUS'?'ユニクス 组合名募集中':'',...(g.guests||[])].join('|')+'|'+(g.name==='L’Antica'?'暗组 安提卡':g.name==='illumination STARS'?'灯组':g.name==='Houkago Climax Girls'?'放课后高潮女孩 放課後クライマックスガールズ':g.name==='Straylight'?'迷光组':g.name==='SHHis'?'SHHis 嘘组':g.cn==='TSV'?'tri star vision':g.cn==='百万信号灯'?'strawberry pop moon':g.name==='灼熱少女'?'burning girl':''));groupKeys.set(g,key);return key.includes(q)}
const Directory=createDirectory(window.NAVI_PEOPLE);
function roster(b){
 if(b==='ds')return [70001,70002,40004].map(i=>people.get(i));
 if(b==='st')return [...new Set([70009,...starlitRosters.initial])].map(i=>people.get(i));
 if(b==='ml')return idols.filter(p=>p.b===b).sort((a,b)=>a.yomi.localeCompare(b.yomi,'ja')||a.i-b.i);
 let ids=new Set(getUnits(b).flatMap(g=>g.members).filter(i=>people.get(i)?.b===b));
 idols.filter(p=>p.b===b).forEach(p=>ids.add(p.i));return [...ids].map(i=>people.get(i));
}
function belongs(p){return byGroup.get(p.i)}
function list(){
 let x;
 if(kw){
 if(typeof searchIdolMatches==='function'&&!['live','songs','relations'].includes(page))return searchIdolMatches(kw);
 x=matches(norm(kw));
 x.sort((a,b)=>Number(b.b===brand)-Number(a.b===brand));
 }else if(page==='favs')x=[...favs].reverse().map(i=>people.get(i)).filter(Boolean);
 else if(unit>=0)x=units[unit].members.map(i=>people.get(i));
 else if(page==='idols'&&brand==='st'&&starlitPart!=='initial')x=starlitRosters[starlitPart].map(i=>people.get(i));
 else x=roster(brand);
 if(page==='idols')x=x.filter(Directory.isMatch);
 if(sort==='name')x.sort((a,b)=>a.yomi.localeCompare(b.yomi,'ja'));
 if(sort==='born')x.sort((a,b)=>time(a)-time(b));
 if(sort==='age')x.sort((a,b)=>(Number(a.age.match(/\d+/)?.[0])||999)-(Number(b.age.match(/\d+/)?.[0])||999));
 return x;
}
function time(p){return +(naviBirthMD(p)?.replace('-','')||9999)}
try{favs=new Set(JSON.parse(localStorage.getItem('imasAtlas.likes.v1')||'[]').filter(i=>people.has(i)))}catch(e){canSave=false}
units.forEach((g,i)=>{g.id=g.uid;g.color=g.brand==='sc'?seed[i%seed.length]:palettes[(i+1)%palettes.length]});
function picture(p,kind='',k=p.art,scale=1,alt=true){
 let a=db.anchors[k]||[50,33,1.361,107];
 let h=a[2],z=a[3]/100*scale;
 return `<span class="picture ${kind} b-${p.b}" style="--xx:${-a[0]}%;--yy:${-a[1]}%;--width:${z*100}%;--ratio:${h};--hsize:${Math.round(z*135)}%;--tone:${p.color||mark(p.b)}"><img draggable="false" alt="${alt?safe(p.cn):''}" src="${src(k,kind)}" loading="${kind==='crop'||kind==='small'?'lazy':'eager'}"></span>`
}
function artSky(){
 return `<svg viewBox="0 0 1200 244" class="sky" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.15" fill="white" opacity=".58"/></pattern>
 <path id="spark" d="M0 -15Q2 -2 12 0Q2 2 0 15Q-2 2 -12 0Q-2 -2 0 -15" fill="white"/>
 <linearGradient id="veil"><stop stop-color="white" stop-opacity=".73"/><stop offset=".7" stop-color="white" stop-opacity="0"/></linearGradient>
 </defs>
 <path fill="white" opacity=".24" d="M0 100Q400 250 777 -44H0Z"/><path fill="white" opacity=".26" d="M0 198C270 75 410 378 829 -10L600 0Q470 129 0 164Z"/>
 <path fill="white" opacity=".24" d="M0 282 Q700 332 972 -105L800 -22Q430 291 0 223Z"/>
 <path fill="url(#dots)" d="M0 0H260L0 208ZM1200 110v160H786Z"/><path fill="url(#veil)" d="M0 0h650v250H0Z"/>
 <g fill="none" stroke="white" stroke-width="2" opacity=".76"><path d="M-34 195Q454 336 887 -73"/><path d="M1199 103Q1030 282 580 255"/><path d="M204 0Q343 104 640 -16" opacity=".42"/></g>
 <g fill="white" opacity=".5"><path d="M1100 0h60l-260 250H765Z"/><path d="M1200 0v14L936 244h-55Z"/><path d="M670 0h16L435 244H310Z"/></g>
 ${[[30,67,.53],[363,67,1.1],[412,96,.7],[286,185,.72],[441,174,1.1],[715,24,.8],[1150,46,1.7],[1172,76,.52],[1120,82,.61],[807,198,.8],[597,68,.7]].map(([x,y,s])=>`<use href="#spark" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}
 </svg>`
}
function hero(){
 if(Directory.more.includes(brand))return Directory.banner();
 const [lab,name,kicker,theme,ids]=brands[brand];
 const skins={sc:['hiori2','mano2','meguru2'],cg:['cgh-rin','cgh-uzuki','cgh-mio']};
 let grp=getUnits(brand),ng=grp.length;
 return `<section class="hero ${brand}" aria-label="${name}"><div class="hero-inner">
 ${artSky()}
 <div class="cast">${ids.map((id,j)=>`<button data-id="${id}" class="cast-item actor-${j}" title="${people.get(id).cn}" aria-label="查看${people.get(id).cn}">${picture(people.get(id),'lead',skins[brand]?.[j])}</button>`).join('')}</div>
 <div class="intro">
 <div class="kicker">${window.NAVI_MARKS?.brands[brand]?`<img class=sn-badge src="${NAVI_MARKS.brands[brand].src}" alt="${safe(NAVI_MARKS.brands[brand].label)}">`:icon(brand,23)} ${kicker}<i></i></div>
 <h1>${name}<sup>${icon('star',33)}</sup></h1>
 <div class="stat">${roster(brand).length} 位偶像<b></b><span class="long">${ng+' 个分组'}</span><span class="compact">${ng} 个分组</span></div>
 <button class="primary" data-act="quiz">${icon('play',16)}认人练习</button>
 </div></div></section>`
}
function heart(p){
 let f=favs.has(p.i);
 return `<button class="like ${f?'on':''}" aria-label="${f?'取消收藏':'收藏'}${p.cn}" aria-pressed="${f}" data-like="${p.i}">${icon('heart',18)}</button>`
}
function card(p,context){
 let g=context||firstOf(p),cross=kw||page==='favs'||(brand==='st'&&!context),label=cross?brands[p.b][0]:g?tag(g):p.b==='gk'?(p.campus==='goku'?'极月学园':'初星学园'):brands[p.b][0];
 return `<article class="idol"><button class="entry" data-id="${p.i}">${picture(p,'crop')}
 <span class="text"><strong>${safe(p.cn)}</strong><span class="sub"><i style="--c:${cross?mark(p.b):g?.color||mark(p.b)}"></i>${safe(label)}</span></span></button>${heart(p)}</article>`
}
function groupCard(g){
 return `<button data-unit="${g.id}" class="group-card" style="--gc:${g.color}">
 ${window.NAVI_MARKS?.groups[g.name]?`<img class="sn-unit-logo" src="${NAVI_MARKS.groups[g.name].src}" alt="${safe(g.name)}">`:''}<span class="unit-faces">${g.members.slice(0,5).map(i=>picture(people.get(i),'small')).join('')}${g.members.length>5?`<span class="more">+${g.members.length-5}</span>`:''}</span>
 <span class="title">${safe(tag(g))}${icon('next',18)}</span>
 <span class="g-note">${safe(g.cn)} · ${groupSize(g)} 人${g.kind!=='组合'?' · '+g.kind:''}</span>
 <span class="explain">${safe(g.intro)}</span></button>`
}
function choices(){
 return `<div class="controls">${!kw&&page==='idols'&&(brand!=='st'||unit>=0)?`<label class="picker">${icon('people',17)}<select id="unit" aria-label="筛选组合"><option value="-1">全部组合</option>${getUnits(brand).map(g=>`<option value="${g.id}" ${unit===g.id?'selected':''}>${g.cn!==tag(g)?safe(g.cn)+' · ':''}${safe(tag(g))}</option>`).join('')}</select>${icon('down',15)}</label>`:''}
 <label class="picker sorter">${icon('filter',17)}<select id="sort" aria-label="排序方式">${[['unit',page==='favs'?'最近收藏':brand==='ml'&&unit<0?'默认 · 五十音':'默认排序'],['name','五十音序'],['born','按生日'],['age','按年龄']].map(([k,n])=>`<option value="${k}" ${sort===k?'selected':''}>${n}</option>`).join('')}</select>${icon('down',15)}</label></div>`
}
let series='';
function groupGrid(gs) {
 const options=[...new Set(gs.map(bandLabel))];
 const facets=options.length<=1?'':`<div class="series" role="group" aria-label="按系列筛选">${['',...options].map(s=>`<button data-series="${safe(s)}" aria-pressed="${series===s}">${safe(s||'全部')} <span>${gs.filter(g=>!s||bandLabel(g)===s).length}</span></button>`).join('')}</div>`;
 return facets+`<div class="groups">${gs.filter(g=>!series||bandLabel(g)===series).map(groupCard).join('')}</div>`;
}
function otherTeams(g){
 if(!g.crossover)return '';
 return '<details class="v21-sub"><summary>队友在跨组企划中去了哪里？</summary>'+g.members.map(id=>'<div class="st-team"><b>'+safe(people.get(id).cn)+'</b>'+g.crossover.filter(([i])=>i===id).map(([,uid])=>'<button data-unit="'+uid+'">'+safe(tag(units[uid]))+' '+icon('next',13)+'</button>').join('')+'</div>').join('')+'</details>'
}
// An identical cast is useful evidence for a recording, not an artist credit for a named unit.
function matchingRecordings(g,exclude){
 if(g.members.length<2||g.guests?.length)return '';
 const api=Live.network,more=[];
 for(const d of api.docs){
  if(exclude.has(d.key))continue;
  const t=d.records.find(t=>['cd','digital'].includes(t.type)&&!t.partial&&!t.guests.length&&t.ids.length===g.members.length&&t.ids.every(i=>g.members.includes(i))&&!g.musicLinks?.versions?.includes(t.row));
  if(t)more.push(api.songButton(d.key,safe(t.title)+' '+icon('next',14),'v21-track',t))
 }
 if(!more.length)return '';
 return '<details class="v21-sub same-cast"><summary>同阵容录音 · '+more.length+' 首</summary><p>这些版本的演唱者与本组成员一致，具体署名请看唱片资料。</p>'+more.join('')+'</details>'
}
function groupMusicLinks(g){
 const m=g.musicLinks,api=Live.network;
 if(!m)return g.songs.length?'':'<p class="lv-muted">暂未收录以本组名义演唱的代表曲。</p>';
 const versions=(m.versions||[]).map(row=>{
  const t=DISCS.tracks[row],doc=api.music.get(api.songKey(t[0],t[4])),rec=doc?.records.find(x=>x.row===row);
  return rec?api.songButton(doc.key,safe(rec.title)+' · '+rec.ids.length+' 人录音 '+icon('next',14),'v21-track',rec):''
 });
 const stages=(m.stages||[]).map(([id,num])=>{
  const s=LIVE_DB.shows.find(x=>x.id===id),j=s?.tracks.findIndex(r=>r[0]===num);
  return j>=0?api.trigger(s,safe(s.d+' · '+s.day+' · '+s.tracks[j][1]),j,'v21-track v21-stage'):''
 });
 return '<div class="group-music"><p class="lv-muted">'+safe(m.note)+'</p>'+
  (versions.length||stages.length?'<details class="v21-sub"><summary>相关录音与舞台 · '+(versions.length+stages.length)+' 条</summary>'+versions.join('')+stages.join('')+'</details>':'')+'</div>'
}
function groupInfo(g){
 NaviLibrary.visit(['group',g.uid]);
 const api=Live.network,names=new Set(g.songs.map(t=>api.songKey(t,g.brand)));
 const links=g.songs.map(name=>{
  const s={name,ids:g.members,guests:g.guests||[],brand:g.brand};
  return ProfileLinks.song(s,null,safe(name)+icon('next',14),'v21-track')||'<button class=v21-track data-query="'+safe(name)+'">'+safe(name)+' · 搜索</button>'
 });
 const live=[];
 for(const key of names){
  const d=api.music.get(key);
  for(const e of d?.live||[])if(!g.guests?.length&&!e.r[5]&&!/演奏$/.test(api.trackMeta(e.r,e.s))&&e.r[2].length===g.members.length&&g.members.every(i=>e.r[2].includes(i))&&!e.r.external)live.push(e)
 }
 live.sort((a,b)=>b.s.d.localeCompare(a.s.d));
 const others=getUnits(g.brand).filter(x=>x!==g&&x.series!==g.series&&x.members.some(i=>g.members.includes(i))&&x.members.length>1&&x.series);
 const back='<button class=v21-unit-back data-unit-back>'+icon('back',16)+(NaviHistory.has('unit')?' 返回上一页':' 组合一览')+'</button>';
 return back+NaviLibrary.pin(['group',g.uid])+(links.length?'<div class=v21-chips><strong>代表曲</strong>'+links.join('')+'</div>':'')+
  (live.length?'<details class=v21-sub><summary>代表曲的同阵容舞台 · '+live.length+' 条</summary>'+live.map(({s,r,j})=>api.trigger(s,safe(s.d+' · '+r[1]+' · '+api.fullName(s)+' '+(s.day||'')),j,'v21-track v21-stage')).join('')+'</details>':'')+
  groupMusicLinks(g)+matchingRecordings(g,names)+
  (others.length?'<details class=v21-sub><summary>成员参与的其他系列阵容</summary>'+others.map(t=>'<button class=v21-track data-unit="'+t.id+'">'+safe(tag(t))+' · '+safe(t.series)+'</button>').join('')+'</details>':'')
}
function all(){
 const fav=page==='favs'&&!kw, justGroups=page==='groups'&&!kw;
 document.body.style.setProperty('--theme',mark(brand));
 navigation();
 $('#searchbox kbd').hidden=!!search.value;$('#searchbox button').hidden=false;
 $('#searchmode').textContent=({songs:'搜歌曲',live:'搜公演',relations:'搜关系'})[page]||'全站';
 $('#search').setAttribute('aria-label',({songs:'在歌曲中搜索',live:'在公演中搜索',relations:'在人物关系中搜索'})[page]||'全站搜索');
 $('#local-find').hidden=true;
 search.placeholder=page==='relations'?'搜人物、关系或梗':page==='songs'?'歌名、别名、角色或创作者':page==='live'?'搜公演、场馆、人或歌':'搜人物、歌曲、创作者…';
 Directory.sync();Guide.sync();
 $('#pd-more').hidden=!!kw||!['idols','groups'].includes(page);
 if(!$('#pd-more').hidden)$('#pd-more').innerHTML=Directory.shelf();
 if(page==='search'&&!kw){
  if(Live.active)Live.leave();
  $('#projects').hidden=$('#banner').hidden=true;$('#list').className='';
  $('#list').innerHTML='<section class="v21-intro"><h2>全站搜索</h2><p>试试日文、中文、英文或罗马音。用空格把歌名和人物、企划、创作者一起搜。</p><a class="atlas-sites-shortcut" href="links/">查找站点与社群 '+icon('next',15)+'</a></section>';return
 }
 if(page==='people'&&!kw){
  if(Live.active)Live.leave();
  $('#projects').hidden=$('#banner').hidden=true;
  $('#list').className='pd-page';Directory.render();return
 }
 if(page==='guide'&&!kw){
  if(Live.active)Live.leave();
  $('#projects').hidden=$('#banner').hidden=true;
  $('#list').className='ng';Guide.render();skyLanding();return
 }
 if(['live','songs','relations'].includes(page)){
  $('#projects').hidden=true;$('#banner').hidden=true;$('#list').className=page==='relations'?'rel':'lv';Live.render();
  const local=$('#local-find');local.hidden=!!kw||!(Live.isRoot?.()||page==='relations');
  if(!local.hidden)local.innerHTML=icon('search',16)+({songs:'在歌曲中搜索',live:'在公演中搜索',relations:'在人物关系中搜索'})[page];
  return;
 }
 $('#list').className='';
 if(Live.active)Live.leave();
 if(kw&&typeof renderSearch==='function'){
  $('#projects').hidden=$('#banner').hidden=true;
  $('#list').innerHTML=renderSearch(kw);return
 }
 $('#projects').hidden=!!kw||fav;
 $('#projects').innerHTML=Directory.primary.map(k=>`<button data-brand="${k}" style="--co:${mark(k)}" aria-pressed="${brand===k}">${icon(k,22)}${brands[k][0]}</button>`).join('');
 $('#banner').hidden=!!kw||fav;
 let hh=(!kw&&!fav)?brand:'';
 const banner=$('#banner'),cast=hh==='st'?starlitPart:'';
 if(banner.dataset.brand!==hh||banner.dataset.cast!==cast){
  banner.innerHTML=hh?hero():'';banner.dataset.brand=hh;banner.dataset.cast=cast
 }
 const g=kw||fav||justGroups?null:units[unit],arr=list(),gs=justGroups?getUnits(brand):kw?units.filter(g=>groupMatch(g,norm(kw))):[];
 let title=kw?'搜索结果':fav?'我的收藏':justGroups?'组合一览':'偶像一览';
 $('#list').innerHTML=`${page==='idols'&&!kw?Directory.filters():''}<div class="list-head"><h2>${icon('star',27)}${title}<span class="number">${justGroups&&series?gs.filter(x=>bandLabel(x)===series).length+' / '+gs.length:justGroups?gs.length:arr.length}</span></h2>${justGroups?`<button class="text-link" data-page="idols">查看全部偶像 ${icon('arr',17)}</button>`:choices()}</div>
 ${g?`<div class="chosen"><div>${window.NAVI_MARKS?.groups[g.name]?`<a target="_blank" rel="noopener" href="${safe(NAVI_MARKS.groups[g.name].page||NAVI_MARKS.groups[g.name].url)}"><img class=sn-unit-logo src="${NAVI_MARKS.groups[g.name].src}" alt="${safe(g.name)}"></a>`:''}<h3>${safe(g.name)} <small>${g.cn===g.name?'':safe(g.cn)}</small></h3><p>${Guide.annotate(g.intro)} <a class="source" href="${safe(g.url)}" target="_blank" rel="noopener noreferrer">出处 ${icon('out',13)}</a>${g.reference?` <a class="source" href="${safe(g.reference)}" target="_blank" rel="noopener noreferrer">发行资料 ${icon('out',13)}</a>`:''}</p>${groupInfo(g)}${otherTeams(g)}</div><button data-unit="-1" class="clear-unit">清除筛选 ${icon('x',17)}</button></div>`:''}
 ${kw?Guide.hints(kw)+Live.searchHints(kw):''}
 ${gs.length&&kw?`<div class="hits">${gs.map(u=>`<button data-unit="${u.id}">${safe(u.name)} · ${safe(u.cn)} ${icon('next',14)}</button>`).join('')}</div>`:''}
 ${justGroups?groupGrid(gs):arr.length?`<div class="grid">${arr.map(p=>card(p,g)).join('')}</div>`:page==='idols'&&!kw?Directory.empty():`<div class="empty">${icon(fav?'heart':'search',35)}<h3>${fav?'还没有收藏的偶像':'没有找到匹配的偶像'}</h3><p>${fav?'点一下人物卡片右上角的爱心，就能在这里找到收藏。':'试试名字、昵称、组合、声优、梗或歌名。'}</p><button data-page="idols" class="primary">返回偶像图鉴</button></div>`}`;
 if(fav)NaviLibrary.render();
 if(page==='idols'&&!kw)$('#list').insertAdjacentHTML('beforeend',Directory.sideCast());
 if(!kw&&!fav){const x=$('#projects [aria-pressed=true]');if(x)$('#projects').scrollLeft=x.offsetLeft-($('#projects').clientWidth-x.clientWidth)/2}
}


const shuffle=a=>{let z=[...a];for(let j=z.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[z[j],z[k]]=[z[k],z[j]]}return z};
function show(html,mode){
 if(['prefs','about'].includes(mode)&&modal.open&&['detail','person'].includes(dmode)){
  const popup=document.createElement('dialog');popup.className='v21-extra '+mode;popup.setAttribute('aria-label',mode==='prefs'?'更多功能':'关于本站');
  popup.innerHTML='<button data-extra-close class="close" aria-label="关闭">'+icon('x',21)+'</button>'+html;
  document.body.append(popup);popup.addEventListener('close',()=>popup.remove(),{once:true});popup.showModal();
  return
 }
 modal.classList.remove('v21-scrolled');
 if(mode==='detail')modal.setAttribute('aria-label',people.get(cur).cn+' · 人物详情');else modal.setAttribute('aria-label','详情');
 dmode=mode;modal.className=mode;
 modal.innerHTML=`<button data-act="close" class="close" aria-label="关闭">${icon('x',21)}</button>`+html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 if(mode==='detail'){modal.tabIndex=-1;modal.focus({preventScroll:true})}else modal.querySelector('.close').focus({preventScroll:true});
}
function closeLayer(){
 if(['detail','person'].includes(dmode)&&NaviHistory.back('person'))return;
 hide();NaviHistory.save()
}
modal.addEventListener('cancel',e=>{e.preventDefault();closeLayer()});
modal.addEventListener('scroll',()=>{modal.classList.toggle('v21-scrolled',modal.scrollTop>135)},{passive:true});
function hide(){
 // A history change may dismiss the profile while its gallery is on top.
 document.querySelector('dialog.art-pop[open]')?.close();
 modal.close();modal.innerHTML=''
}
const noteClasses={'官方设定':'fact','剧情表现':'plot','社区梗':'fun','玩家解读':'view','游戏传闻':'plot'};
const norm=t=>clean(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/∑/g,'σ').replace(/[♡♪＊*△‼×#！・]/g,'');
const searchNorm=t=>norm(window.AtlasLocale?.fold(t)??t);
const byPerson=new Map(idols.map(p=>[p.i,[]])), byGroup=new Map(idols.map(p=>[p.i,[]]));
for(const g of units) for(const id of g.members) byGroup.get(id).push(g);
for(const t of db.tracks) for(const id of t[2]) byPerson.get(id).push(t);
const songIndex=new Map(),creditIndex=new Map();

function makeSongList(p) {
 const titles=new Set(),songs=[];
 const add=(name,category,unitName,ids,guests=[],brand=p.b,record)=>{
  const key=JSON.stringify([norm(name),[...ids].sort(),[...guests].sort()]);
  if(!name||titles.has(key))return;
  titles.add(key);songs.push({name,category,unitName,ids,guests,brand,record});
 };
 for(const song of p.solo||[])add(song,'个人曲',p.cn,[p.i]);
 for(const g of byGroup.get(p.i))for(const song of g.songs||[]) add(song,g.members.length===1?'个人曲':g.extra||g.kind==='跨企划'?'企划曲':'组合曲',tag(g),g.members,g.guests||[],g.brand);
 for(const [name,label,ids,,guests,record] of byPerson.get(p.i))add(name,ids.length===1&&!guests?.length?'独唱录音':'合唱',label,ids,guests,p.b,record);
 // Keep the complete discography and diversify the opening three cards.
 const leading=[],seen=new Set();
 for(const category of ['个人曲','组合曲','企划曲','合唱','独唱录音']){
  const next=songs.find(s=>s.category===category&&!seen.has(norm(s.name)));
  if(next){leading.push(next);seen.add(norm(next.name))}
 }
 return [...leading,...songs.filter(s=>!leading.includes(s))];
}
for(const p of idols){
 const songs=makeSongList(p);songIndex.set(p.i,songs);
 for(const s of songs){const k=norm(s.name);if(!creditIndex.has(k))creditIndex.set(k,new Set());creditIndex.get(k).add(p)}
}
const keywords=new Map(idols.map(p=>[p.i,[p.cn,p.jp,p.yomi,p.cv,p.pcall,p.roman,p.roman.split(' ').reverse().join(' '),p.en,aliases[p.i]||'',brands[p.b][5],brands[p.b][0],...(p.nickJ||[]),...(p.nickC||[]),...(p.terms||[]),...songIndex.get(p.i).map(s=>s.name)].map(norm)]));
const titles=new Map(idols.map(p=>[p.i,p.notes.map(n=>norm(n[1]))]));
const direct=new Map(idols.map(p=>[p.i,[p.cn,p.jp,p.roman,p.yomi,p.roman.split(' ').reverse().join(' '),...p.terms,...p.nickC,...p.nickJ].map(norm)]));
function matches(q) {
 if(!q)return [];
 const codes={sc:'sc',cg:'cg',ml:'ml',mltd:'ml',sm:'sm',as:'as',gk:'gk',sidem:'sm'};
 if(codes[q])return idols.filter(p=>p.b===codes[q]);
 const exact=idols.filter(p=>direct.get(p.i).includes(q));
 if(exact.length)return exact;
 if(creditIndex.has(q))return [...creditIndex.get(q)];
 const normal=idols.filter(p=>keywords.get(p.i).some(t=>t.includes(q))||byGroup.get(p.i).some(g=>groupMatch(g,q)));
 return normal.length?normal:idols.filter(p=>titles.get(p.i).some(t=>t.includes(q)));
}
function headerData(p) {
 const jp=p.nickJ||[],cn=p.nickC||[];
 return `<span class="read"><span lang="ja">${safe(p.jp)}</span> <span class="kana" lang="ja">${safe(p.yomi)}</span></span>
 <span class="roman" lang="en">${safe(p.roman)}</span>
 ${cn.length||jp.length?`<div class="nicknames">${[["中",cn],["日",jp]].filter(x=>x[1].length).map(([k,x])=>`<span${k==='日'?' lang="ja"':''}><b>${k}</b>${x.map(safe).join('、')}</span>`).join('')}</div>`:''}`;
}
function bandLabel(g){
 if(g.series)return g.series;
 if(g.kind!=='组合')return g.kind;
 return g.brand==='sc'||g.brand==='sm'?'常设组合':'组合';
}
function songDetails(s,id) {
 const center=s.category==='个人曲';
 const hit=ProfileLinks.pick(s,id);
 const caption=hit.row?hit.row.type==='gamecast'||hit.row.type==='game'?'查看版本':'查看本版':hit.choices.length||hit.live.length?'相关记录':'歌曲资料';
 const link=ProfileLinks.render(hit,icon('music',15)+caption+icon('next',14));
 const label=`<span class="track-label">${hit.exact?s.category:"关联曲"}</span><span class="track-info"><strong>${safe(s.name)}</strong>${center?'':`<small>${safe(s.unitName)}　·　${s.ids.length+s.guests.length} 人</small>`}</span>`;
 if(center)return `<div class="track single">${label}${link}</div>`;
 return `<details class="track"><summary>${label}${icon('down',16)}</summary><div class="ensemble">${link}${hit.exact?'':'<p class="cross-note">下列人物来自图鉴分组，实际演唱者请看各版本署名。</p>'}${s.unitName.includes('星耀季节')?'<p class="cross-note">这是游戏《偶像大师 星耀季节》的跨企划阵容。来自不同企划的偶像在游戏里同台演唱。</p>':''}${s.ids.map(i=>{const p=people.get(i);return `<button data-id="${i}" aria-label="查看${p.cn}">${picture(p,'small',p.art,1,false)}${p.cn}</button>`}).join('')}${s.guests.map(label=>`<span class="guest">${safe(label)}</span>`).join('')}</div></details>`;
}
function memberLine(g){
 return `<button class="band-line" data-unit="${g.id}" style="--gc:${g.color}"><span class="l-head"><b>${safe(groupLabel(g))}</b><small>${safe(bandLabel(g))}</small>${icon('next',17)}</span>
 <span class="description">${safe(g.intro)}</span><span class="teammates">${g.members.slice(0,8).map(i=>picture(people.get(i),'small',people.get(i).art,1,false)).join('')}<span>${groupSize(g)} 人</span></span></button>`;
}
function factsPanel(p,gr){
 const citations=p.notes.map((n,i)=>{
 const ref=n[3]||'',web=/^https?:\/\//.test(ref);
 if(!ref)return '';
 return `<div><b>${safe(n[1])}</b>${web?`<a href="${safe(ref)}" target="_blank" rel="noopener noreferrer">${safe(ref.split('/')[2])} ${icon('out',13)}</a>`:`<span>${safe(ref)}</span>`}</div>`;
 }).join('');
 return `
 ${Directory.extra(p)}
 ${Guide.entry('idol',p.i,'从'+p.cn+'开始探索')}
 ${advanced?'':welcomeSpec(p)}
 ${memories(p)}
 ${gr.length?`<div class="quick-bands"><h4>认识队友</h4><div class="chips">${gr.slice(0,4).map(g=>`<button data-unit="${g.id}">${safe(groupLabel(g))} ${icon('next',13)}</button>`).join('')}${gr.length>4?`<button data-pane="groups">全部 ${gr.length} 组</button>`:''}</div></div>`:''}
 ${citations?`<details class="notes-refs" ${advanced?'open':''}><summary>设定与梗的出处 ${icon('down',14)}</summary>${citations}${p.nickRef?`<div><b>日常称呼</b><a href="${safe(p.nickRef)}" target="_blank" rel="noopener noreferrer">${safe(p.nickRef.split('/')[2])} ${icon('out',13)}</a></div>`:''}</details>`:''}`;
}
function tabsFor(id,pane) {
 const p=people.get(id),groups=belongs(p),songs=songIndex.get(id);
 const options=[['facts','个人档案'],['relations','人物关系'],['groups','组合'],['songs','歌曲'],['live','Live'],['history','历程']].filter(([key])=>ProfileLinks.pane(id,key)===key);
 if(!options.some(a=>a[0]===pane))pane='facts';
 let html=`<div class="profile-tabs" role="group" aria-label="人物详情分类"><button data-act="close" class="v21-floatback" aria-label="返回上一页">${icon('back',18)}</button>${options.map(([key,label,n])=>`<button data-pane="${key}" aria-pressed="${pane===key}">${label}${n?`<span>${n}</span>`:''}</button>`).join('')}</div>`;
 if(pane==='relations')return html+Directory.related(id)+Relations.profile(id);
 if(pane==='live')return html+(p.upcoming||[]).map(e=>'<div class="pd-hint pd-upcoming">已公布 · '+e.dates.map(safe).join('、')+'<br><a target="_blank" rel="noopener noreferrer" href="'+safe(e.url)+'">'+safe(e.title)+' '+icon('out',14)+'</a><small>预定出演，暂不计入已举办场次。</small></div>').join('')+Live.profileHTML(id);
 if(pane==='facts')return html+skyFacts(p,groups);
 if(pane==='history')return html+skyLife(p);
 if(pane==='groups')return html+(groups.length?`<div class="bands">${groups.map(memberLine).join('')}</div>`:`<p class="unlisted">暂未收录这位偶像的组合。${songs.length?'可以在「歌曲」里找找合唱过的伙伴。':''}</p>`);
 return html+songPanel(id,songs);
}
let cur,trail=[],activePane='facts';
function savePrevious(){
 if(modal.open&&['person','detail'].includes(dmode)){
  trail.push([cur,activePane,detailList,modal.scrollTop,[...modal.querySelectorAll('details')].map(e=>e.open)]);
  if(trail.length>20)trail.shift()
 }else trail=[]
}
function contextIds(id,btn){
 if(!btn)return page==='idols'&&list().some(p=>p.i===id)?list().map(p=>p.i):[id];
 if(btn.closest('.grid,.sf-person')&&['idols','favs','search'].includes(page))return list().map(p=>p.i);
 const scope=btn.closest('.nc-idols,.nc-liked,.lv-people,.ensemble,.sn-friends,.pd-row,.rn-ranking,.ng-row,.ng-plane,.cast,.ng-cast,.ng-route-cast,.lv-picks,.pd-pills,.ng-people,.rn-people')||btn.parentElement;
 const ids=[...new Set([...scope.querySelectorAll('button[data-id]')].map(b=>+b.dataset.id).filter(i=>people.has(i)))];
 return ids.includes(id)?ids:[id]
}
function profile(id,update=true,pane='facts',btn=null){
 const p=people.get(id);if(!p)return;
 if(update&&modal.open&&dmode==='detail'&&cur===id)return;
 if(update){
  NaviHistory.push('person');
  savePrevious();
  detailList=contextIds(id,btn);
  if(!detailList.includes(id))detailList=[id];
 }
 cur=id;activePane=pane=ProfileLinks.pane(id,pane);
 let idx=detailList.indexOf(id);
 NaviLibrary.visit(['idol',id]);
 show(skyProfile(p,pane,idx),'detail');
 placeLook();

}
function goBack(){
 if(NaviHistory.back("person"))return;
 const prev=trail.pop();if(!prev)return;detailList=prev[2];if(typeof prev[0]==='string')Directory.open(prev[0],false);else profile(prev[0],false,prev[1]);modal.querySelectorAll('details').forEach((e,i)=>{if(prev[4][i])e.open=true});modal.scrollTop=prev[3]
}
function pickPane(name){
 activePane=name=ProfileLinks.pane(cur,name);
 const h=$('#sections');const off=Math.max(0, Math.min(modal.scrollTop,h.getBoundingClientRect().top+modal.scrollTop-16));
 h.innerHTML=tabsFor(cur,name);modal.scrollTop=off;
 h.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}

function like(id){
 const had=favs.has(id);had?favs.delete(id):favs.add(id);
 try{localStorage.setItem('imasAtlas.likes.v1',JSON.stringify([...favs]))}catch(e){canSave=false}
 document.querySelectorAll(`[data-like="${id}"]`).forEach(el=>el.outerHTML=el.classList.contains('sn-heart')?skyHeart(people.get(id)):heart(people.get(id)));
 if(page==='favs'&&!kw||['live','songs','relations'].includes(page)&&Live.isFavorites())all();
 const toast=$('#toast');toast.textContent=(had?'已取消收藏':'已收藏 '+people.get(id).cn)+(canSave?'':'（仅本次打开有效）');toast.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('on'),1300);if(page==='guide'&&!kw)Guide.dailyUpdate()
}
function startQuiz(again=false,range=''){
 const filtered=page==='idols'&&(unit>=0||Directory.snapshot().statusFilter);
 if(!again&&filtered&&!range){
  const count=list().length;
  return show('<div class="v21-quiz"><h2>认人练习</h2><p>选择这轮练习的范围</p><button class=primary data-range="current" '+(count<2?'disabled':'')+'>当前筛选 · '+count+' 位</button><button class=secondary data-range="brand">整个企划 · '+roster(brand).length+' 位</button>'+(count<2?'<p>当前筛选不足两人，换个范围试试。</p>':'')+'</div>','practice')
 }
 let pool=again?quiz.pool:range==='current'?list():roster(brand);
 const title=again?quiz.title:range==='current'?(unit>=0?tag(units[unit]):brands[brand][0]+' · 当前筛选'):brands[brand][0];
 let target=again?quiz.mistakes:shuffle(pool).slice(0,5);
 quiz={target,pool,title,cursor:0,mistakes:[],answered:false};
 nextQuiz();
}
function nextQuiz(){
 const q=quiz,l=q.target.length;
 if(q.cursor===l){
 let failed=q.mistakes.length;
 show(`<div class="score">${icon('star',42)}<h2>${failed?'本轮完成':'全部答对了！'}</h2><p>认对了 ${l-failed} / ${l} 位偶像</p>
 ${failed?`<div class="review">${q.mistakes.map(p=>`<div>${picture(p,'small')}<b>${p.cn}</b></div>`).join('')}</div>`:''}
 <div class="row">${failed?'<button class="secondary" data-act="retry">再认错题</button>':''}<button class="primary" data-act="quiz">再来一轮</button></div></div>`,'practice');return
 }
 q.answered=false;
 const p=q.target[q.cursor];const picks=shuffle([p,...shuffle(q.pool.filter(n=>n!==p)).slice(0,3)]);
 show(`<div class="q-head">${icon('cards',21)}认人练习　<span>${q.cursor+1} / ${l}</span></div><div class="q-body"><div class="q-caption">${safe(quiz.title)}</div><h2>这位偶像是谁？</h2>${picture(p,'test',p.art,.77,false)}
 <div class="options">${picks.map(n=>`<button data-pick="${n.i}">${n.cn}</button>`).join('')}</div>
 <div class="feedback" aria-live="polite"></div></div>`,'practice')
}
function answer(btn){
 if(!quiz||quiz.answered)return;
 quiz.answered=true;
 const p=quiz.target[quiz.cursor],ok=+btn.dataset.pick===p.i;
 modal.querySelectorAll('[data-pick]').forEach(n=>{n.disabled=true;if(+n.dataset.pick===p.i)n.classList.add('correct')});
 if(!ok){btn.classList.add('wrong');quiz.mistakes.push(p)}
 const related=unit>=0&&quiz.pool.length===list().length?units[unit]:firstOf(p);
 const clue=related&&related.kind==='组合'?'<span class="clue">'+safe(groupLabel(related))+'</span>':'';
 modal.querySelector('.feedback').innerHTML=`<p><b>${ok?'答对了！':'答案是 '+p.cn+'。'}</b>${safe(p.bio)}${clue}</p><button data-act="go" class="primary">${quiz.cursor===quiz.target.length-1?'查看成绩':'下一题'}${icon('arr',18)}</button>`;
 modal.querySelector('.feedback button').focus()
}
function about(){
 show(`<div class="about-body"><h2>关于 iM@S Atlas · ${NAVI_RELEASE.version}</h2><p>iM@S Atlas 是由爱好者整理的偶像大师入坑指南与全企划图鉴，非官方项目。当前收录 ${idols.length} 位偶像、${Directory.staff.length} 位工作人员、${Directory.other.length} 位重要角色、${Directory.org.length} 家机构、${Directory.real.length} 位现实制作人员和 ${window.REL_STORIES.length} 条人物手记。角色资料参照日本官方名鉴，中文译名与简短介绍供入门参考。</p><p>首页收录 ${window.NAVI.nodes.length} 个地图节点、${window.NAVI.events.length} 个历史事件及 ${window.NAVI.terms.length} 个词条。点击资料来源可查看原文。入坑建议由本站选编。浏览进度仅在本机保存。</p><p>本家 13 人单列，百万现场展示 39 位新成员，跨组仍可查看队友。灰姑娘与百万现场选录代表性组合。分组还包含班级、限定组合和粉丝通称。歌曲按演唱阵容选录，部分偶像暂无已核实的曲目。</p>
 <p>姓名下的「中」「日」分别列出中文圈和日文圈的常见称呼，也包含角色间的昵称。人物印象里有少量剧情提示。「游戏传闻」来自游戏内的「ウワサ」，「社区梗」和「玩家解读」单独标注。展开人物页的出处可查看参考资料。</p>
 <p>关系探索按人物资料、剧情、声优访谈与社区讨论分别标明出处。录音、游戏名单和 Live 从各自的署名记录统计，交集和路径仅表示资料中的关联。故事卡是选编，含剧透的内容点开可读。</p><p>歌曲图鉴将录音、游戏与 Live 分开统计。唱片版参考日本哥伦比亚、Lantis、各企划官网和アイマスDB，每条发行记录附有核对来源。人物补充资料参考游戏剧情、デレ研、萌娘百科、日中玩家整理和讨论。称呼、组合与歌曲仍在补充中。</p>
 <p>Live 按场次整理。来源包括アイマスDB、官方演出与发行资料、Fami通等演后报道。每场附出处，未收录不代表没有出演。角色与声优分别展示，角色演出、录制音源和真人登台的形式请以原场次资料为准。</p><p>收藏与最近浏览仅保存在当前浏览器。收藏中心可以导出与合并备份，也可以暂停或清空浏览记录。</p>
 <h4>人物与事务所</h4><p>所属与人际关系按作品标注，主线、不同改编与限时合作各有各的阵容。已实装按所属系列历代作品开放的角色统计，包含已结束运营的游戏。直播偶像和对手阵容另列。游戏与 Live 分开核对，本批核对至 ${NAVI_RELEASE.checkedThrough}。幕后制作团队为选录，声优和现实制作人员均与作品角色分开。</p><h4>音乐创作者</h4><p>在歌曲图鉴里点「浏览图鉴」，或在全站搜索框输入创作者与分工。支持日文、简体、已核对别名和常用罗马字。点歌曲可查看原署名、不同版本与资料出处。</p>
 <h4>查看立绘</h4><p>点人物卡上的立绘或放大图标，查看完整立绘。默认按可见内容居中，也可切换至完整画布。双击、双指或滚轮都能缩放，放大后拖动查看，点百分比复位。多张立绘可在全图状态下左右滑动切换。点「出处」核对官方素材或媒体发布的官方资料。部分为半身图、Q 版、介绍卡或游戏画面。只有找到可核验的签名时，才提供独立的「签名」页。</p>
 <h4>官方资料与图片</h4><div class="chips">${[['偶像名鉴','https://idollist.idolmaster-official.jp/search'],['本家与百万','https://millionlive-theaterdays.idolmaster-official.jp/idol/'],['灰姑娘','https://cinderellagirls.idolmaster-official.jp/idol/'],['SideM','https://idolmaster-official.jp/sidem/idol/'],['闪耀色彩','https://shinycolors.idolmaster-official.jp/idol/'],['学园偶像大师','https://gakuen.idolmaster-official.jp/idol/']].map(([n,u])=>`<a target="_blank" rel="noopener" href="${u}">${n}${icon('out',15)}</a>`).join('')}</div>
 <p class="note">图片、角色及商标权利归各权利方所有。仅供个人查考。<br>© THE IDOLM@STER™ &amp; © Bandai Namco Entertainment Inc.</p></div>`,'about')
}
function reset(){starlitPart='initial';document.body.classList.remove('search-open');Directory.clear();series='';search.value='';kw='';unit=-1;sort='unit'}
function pageTop(){window.scrollTo({top:0,behavior:'instant'})}
function step(v){const i=detailList.indexOf(cur);if(i>=0&&detailList.length)profile(detailList[(i+v+detailList.length)%detailList.length],false,activePane)}
function openUnit(n){
 if(modal.open)hide();reset();page='idols';unit=n;if(n>=0)brand=units[n].brand;all();
 let y=$('#list').getBoundingClientRect().top;if(y<0||y>window.innerHeight*.45)$('#list').scrollIntoView({block:'start'})
}
const actions={return:goBack,prev:()=>step(-1),next:()=>step(1),close:closeLayer,about,home:()=>Guide.go('map',true),clear:cancelSearch,quiz:()=>startQuiz(),retry:()=>startQuiz(true),go:()=>{quiz.cursor++;nextQuiz()}};
document.addEventListener('click',ev=>{
 if(ev.target.closest('.art-pop'))return;
 const btn=ev.target.closest('button');if(!btn)return;
 const d=btn.dataset;
 if('sites' in d){location.href=location.protocol==='file:'?'links/index.html':'links/';return}
 if(d.nx)return NaviLibrary.act(d,btn);
 if(d.sky==='copy')return skyAction('copy',btn);
 const popup=btn.closest('.v21-extra');
 if(popup){popup.close();if('extraClose' in d)return}
 if(d.range)return startQuiz(false,d.range);
 if('unitBack' in d){
  if(!NaviHistory.back('unit')){NaviHistory.push('page');reset();page='groups';all();pageTop()}return
 }
 if('calendarJump' in d)return needFull(()=>NaviCalendar.jump());
 if('retry' in d||'loadArchive' in d)return needFull(waitingAction||(()=>{}));
 if(d.sky)return skyAction(d.sky,btn);
 if(d.query)return skySearch(d.query);
 if(d.act==='options')return quickMenu();
 if(d.cut!==undefined)return swapLook(+d.cut);
 if(d.sign)return NaviHistory.openArt(+d.sign,'sign',NaviHistory.look());
 if(d.groupKey){NaviHistory.push('unit');return openUnit(+d.groupKey)}
 if(d.reading)return switchView(d.reading);
 if(d.act==='close')return closeLayer();
 if(d.art)return NaviHistory.openArt(+d.art,'art',Number(d.frame??NaviHistory.look()));
 if(d.score){scoreTabs.set(cur,d.score);pickPane('songs');modal.querySelector('[data-score][aria-pressed=true]')?.focus({preventScroll:true});return}
 if(dmode==='prefs'&&modal.open&&(d.page||d.guide||d.l==='creator'||d.act==='about'))hide();
 if(!ready){
  if(['!reset','!plus','!minus','!info'].includes(d.guide))return Guide.action(d,btn);
  return needFull(()=>applyAction(btn))
 }
 applyAction(btn)
});
function applyAction(btn){
 let d=btn.dataset;
 if(d.starlit&&Object.hasOwn(starlitRosters,d.starlit)){
  NaviHistory.push('page');
  if(modal.open)hide();Guide.exit();reset();brand='st';page='idols';starlitPart=d.starlit;
  all();pageTop();return
 }
 if(d.unit!==undefined)NaviHistory.push('unit');
 else if(d.page||d.brand||d.atlasBrand||d.dir||d.switch||/^!(idols|groups|favs)/.test(d.guide||''))NaviHistory.push('page');
 if(Directory.handle(d))return;
 if(d.guide!==undefined){if(modal.open&&/^!(idols|groups|favs)/.test(d.guide))hide();return Guide.action(d,btn)}
 if(d.page==='guide')return Guide.go('map',true);
 if(d.page){if(modal.open)hide();Guide.exit()}
 else if(page==='guide'&&(d.l!==undefined||d.unit!==undefined||d.rel!==undefined)){
  if(d.unit===undefined)NaviHistory.push('live');
  Guide.depart()
 }
 if(d.rel!==undefined)return Relations.act(d,btn);
 if(d.l!==undefined)return Live.handle(d,btn);
 if(d.like)return like(+d.like);
 if(d.pane)return pickPane(d.pane);
 if(d.series!==undefined){series=d.series;all();const active=$('.series [aria-pressed=true]');active?.focus({preventScroll:true});active?.scrollIntoView({block:'nearest',inline:'nearest'});return}
 if(d.id)return profile(+d.id,true,'facts',btn);
 if(d.pick)return answer(btn);
 if(d.act)return actions[d.act]?.();
 if(d.unit!==undefined)return openUnit(+d.unit);
 if(d.page){reset();page=d.page;if(['live','songs','relations'].includes(page))Live.reset();all();pageTop();return}
 if(d.brand){reset();brand=d.brand;all();pageTop()}
}
document.addEventListener('keydown',ev=>{
 if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.target.closest?.('.art-pop,.v21-extra'))return;
 if(modal.open){
  if(ev.target.closest('input,select,textarea,[data-cut],.profile-tabs,[data-score]'))return;
  if(dmode==='detail'&&['ArrowRight','ArrowLeft'].includes(ev.key)){
   step(ev.key==='ArrowRight'?1:-1);NaviHistory.save()
  }
  return
 }
 if(ready&&!modal.open&&Live.key(ev))return;
 if(ev.key==='/'&&!ev.target.closest('input,select,textarea')){ev.preventDefault();skyAction('search')}
 if(ev.key==='Escape'&&ev.target===search){if(ready)actions.clear();else search.value='';search.blur()}
});
modal.addEventListener('click',e=>{if(e.target!==modal)return;let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeLayer()});
$('#list').onchange=e=>{if(['live','songs','relations'].includes(page))return;if(e.target.id==='unit'){unit=+e.target.value}else if(e.target.id==='sort'){sort=e.target.value}else return;all()};
function runQuery(){
 if(['live','songs','relations'].includes(page))Live.clearRoute();
 kw=norm(search.value)?search.value.trim():'';
 all();pageTop()
}
search.addEventListener('input',event=>{if(!event.isComposing)needFull(runQuery)});
search.addEventListener('compositionend',()=>needFull(runQuery));
$('#searchbox .ico').innerHTML=icon('search',19);$('#searchbox button').innerHTML=icon('x',16);
// Compact phone navigation and two reading modes share the same records and routes.
const viewKey='imasAtlas.reading.v1';
let advanced=false;
try{advanced=localStorage.getItem(viewKey)==='producer'}catch{}
const phoneLabels={guide:'首页',idols:'人物',relations:'关系',songs:'歌曲',live:'Live'};
Object.assign(glyphs,{
 menu:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 swap:'<path d="M3 7h17l-4-4M21 17H4l4 4"/>'
});
function modeLabel(){return advanced?'制作人模式':'新人模式'}
function navigation(){return skyNav()}
function quickMenu(){
 const tile=(d,ic,n)=>'<button '+d+'>'+icon(ic,19)+n+'</button>';
 show(`<div class="pref-wrap"><h2>更多功能</h2>
 <div class="pref-links"><button data-sites>${icon('map',19)}站点与社群</button>${tile('data-page="relations"','network','人物关系')}${tile('data-page="live"','live','Live 档案馆')}${tile('data-dir="real"','cards','幕后制作团队')}${tile('data-dir="staff"','people','工作人员')}${tile('data-dir="org"','map','事务所与学校')}${tile('data-l="creator"','music','音乐创作者')}${tile('data-page="groups"','people','组合一览')}${tile('data-page="favs"','heart','我的收藏')}${tile('data-guide="start"','route','入坑路线')}${tile('data-guide="terms"','book','制作人辞典')}${tile('data-guide="history"','clock','发展时间线')}${tile('data-guide="map/main"','map','企划全景图')}</div>
 <h3>浏览模式</h3>
 <div class="pref-choices">${[['new','新人模式','先看人物特点、代表曲和入门舞台，再按兴趣展开。'],['producer','制作人模式','展开人物手记、发行曲和资料出处，方便对照阵容。']].map(([key,n,t])=>`<button data-reading="${key}" aria-pressed="${advanced===(key==='producer')}"><span><b>${n}</b><small>${t}</small></span>${icon('check',18)}</button>`).join('')}</div>
 <div class="pref-tail"><button data-sky="copy">${Sky.ic('share',16)} 复制当前链接</button><button data-act="about">关于与资料来源 ${icon('next',14)}</button></div><small class="v21-hint">浏览偏好和收藏仅保存在当前浏览器</small></div>`,'prefs')
}
function switchView(value){
 if(advanced!==(value==='producer'))scoreTabs.clear();
 advanced=value==='producer';
 let saved=true;
 try{localStorage.setItem(viewKey,advanced?'producer':'new')}catch{saved=false}
 const inProfile=modal.open&&dmode==='detail';
 if(!inProfile&&modal.open&&dmode!=='person')hide();
 navigation();
 if(inProfile){const y=modal.scrollTop,f=NaviHistory.look();scoreTabs.delete(cur);profile(cur,false,activePane);swapLook(f);modal.scrollTop=y}
 const toast=$('#toast');
 toast.textContent='已切换至'+modeLabel()+(saved?'':' · 仅本次有效');
 clearTimeout(timer);toast.classList.add('on');timer=setTimeout(()=>toast.classList.remove('on'),1350)
}

const scoreTabs=new Map();
function songPanel(id,songs){
 const api=Live.network,{disc,stage}=ProfileLinks.scope(id);
 const parts=[['picks','代表曲',songs.length],['release','发行曲',disc.length],['stage','Live 演唱曲',stage.length]].filter(a=>a[2]);
 const chosen=parts.find(a=>a[0]===scoreTabs.get(id))?.[0]||(advanced&&disc.length?'release':parts[0]?.[0]);
 if(!chosen)return '';
 const switcher='<div class="score-choices" role="group" aria-label="歌曲范围">'+parts.map(([k,n,count])=>`<button data-score="${k}" aria-pressed="${k===chosen}">${n} <b>${count}</b></button>`).join('')+'</div>';
 const tiles=keys=>keys.map(k=>{
  const d=api.music.get(k);if(!d)return '';
  const releases=chosen==='release';
  const data=releases?d.records.filter(t=>!t.partial&&t.ids.includes(id)):d.live.filter(({r})=>!r[5]&&r[2].includes(id));
  const sub=releases?data.length+' 条发行记录':data.length+' 次演唱记录';
  const extra=releases?data.find(t=>t.date)?.date:data[0]?.s.d;
  return api.songButton(k,`<span>${icon(releases?'music':'live',17)}<strong>${safe(d.name)}</strong></span><small>${extra?extra+' · ':''}${sub}${icon('next',14)}</small>`,'score-tile',data[0])
 }).join('');
 const label=chosen==='picks'?'同曲不同阵容分列。关联曲按图鉴分组展示，另列对应版本。':chosen==='release'?'只计明确署名的发行曲，同曲不同版本合并。日期为站内最早署名发行日。':'按曲名合并已核实阵容的演唱，含已标明的预录和角色舞台。日期为最近收录的演出。';
 const body=chosen==='picks'?songs.map(s=>songDetails(s,id)).join(''):tiles(chosen==='release'?disc:stage);
 return switcher+(disc.length?Credits.button(people.get(id).cn,icon('music',16)+' 查看演唱曲的创作者 '+icon('next',14),'mu-all'):'')+'<p class="score-note">'+label+'</p>'+(chosen!=='stage'?Live.moreSongs(id):'')+'<div class="song-list score-list">'+(body||'<p class="unlisted">这一类暂未收录可核实的曲目。</p>')+'</div>'
}
function welcomeSpec(p){
 const api=Live.network;
 const picks=songIndex.get(p.i).map(s=>ProfileLinks.pick(s,p.i));
 const docs=picks.map(h=>h.d).filter(Boolean);
 const best=picks.find(h=>h.row&&h.row.type!=='game'&&h.row.type!=='gamecast');
 const first=best?.d||api.music.get(api.discKeys(p.i)[0]);
 const performance=d=>d?.live.find(({r})=>!r[5]&&r[2].includes(p.i));
 const rec=performance(first)||docs.map(performance).find(Boolean);
 const links=[];
 if(first)links.push(api.songButton(first.key,icon('music',16)+'<span><small>从这首歌开始</small>'+safe(first.name)+'</span>'+icon('next',15),'first-card',best?.row||first.records.find(r=>!r.partial&&r.ids.includes(p.i))));
 if(rec)links.push(api.trigger(rec.s,icon('live',16)+'<span><small>'+safe(rec.s.d+' · '+rec.s.day+' · '+api.trackMeta(rec.r,rec.s))+'</small>'+safe(rec.r[1])+'</span>'+icon('next',15),rec.j,'first-card'));
 if(!links.length)return '';
 return '<div class="welcome-cards">'+links.join('')+'</div>'
}
function memories(p){
 const notes=p.notes.map(([k,h,t])=>`<article class="memory"><div><span class="kind ${noteClasses[k]||'fact'}">${safe(k)}</span><strong>${safe(h)}</strong></div><p>${Guide.annotate(t)}</p></article>`);
 const extra=notes.splice(advanced?notes.length:2);
 return '<div class="fact-list">'+notes.join('')+'</div>'+(extra.length?'<details class="more-memo"><summary>更多人物印象 · '+extra.length+' 条 '+icon('down',15)+'</summary><div class="fact-list">'+extra.join('')+'</div></details>':'')
}
// Keep the six-branch map usable before the concert and record indexes are needed.
// Offline builds insert the same dependencies inline in their original order.
let Live,Relations,Guide,Credits,NaviCalendar;
let ready=false,loadingTask=null,observer,waitingAction=null,waitingAddress='';
// A click or query queued during loading belongs only to that history entry.
function cancelLoadingAction(){
 if(waitingAction===runQuery)search.value='';
 waitingAction=null;waitingAddress=''
}
const openWithMap=()=>/^#?(guide(\/map)?)?$/.test(location.hash);
const NaviHistory=window.NaviHistory=createNaviHistory();
function cancelSearch(){
 if(NaviHistory.back('search'))return;
 if(['live','songs','relations'].includes(page))Live.clearRoute();
 kw=search.value='';document.body.classList.remove('search-open');
 if(page==='search')Guide.go('map',true);
 else all()
}
function startFull(){
 if(waitingAction&&location.href!==waitingAddress)cancelLoadingAction();
 window.ONBOARDING_LIGHT=false;
 NaviCalendar=createCalendar();
 Live=createLive(window.LIVE_DB);
 Credits=createCredits(Live.network);
 Relations=createRelations(Live.network,window.REL_STORIES);
 Guide=createGuide(window.NAVI,Live.network);
 const input=search.value,address=location.hash;
 Live.init();Relations.init();Guide.init();NaviCalendar.wire();
 ready=true;
 window.AtlasSuggest?.loaded();
 $('#loading')?.remove();
 const saved=NaviHistory.loading;
 if(saved?.page){NaviHistory.restore(saved);return}
 if(waitingAction===runQuery){search.value=input;return}
 if(!input&&document.querySelector('.s-hero')&&page==='guide'&&typeof location!=='undefined'&&openWithMap()){
  Guide.dailyUpdate();NaviHistory.save()
 }else{
  if(input){kw=input.trim();search.value=input}
  NaviHistory.renderHash(address)
 }
}
const loadedScripts=new Set();
async function loadBundle(){
 const manifest=$('#extra-bundles'),names=manifest.dataset.files.split(' ');
 const run=f=>new Promise((ok,err)=>{
  const s=document.createElement('script');
  s.src=f+'?v='+manifest.dataset.version;s.async=false;
  s.onload=()=>ok();s.onerror=()=>{s.remove();err(Error(f))};
  document.head.append(s)
 });
 // Later disc files append to the first one. On a failed download, replay just
 // that group from its first file so a retry cannot duplicate partial records.
 const parts=names.filter(f=>/^data\/discs[0-9]+[.]js$/.test(f));
 const jobs=[];
 if(!loadedScripts.has(parts[0]))jobs.push((async()=>{
  await run(parts[0]);
  const more=await Promise.allSettled(parts.slice(1).map(run));
  if(more.some(x=>x.status!=='fulfilled'))throw Error('唱片加载未完成');
  loadedScripts.add(parts[0])
 })());
 for(const name of names){
  if(!parts.includes(name)&&!loadedScripts.has(name))jobs.push(run(name).then(()=>loadedScripts.add(name)))
 }
 const results=await Promise.allSettled(jobs);

 if(!window.NaviTitles||!window.NAVI_TITLES?.[0]||!window.NAVI_BOUNDS||!window.NAVI_MARKS||results.some(x=>x.status!=='fulfilled')||!window.DISCS?.tracks?.length||!window.LIVE_DB?.shows||!window.REL_STORIES||!window.NAVI_ART||!window.IMAS_CREDITS||!window.IMAS_CREATORS||typeof createCredits!=='function'||typeof viewArt!=='function')throw Error('资料载入中断');
 startFull()
}
function needFull(action){
 if(ready){if(action)action();return}
 const badge=$('#load-state');
 if(action){
  waitingAction=action;waitingAddress=location.href;
  badge.hidden=false;
  badge.textContent='正在加载歌曲、演出与关系资料…'
 }
 if(loadingTask)return;
 observer?.disconnect();
 loadingTask=loadBundle().then(()=>{
  badge.hidden=true;
  const next=waitingAction;
  waitingAction=null;waitingAddress='';
  if(next){next();NaviHistory.save()}
 },()=>{
  loadingTask=null;badge.hidden=false;
  badge.innerHTML='资料加载未完成 <button data-retry>重新加载</button>'
 })
}
function boot(){
 if(location.protocol==='file:'){
  document.addEventListener('click',e=>{
   const a=e.target.closest('a[href^="links/"]');
   if(a)a.href='links/index.html'+a.search
  },true)
 }
 $('#logo').innerHTML=Sky.logo;
 if(window.DISCS?.tracks&&window.LIVE_DB){startFull();return}
 window.ONBOARDING_LIGHT=true;
 if(openWithMap()&&!NaviHistory.loading){
  Guide=createGuide(window.NAVI,{docs:[]});
  $('#loading').remove();navigation();
  $('#projects').hidden=$('#banner').hidden=true;
  $('#list').className='ng';Guide.render();skyLanding();
  const daily=$('#ng-daily');
  if(daily){
   daily.innerHTML='<button class="daily-load" data-load-archive>'+icon('star',18)+'打开 iM@S 日历与我的担当'+icon('next',16)+'</button>';
   if('IntersectionObserver' in window){
    observer=new IntersectionObserver(items=>{if(items.some(i=>i.isIntersecting))needFull()},{rootMargin:'280px 0px'});
    observer.observe(daily)
   }
  }
  window.addEventListener('hashchange',()=>{if(!ready&&!waitingAction)needFull(()=>{if(!openWithMap())pageTop()})})
 }else{
  $('#loading').textContent='正在打开 iM@S Atlas…';
  needFull()
 }
}
boot();
