'use strict';
const Sky=(()=>{
const zip=document.querySelector('footer .atlas-zip');
if(zip&&window.NAVI_RELEASE){
 const v=NAVI_RELEASE.version;
 zip.href=`https://github.com/imas-atlas/imas-atlas.github.io/releases/download/v${v}/iMAS-Atlas-V${v}-offline.zip`;
 zip.title=`V${v} · 解压后用浏览器打开 HTML 文件`;
}
const paths={
 works:'M3 5h18v15H3z M3 10h18 M7 5l3 5 M14 5l3 5 M10 13l5 2.5-5 2.5z',
home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
star:'M12 2 15.1 8.6 22 9.2 16.8 14.2 18.1 21.3 12 17.9 5.9 21.3 7.2 14.2 2 9.2 8.9 8.6Z',
idols:'M9.5 12.5A4.5 4.5 0 1 0 9.5 3.5a4.5 4.5 0 1 0 0 9ZM2 21a7.5 7.5 0 0 1 15 0M17 4a4.5 4.5 0 0 1 0 8.1M18 15a6.6 6.6 0 0 1 4 6',
relation:'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 8v4M5 15v-3h14v3',
song:'M9 17V6l12-3v11M9 10l12-3M9 17.5a3.5 2.8-18 1 1-7 1.5 3.5 2.8-18 1 1 7-1.5M21 14.5a3.5 2.8-18 1 1-7 1.5 3.5 2.8-18 1 1 7-1.5',
mic:'M8 10a6.5 6.5 0 1 1 6 6L5 22l-3-3Z M10 5l9 9 M8 10l6 6',
timeline:'M6 8H1V3m.8 5A10 10 0 1 1 2 16M12 7v6l3 2',
heart:'M12 21C-7 9 6-2 12 7 18-2 31 9 12 21Z',
arrow:'M4 12h16m-7-7 7 7-7 7',
next:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
loc:'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 0 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
menu:'M3 6h18M3 12h18M3 18h14',
cal:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2ZM7 2v4M17 2v4M3 10h18M8 14h1m5 0h1m-7 3h1',
compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16.7 7.3l-2.9 6.5-6.5 2.9 2.9-6.5Z',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1V21',
screen:'M3 7q0-2 2-2h14q2 0 2 2v11q0 2-2 2H5q-2 0-2-2Z M10 9l5 3.5-5 3.5Z',
ext:'M14 3h7v7M11 13 21 3M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
share:'M10 8H5q-2 0-2 2v9q0 2 2 2h14q2 0 2-2v-9q0-2-2-2h-5M12 14V2m-4 4 4-4 4 4',
more:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z'
}
const ic=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[name]}"/></svg>`;
const logo=`<div class=s-logo><svg width="47" height="44" viewBox="0 0 52 48"><path d="M29 7 30.5 19 43 20 31 27 30 41 21 33 6 40 15 25 6 18 21 17Z" fill="#1680ff"/><path d="m21 17 8-10 1.5 12L43 20 21 26 6 18Z" fill="#31c8ff"/><path d="M8 29C-9 52 41 28 46 10" fill="none" stroke="#fff" stroke-width="5"/><path d="M8 29C-9 52 41 28 46 10" fill="none" stroke="#1453d6" stroke-width="3"/><path d="M42 0q1 8 9 9-8 1-9 9-1-8-9-9Q41 8 42 0" fill="#ffb900"/><path d="M9 4q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5" fill="#ff628c"/></svg><i>iM<span>@</span>S <b>Atlas</b></i></div>`
const colors=['#f05268','#2779ed','#ff9c13','#15ac89','#9d7dec','#fa7246'];
const brandnames=['765 本家','灰姑娘女孩','百万现场','SideM','闪耀色彩','学园偶像大师']
const tiny=['765PRO','CINDERELLA','MILLION','SideM','SHINY COLORS','GAKUMAS']
const art=k=>window.EMBED?.[k]||'assets/ui/home-'+k+'.webp?v='+NAVI_RELEASE.version;
const reps=[['hd-10002-td',.509,.16,.108],['hd-20084',.518,.282,.195],['hd-30004-td',.49,.181,.113],['hd-40034',.49,.17,.112],['hd-50011-2',.514,.291,.17],['gk-saki',.301,.324,.197]]
const thumb=(i,w,y,x=50)=>{let [k,a,b,c]=typeof i==='number'?reps[i]:i;return `<img alt="" draggable="false" src="${art(k)}" style="height:${w/c}px;left:${x}%;top:${y}px;transform:translate(-${a*100}%,-${b*100}%)">`}
const spark=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 32 32"><path fill="${c}" d="M16 0Q18 14 32 16 18 18 16 32 14 18 0 16 14 14 16 0Z"/></svg>`
const sky=`<div class=s-sprinkles>${Array.from({length:53},(_,i)=>{
 const u=(i*37.5+12+i*i*2.8)%100,v=(i*i*13+2.9*i+15)%96;
 const clr=['#ffe668','#fff','#69caff','#ff95bd','#fff','#fff','#56dcf8'][i%7]
 return `<i style="left:${u}%;top:${v}%;transform:rotate(${i*29}deg)">${i%3?spark(clr,(i%6)*4+8):`<b style="background:${clr}"></b>`}</i>`}).join('')}</div>`
const section=(title,subtitle,more,action='')=>`<div class="s-section s-line"><h2>${spark('#3daeff',24)}${title}</h2><i>${subtitle}</i>${more?`<button data-guide="map/main">${more} ${ic('next',16)}</button>`:action}</div>`
const castOrder=[[3,85,83,90],[4,645,102,89],[1,559,238,138],[5,141,242,87],[2,411,180,105],[0,282,143,115]]
const banners=[['hd-10005-td',.498,.159,.113],['hd-20083',.482,.251,.124],['hd-30001-td',.528,.157,.12],['hd-40015',.459,.177,.113],['hd-50009-3',.416,.28,.217],['gk-kotone',.292,.311,.253]]
function home(){return `<section class="s-hero s-breezy">${sky}<div class="wrap s-hero-inner">
 <div class=s-cast aria-label="天道辉、樱木真乃、岛村卯月、花海咲季、春日未来和天海春香"><div class=s-halo></div>${castOrder.map(([i,x,y,w])=>thumb(i,w,y,x/7.56)).join('')}</div>
 <div class=s-intro>
   <div class=s-hello>Hello, Producer! ${spark('#ffbd16',25)}</div>
   <h1>走进<strong>偶像大师</strong>的世界</h1>
   <p><span>从一位偶像、一首歌、一场 Live，</span><span>探索偶像大师的世界。</span></p>
   <form class=s-search id="sky-search" role="search">${ic('search',24)}<input type=search name="q" placeholder="搜索偶像、歌曲、声优、创作者…" aria-label="搜索全站" autocomplete="off" required><button aria-label="开始搜索">${ic('arrow',22)}</button></form>
   <div class="s-hot pc">支持中文、日文、罗马字和别名</div>
 </div>
</div><svg class=s-wave viewBox="0 0 1440 95" preserveAspectRatio="none"><path fill="#caeaff" d="M0 21Q530 136 1070 49T1500 0V95H0Z"/><path fill="#ffce61" d="M910 86Q1320 7 1440 19V95Z"/><path fill="#fff" d="M0 44Q510 141 1050 67T1450 29V95H0Z"/><path fill="none" stroke="#fff" stroke-width="2" d="M-5 10Q445 132 1023 48T1510 2"/></svg></section>
<div class="wrap s-homebody">${section('六大企划','BRANDS','更多企划与作品')}
<div class=s-brands>${banners.map((p,i)=>`<button class="s-tile" data-guide="map/${Directory.primary[i]}" style="--c:${colors[i]}"><div class=s-brandart>${thumb(p,70,65,57)}<i>0${i+1}</i>${spark('#fff',26)}</div><div class=s-brandtext><b>${brandnames[i]}</b>${ic('next',16)}</div></button>`).join('')}</div>
${section('探索更多','EXPLORE',null,`<button data-calendar-jump>${ic('cal',17)} iM@S 日历</button>`)}
<div class=s-explore>${[
 ['mic','Live 档案馆','找公演、歌单和阵容',0,'data-page="live"'],
 ['timeline','发展时间线','沿着年份回看经典',4,'data-guide="history"'],
 ['book','制作人辞典','查术语、简称与典故',3,'data-guide="terms"'],
 ['compass','新人入坑','选一条路线，认识偶像',1,'data-guide="start"']
].map(([k,n,t,j,action])=>`<button class="s-tile" ${action} style="--c:${colors[j]}"><i>${ic(k,28)}</i><div><b>${n}</b><p>${t}</p></div>${ic('next',17)}</button>`).join('')}</div></div>`}
return {home,logo,ic,sky,spark,zip};
})();
function skyLanding(){
 const hero=document.querySelector('#list>.ng-hero');
 if(!hero)return;
 const home=document.createElement('div');home.className='sunrise';home.innerHTML=Sky.home();
 const cont=hero.querySelector('.ng-continue');
 if(cont)home.querySelector('.s-homebody').prepend(cont);
 hero.replaceWith(home);
 window.AtlasSuggest?.wire(home.querySelector("#sky-search"));
}
function skyTabs(active,compact=false){
 const items=[['guide','首页','home','首页'],['idols','人物图鉴','idols','人物'],['works','作品','works','作品'],['songs','歌曲','song','歌曲'],['live','Live','mic'],['more','更多','more','更多']];
 return items.map(([key,title,ic,mini])=>`<button ${key==='history'?'data-guide="history"':key==='more'?'data-act="options"':'data-page="'+key+'"'} class="nw-${key} ${active===key?'on':''}" ${active===key?'aria-current="page"':''} aria-label="${title}">${Sky.ic(ic,20)}<span>${title}</span><span class="phone-label">${mini||title}</span></button>`).join('')
}
function skyNav(){
 const active=kw?'':page==='people'?'idols':page==='guide'&&location.hash.startsWith('#guide/history')?'history':page;
 $('#nav').innerHTML=skyTabs(active);
 $('#more-menu').innerHTML=icon('menu',22);
 $('#more-menu').title='更多功能';
 $('.sn-actions [data-sky]').innerHTML=icon('search',23);
 $('.sn-actions [data-page]').innerHTML=icon('heart',21)+'<span>我的收藏</span>';
 document.body.dataset.view=kw?'search':page;
}
function skySearch(q){
 needFull(()=>{
  if(page!=='search'||modal.open)NaviHistory.push('search');
  if(modal.open)hide();reset();page='search';search.value=q;kw=q.trim();
  document.body.classList.add('search-open');all();pageTop();search.focus()
 })
}
function skyAction(k,target){
 if(k==='search')return skySearch('');
 if(k==='local'){
  NaviHistory.push('search');document.body.classList.add('search-open');
  pageTop();search.focus();return
 }
 if(k==='share'||k==='copy'){
  const url=new URL(document.querySelector('link[rel="canonical"]').href);
  url.hash=k==='share'||(modal.open&&dmode==='detail')?NaviHistory.personURL():NaviCalendar?.shareHash?.(target?.dataset.cal==='share')||location.hash;
  const fallback=()=>{const e=document.createElement('input');e.value=url.href;e.setAttribute('readonly','');e.setAttribute('aria-label',k==='share'?'人物页面地址':'当前页面地址');e.className='sn-copylink';target.parentElement.querySelector('input')?.remove();target.after(e);e.select();e.onblur=()=>e.remove()};
  if(location.protocol==='file:')return fallback();
  if(navigator.clipboard)navigator.clipboard.writeText(url.href).then(()=>{
   if(!target.dataset.normal)target.dataset.normal=target.innerHTML;
   target.textContent='已复制';clearTimeout(target.restore);
   target.restore=setTimeout(()=>target.innerHTML=target.dataset.normal,1700)
  },fallback);else fallback()
 }
 if(k==='news')needFull(()=>show(`<div class="about-body"><h2>版本与更新</h2><h3>V${NAVI_RELEASE.version} · iM@S Atlas</h3><p data-news-version="2.7.1">作品库补充了故事、玩法、封面和日区手游图标。用组合或季度加集号找到动画，沿着人物和歌曲回看相关作品与现场。</p><p><a href="${Sky.zip.href}" target="_blank" rel="noopener noreferrer">下载离线版（ZIP）</a>，解压后用浏览器打开 HTML 文件。读图鉴、查歌曲和看 Live 歌单都可以离线使用，访问外站需要联网。</p><p>若新版压缩包还在准备，可前往 <a href="https://github.com/imas-atlas/imas-atlas.github.io/releases/latest" target="_blank" rel="noopener noreferrer">最近发布的版本 ↗</a>，在附件中选择文件名以 <b>offline.zip</b> 结尾的压缩包。</p><h4>往期更新</h4><p>主导航新增「作品」。可以按企划和年份找游戏、动画与出版物，从分集查看主要人物和用曲，也可以沿歌曲找到现场记录。人物关系和发展时间线保留在「更多功能」中。</p><p>打开日历后立即刷新，页面也会停在日历的位置。切换到其他页面后，之前的日历跳转不会再移动当前页面。</p><p>从分享链接打开偶像档案时，地址会保留人物和所选立绘。快速切换人物、刷新或使用浏览器前进和后退时，也能回到对应的页面。</p><p>「站点与社群」的 348 个链接现在按五种用途查找。可以单独筛选官方来源，也可以搜索「BWIKI」「加群」「打Call」等关键词。每个链接都有一句介绍，原来的收藏和分享地址仍可用。</p><p>这次为 331 首歌补充了 380 条社区通称和译名。在首页或歌曲页输入熟悉的叫法，就能查到原曲。同一个简称对应多首歌时，可以加上企划名缩小搜索范围。打开歌曲详情的「其他检索名」可查看出处。</p><p>人物档案新增「延伸阅读」。点开官方资料、百科词条或人物专题，原来的档案会留在当前标签页。</p><p>Live 阵容会按屏幕宽度显示剩余人数，横竖屏切换时同步更新。部分公演更换了与场次相符的海报。歌曲详情补充了首发和创作署名依据。</p><h4>图鉴功能</h4><p>首页搜索支持输入联想。右上角可切换简体与繁体。个人档案新增性别，统一了各项字号。企划全景图补上机构标识。</p><p>歌曲与组合按录音和实际演出区分署名，舞台支援单独列示。</p><p><a href="links/">站点与社群</a> 汇集多语种资料、社群、工具和活动入口。可以按企划筛选或收藏常用链接。</p><p>《星耀季节》已区分初始、追加与对手阵容。人物卡分别标明亲属、队友和跨组合作。</p><p>iM@S Atlas · 偶像大师全企划中文图鉴的网址是 <a href="https://imas-atlas.github.io/" target="_blank" rel="noopener">imas-atlas.github.io</a>。如需迁移收藏，请在原站的「我的收藏」中导出备份，再到这里选择「导入与导出」合并收藏。</p><h4>iM@S 日历</h4><p>首页月历可以按企划查生日、回顾往年同日的公演与大事。切换日本时间或设备本地时间，收藏的偶像会在生日当天标上金色星星。点日期下的歌曲可查收录或舞台版本。</p><p>本批核对至 ${NAVI_RELEASE.checkedThrough}。最近收录的公演在 ${NAVI_RELEASE.lastIncluded.show}，发行记录到 ${NAVI_RELEASE.lastIncluded.release}。</p><p>全站支持多语种曲名。输入人物和歌名可以一起查找录音，也可以输入两位偶像的名字查看共同演出。Live 可从命中曲序直达阵容。收藏支持指定版本和演出曲目，可在当前浏览器导入和导出。在歌曲详情可展开其他检索名。</p><p>发展时间线提供历史总览、企划发展图和详细年表。联合活动分别标注实际出演与歌曲关联。年表和公演均为选录，未收录不代表没有发生。</p><p>目前收录 ${people.size} 位偶像、${NAVI_RELEASE.counts.birthday} 位角色的生日、${NAVI_RELEASE.counts.gallery} 张原图、${NAVI_RELEASE.counts.signs} 份独立签名、${units.length} 个组合与分组、${window.NAVI.events.length} 条历史事件、${LIVE_DB.shows.length} 场公演。人物资料按作品核对，部分署名、关系和图像仍在补充。</p><div class="chips"><button data-act="about">关于与资料来源</button><a href="https://github.com/imas-atlas/imas-atlas.github.io/blob/main/CHANGELOG.md" target="_blank" rel="noopener">完整更新记录 ↗</a></div></div>`,'about'))
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='sky-search'||e.defaultPrevented)return;
 e.preventDefault();const q=e.target.elements.q.value.trim();if(q)skySearch(q)
});
document.addEventListener('focusin',e=>{if(e.target.id==='search')document.body.classList.add('search-open')});
document.addEventListener('click',e=>{
 if(page!=='search'&&!kw&&!e.target.closest('.sn-header,#load-state,.sn-top,#local-find')&&!search.value)document.body.classList.remove('search-open')
});
