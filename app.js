'use strict';
const $=s=>document.querySelector(s), db=window.IMAS, idols=db.idols, units=db.groups, people=new Map(idols.map(p=>[p.i,p]));
const glyphs={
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
 gk:['学园偶像大师','学园偶像大师','初星学园  ·  HATSUBOSHI','#ee7948',[60002,60001,60003],'学偶 学园 学院 学マス gk gakumas 初星']
};
let brand='sc',page='idols',unit=-1,sort='unit',kw='',favs=new Set(),detailList=[],dmode='detail',quiz,canSave=true,timer;
const seed=['#4eb5ef','#8a6ad8','#f69633','#ee6996','#ed5b60','#4c9ad8','#13a68d','#645c9c'];
const palettes=['#78c4fb','#e6b1f5','#ffc067','#fb959b','#7d96fa','#8ad1c8','#ec9eca','#94d9e8','#96a0fa','#ffa880','#8ec8ff','#ae9ceb','#87dfce'];
const colors={50011:'#ff95bf',50007:'#6dacf8',50017:'#ffc65e',50005:'#ffa3b2',50006:'#ee85a9',50008:'#efadb9',50016:'#9884f6',50015:'#d68de7',50012:'#73ccba',50021:'#6aacf1',50023:'#9fd4d6',30017:'#54c4a8',60001:'#ff9076',60002:'#93a7f2',60003:'#ffd065'};
const aliases={50011:'樱木 真乃 星组',50005:'あまな Amana',50006:'甜花ちゃん Tenka',50008:'Chiyuki',50017:'八宫巡 八宫惠留',50026:'斑鸠露卡',50028:'郁田晴希 郁田春树',30012:'岛原艾莲娜 岛原艾蕾娜 岛原埃琳娜',30004:'未来',60008:'篠泽广',60003:'藤田琴音',20147:'前川喵',20086:'城崎美嘉',20087:'城崎莉嘉'};
const tabs=[['idols','book','偶像图鉴'],['groups','people','组合一览'],['favs','heart','我的收藏']];
const modal=$('#dialog'),search=$('#search');
const clean=t=>String(t).normalize('NFKC').toLowerCase().replace(/[\s\-_.・·’'@!！]/g,'');
function safe(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function src(k){return window.EMBED?.[k]||'assets/art/'+k+'.webp'}
function mark(b){return brands[b][3]}
function getUnits(b){const x=units.filter(g=>g.brand===b);if(b==='sc')x.splice(1,0,x.splice(3,1)[0]);return x}
function tag(g){return g.brand==='ml'&&g.cn==='TSV'?'TSV':g.name==='Houkago Climax Girls'?'放課後クライマックスガールズ':g.name}
function firstOf(p){return getUnits(p.b).find(g=>g.members.includes(p.i))}
function groupMatch(g,q){return clean(g.name+' '+g.cn+' '+(g.name==='L’Antica'?'暗组 安提卡':g.name==='illumination STARS'?'灯组':g.name==='Houkago Climax Girls'?'放课后高潮女孩 放課後クライマックスガールズ':g.name==='Straylight'?'迷光组':g.name==='SHHis'?'SHHis 嘘组':g.cn==='TSV'?'tri star vision':g.cn==='百万信号灯'?'strawberry pop moon':g.name==='灼熱少女'?'burning girl':'')).includes(q)}
function roster(b){
 let ids=new Set(getUnits(b).flatMap(g=>g.members).filter(i=>people.get(i)?.b===b));
 idols.filter(p=>p.b===b).forEach(p=>ids.add(p.i));return [...ids].map(i=>people.get(i));
}
function belongs(p){return units.filter(g=>g.members.includes(p.i))}
function list(){
 let x;
 if(kw){
 let q=clean(kw);
 x=idols.filter(p=>[p.cn,p.jp,p.yomi,p.cv,p.en,aliases[p.i]||'',brands[p.b][5],brands[p.b][0]].some(t=>clean(t).includes(q))||belongs(p).some(g=>groupMatch(g,q)));
 x.sort((a,b)=>Number(b.b===brand)-Number(a.b===brand));
 }else if(page==='favs')x=[...favs].reverse().map(i=>people.get(i)).filter(Boolean);
 else if(unit>=0)x=units[unit].members.map(i=>people.get(i));
 else x=roster(brand);
 if(sort==='name')x.sort((a,b)=>a.yomi.localeCompare(b.yomi,'ja'));
 if(sort==='born')x.sort((a,b)=>time(a.bd)-time(b.bd));
 if(sort==='age')x.sort((a,b)=>(Number(a.age.match(/\d+/)?.[0])||999)-(Number(b.age.match(/\d+/)?.[0])||999));
 return x;
}
function time(bd){let [m,d]=bd.match(/\d+/g)||[];return Number(m)*32+Number(d)||999}
try{favs=new Set(JSON.parse(localStorage.getItem('imasNavi.likes.v1')||'[]').filter(i=>people.has(i)))}catch(e){canSave=false}
units.forEach((g,i)=>{g.id=i;g.color=g.brand==='sc'?seed[i%seed.length]:palettes[(i+1)%palettes.length]});
function picture(p,kind='',k=p.art,scale=1,alt=true){
 let a=db.anchors[k]||[50,33,1.361,107];
 let h=a[2],z=a[3]/100*scale;
 return `<span class="picture ${kind} b-${p.b}" style="--xx:${-a[0]}%;--yy:${-a[1]}%;--width:${z*100}%;--ratio:${h};--hsize:${Math.round(z*135)}%;--tone:${p.color||colors[p.i]||palettes[p.i%palettes.length]}"><img draggable="false" alt="${alt?safe(p.cn):''}" src="${src(k)}" loading="${kind==='crop'?'lazy':'eager'}"></span>`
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
 const [lab,name,kicker,theme,ids]=brands[brand];
 const skins={sc:['hiori2','mano2','meguru2'],cg:['cgh-rin','cgh-uzuki','cgh-mio']};
 let grp=getUnits(brand),ng=grp.filter(g=>g.kind!=='班级').length;
 return `<section class="hero ${brand}" aria-label="${name}"><div class="hero-inner">
 ${artSky()}
 <div class="cast">${ids.map((id,j)=>`<button data-id="${id}" class="cast-item actor-${j}" title="${people.get(id).cn}" aria-label="查看${people.get(id).cn}">${picture(people.get(id),'lead',skins[brand]?.[j])}</button>`).join('')}</div>
 <div class="intro">
 <div class="kicker">${icon(brand,23)} ${kicker}<i></i></div>
 <h1>${name}<sup>${icon('star',33)}</sup></h1>
 <div class="stat">${roster(brand).length} 位偶像<b></b><span class="long">${ng} ${brand==='cg'?'个代表分组':brand==='as'?'个代表分组':brand==='ml'?'个代表组合':'个组合'}${brand==='gk'?' · 3 个班级':''}</span><span class="compact">${ng} ${['as','cg'].includes(brand)?'个分组':'个组合'}</span></div>
 <button class="primary" data-act="quiz">${icon('play',16)}认人练习</button>
 </div></div></section>`
}
function heart(p){
 let f=favs.has(p.i);
 return `<button class="like ${f?'on':''}" aria-label="${f?'取消收藏':'收藏'}${p.cn}" aria-pressed="${f}" data-like="${p.i}">${icon('heart',18)}</button>`
}
function card(p,context){
 let g=context||firstOf(p),cross=kw||page==='favs',label=cross?brands[p.b][0]:g?tag(g):p.b==='gk'?'初星学园':brands[p.b][0];
 return `<article class="idol"><button class="entry" data-id="${p.i}">${picture(p,'crop')}
 <span class="text"><strong>${safe(p.cn)}</strong><span class="sub"><i style="--c:${cross?mark(p.b):g?.color||mark(p.b)}"></i>${safe(label)}</span></span></button>${heart(p)}</article>`
}
function groupCard(g){
 return `<button data-unit="${g.id}" class="group-card" style="--gc:${g.color}">
 <span class="unit-faces">${g.members.slice(0,5).map(i=>picture(people.get(i),'small')).join('')}${g.members.length>5?`<span class="more">+${g.members.length-5}</span>`:''}</span>
 <span class="title">${safe(tag(g))}${icon('next',18)}</span>
 <span class="g-note">${safe(g.cn)} · ${g.members.length} 人${g.kind!=='组合'?' · '+g.kind:''}</span>
 <span class="explain">${safe(g.intro)}</span></button>`
}
function choices(){
 return `<div class="controls">${!kw&&page==='idols'?`<label class="picker">${icon('people',17)}<select id="unit" aria-label="筛选组合"><option value="-1">全部组合</option>${getUnits(brand).map(g=>`<option value="${g.id}" ${unit===g.id?'selected':''}>${g.cn!==tag(g)?safe(g.cn)+' · ':''}${safe(tag(g))}</option>`).join('')}</select>${icon('down',15)}</label>`:''}
 <label class="picker sorter">${icon('filter',17)}<select id="sort" aria-label="排序方式">${[['unit',page==='favs'?'最近收藏':'默认排序'],['name','五十音序'],['born','按生日'],['age','按年龄']].map(([k,n])=>`<option value="${k}" ${sort===k?'selected':''}>${n}</option>`).join('')}</select>${icon('down',15)}</label></div>`
}
function all(){
 const fav=page==='favs'&&!kw, justGroups=page==='groups'&&!kw;
 document.body.style.setProperty('--theme',mark(brand));
 $('#nav').innerHTML=tabs.map(([k,ic,n])=>`<button data-page="${k}" class="${page===k&&!kw?'on':''}">${icon(ic,19)}${n}</button>`).join('');
 $('#searchbox kbd').hidden=!!search.value;$('#searchbox button').hidden=!search.value;
 $('#projects').hidden=!!kw||fav;
 $('#projects').innerHTML=Object.keys(brands).map(k=>`<button data-brand="${k}" style="--co:${mark(k)}" aria-pressed="${brand===k}">${icon(k,22)}${brands[k][0]}</button>`).join('');
 $('#banner').hidden=!!kw||fav;
 let hh=(!kw&&!fav)?brand:'';
 if($('#banner').dataset.brand!==hh){$('#banner').innerHTML=hh?hero():'';$('#banner').dataset.brand=hh}
 const g=kw||fav||justGroups?null:units[unit],arr=list(),gs=justGroups?getUnits(brand):kw?units.filter(g=>groupMatch(g,clean(kw))):[];
 let title=kw?'搜索结果':fav?'我的收藏':justGroups?'组合一览':'偶像一览';
 $('#list').innerHTML=`<div class="list-head"><h2>${icon('star',27)}${title}<span class="number">${justGroups?gs.length:arr.length}</span></h2>${justGroups?`<button class="text-link" data-page="idols">查看全部偶像 ${icon('arr',17)}</button>`:choices()}</div>
 ${g?`<div class="chosen"><div><h3>${safe(g.name)} <small>${g.cn===g.name?'':safe(g.cn)}</small></h3><p>${safe(g.intro)} <a class="source" href="${safe(g.url)}" target="_blank" rel="noopener noreferrer">出处 ${icon('out',13)}</a></p></div><button data-unit="-1" class="clear-unit">清除筛选 ${icon('x',17)}</button></div>`:''}
 ${gs.length&&kw?`<div class="hits">${gs.map(u=>`<button data-unit="${u.id}">${safe(u.name)} · ${safe(u.cn)} ${icon('next',14)}</button>`).join('')}</div>`:''}
 ${justGroups?`<div class="groups">${gs.map(groupCard).join('')}</div>`:arr.length?`<div class="grid">${arr.map(p=>card(p,g)).join('')}</div>`:`<div class="empty">${icon(fav?'heart':'search',35)}<h3>${fav?'还没有收藏的偶像':'没有找到匹配的偶像'}</h3><p>${fav?'点一下人物卡片右上角的爱心，就能在这里找到收藏。':'试试中文名、日文名、组合或声优名。'}</p><button data-act="home" class="primary">返回偶像图鉴</button></div>`}`;
 if(!kw&&!fav){const x=$('#projects [aria-pressed=true]');if(x)$('#projects').scrollLeft=x.offsetLeft-($('#projects').clientWidth-x.clientWidth)/2}
}


const shuffle=a=>{let z=[...a];for(let j=z.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[z[j],z[k]]=[z[k],z[j]]}return z};
function show(html,mode){
 dmode=mode;modal.className=mode;
 modal.innerHTML=`<button data-act="close" class="close" aria-label="关闭">${icon('x',21)}</button>`+html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 modal.querySelector('.close').focus({preventScroll:true});
}
function hide(){modal.close();modal.innerHTML=''}
let cur;
function profile(id,update=true){
 cur=id;let p=people.get(id);if(!p)return;
 const gr=belongs(p).sort((a,b)=>(b.brand===p.b)-(a.brand===p.b));
 if(update){detailList=list().map(p=>p.i);if(!detailList.includes(id))detailList=roster(p.b).map(p=>p.i)}
 let idx=detailList.indexOf(id);
 const friends=[...new Set(gr.flatMap(g=>g.members))].filter(i=>i!==id).slice(0,6);
 const strip=friends.map(i=>`<button data-id="${i}">${picture(people.get(i),'small')}<span>${people.get(i).cn}</span></button>`).join('');
 const left=`<div class="portrait">${picture(p,'large',p.art,.77)}<span class="bran" style="--brand:${mark(p.b)}">${brands[p.b][0]}</span></div>`;
 show(`<div class="profiling">${left}<div class="story"><div class="profile-name"><h2>${p.cn}</h2>${heart(p)}</div>
 <span class="read">${p.jp!==p.cn?p.jp+'　':''}${p.yomi}</span>
 <p class="bio">${safe(p.bio)}</p>
 <dl>${[['声优',p.cv||'名鉴暂未列出'],['年龄',p.age+(/^\d+$/.test(p.age)?' 岁':'')],['生日',p.bd],['身高',p.height]].map(([k,v])=>`<div><dt>${k}</dt><dd>${safe(v)}</dd></div>`).join('')}</dl>
 ${gr.length?`<h4>相关组合与分组</h4><div class="chips">${gr.map(g=>`<button data-unit="${g.id}">${safe(tag(g))}${g.kind!=='组合'?' · '+g.kind:g.cn==='TSV'?' · '+g.name:g.cn==='花组'?' · 花组':''} ${icon('next',13)}</button>`).join('')}</div>`:''}
 </div></div>
 ${strip?`<div class="friends"><h4>一起认识队友</h4><div>${strip}</div></div>`:''}
 <div class="bottom"><a href="https://idollist.idolmaster-official.jp/search/detail/${id}" target="_blank" rel="noopener">官方名鉴 ${icon('out',14)}</a>${detailList.length>1&&idx!==-1?`<div><button data-act="prev" aria-label="上一位">${icon('back',17)}</button><span>${idx+1} / ${detailList.length}</span><button data-act="next" aria-label="下一位">${icon('next',17)}</button></div>`:''}</div>`,'detail')
}
function like(id){
 const had=favs.has(id);had?favs.delete(id):favs.add(id);
 try{localStorage.setItem('imasNavi.likes.v1',JSON.stringify([...favs]))}catch(e){canSave=false}
 document.querySelectorAll(`[data-like="${id}"]`).forEach(el=>el.outerHTML=heart(people.get(id)));
 if(page==='favs'&&!kw)all();
 const toast=$('#toast');toast.textContent=(had?'已取消收藏':'已收藏 '+people.get(id).cn)+(canSave?'':'（仅本次打开有效）');toast.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('on'),1300)
}
function startQuiz(again=false){
 let pool=roster(brand);
 if(unit>=0&&page==='idols'&&list().length>=2)pool=list();
 let target=again?quiz.mistakes:shuffle(pool).slice(0,5);
 quiz={target,pool,cursor:0,mistakes:[],answered:false};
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
 show(`<div class="q-head">${icon('cards',21)}认人练习　<span>${q.cursor+1} / ${l}</span></div><div class="q-body"><div class="q-caption">${unit>=0&&list().length>1?safe(tag(units[unit])):brands[brand][0]}</div><h2>这位偶像是谁？</h2>${picture(p,'test',p.art,.77,false)}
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
 const clue=related&&related.kind==='组合'?'<span class="clue">'+safe(tag(related))+(related.cn==='花组'?'（花组）':'')+'</span>':'';
 modal.querySelector('.feedback').innerHTML=`<p><b>${ok?'答对了！':'答案是 '+p.cn+'。'}</b>${safe(p.bio)}${clue}</p><button data-act="go" class="primary">${quiz.cursor===quiz.target.length-1?'查看成绩':'下一题'}${icon('arr',18)}</button>`;
 modal.querySelector('.feedback button').focus()
}
function about(){
 show(`<div class="about-body"><h2>关于 iM@S Navi</h2><p>为刚入坑的制作人整理的中文认人图鉴，非官方项目。当前收录六个企划的 333 位偶像。角色资料参照日本官方名鉴，中文译名与简短介绍供入门参考。</p><p>本家 13 人单列，百万现场展示 39 位新成员，跨组仍可查看队友。灰姑娘与百万现场选录代表性组合。部分条目是班级、限定分组或粉丝通称，均单独标注。</p>
 <p>喜欢的偶像会保存在当前浏览器中。切换设备或清除浏览器数据后，收藏不会同步。</p>
 <h4>官方资料与图片</h4><div class="chips">${[['偶像名鉴','https://idollist.idolmaster-official.jp/search'],['本家与百万','https://millionlive-theaterdays.idolmaster-official.jp/idol/'],['灰姑娘','https://cinderellagirls.idolmaster-official.jp/idol/'],['SideM','https://idolmaster-official.jp/sidem/idol/'],['闪耀色彩','https://shinycolors.idolmaster-official.jp/idol/'],['学园偶像大师','https://gakuen.idolmaster-official.jp/idol/']].map(([n,u])=>`<a target="_blank" rel="noopener" href="${u}">${n}${icon('out',15)}</a>`).join('')}</div>
 <p class="note">图片、角色及商标权利归各权利方所有。仅供个人查考。<br>© THE IDOLM@STER™ &amp; © Bandai Namco Entertainment Inc.</p></div>`,'about')
}
function reset(){search.value='';kw='';unit=-1;sort='unit'}
function pageTop(){window.scrollTo({top:0,behavior:'instant'})}
function step(v){const i=detailList.indexOf(cur);if(i>=0&&detailList.length)profile(detailList[(i+v+detailList.length)%detailList.length],false)}
function openUnit(n){
 if(modal.open)hide();reset();page='idols';unit=n;if(n>=0)brand=units[n].brand;all();
 let y=$('#list').getBoundingClientRect().top;if(y<0||y>window.innerHeight*.45)$('#list').scrollIntoView({block:'start'})
}
const actions={prev:()=>step(-1),next:()=>step(1),close:hide,about,home:()=>{reset();page='idols';all();pageTop()},clear:()=>{kw='';search.value='';all();search.focus()},quiz:()=>startQuiz(),retry:()=>startQuiz(true),go:()=>{quiz.cursor++;nextQuiz()}};
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button');if(!btn)return;
 let d=btn.dataset;
 if(d.like)return like(+d.like);
 if(d.id)return profile(+d.id);
 if(d.pick)return answer(btn);
 if(d.act)return actions[d.act]?.();
 if(d.unit!==undefined)return openUnit(+d.unit);
 if(d.page){reset();page=d.page;all();pageTop();return}
 if(d.brand){reset();brand=d.brand;all();pageTop()}
});
document.addEventListener('keydown',ev=>{
 if(modal.open){if(dmode==='detail'&&ev.key==='ArrowRight')step(1);if(dmode==='detail'&&ev.key==='ArrowLeft')step(-1);return}
 if(ev.key==='/'&&ev.target!==search){ev.preventDefault();search.focus()}
 if(ev.key==='Escape'&&ev.target===search){actions.clear();search.blur()}
});
modal.addEventListener('click',e=>{if(e.target!==modal)return;let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()});
$('#list').onchange=e=>{if(e.target.id==='unit'){unit=+e.target.value}else if(e.target.id==='sort'){sort=e.target.value}all()};
search.addEventListener('input',()=>{kw=clean(search.value)?search.value.trim():'';all();pageTop()});
$('#searchbox .ico').innerHTML=icon('search',19);$('#searchbox button').innerHTML=icon('x',16);
$('#loading').remove();all();

