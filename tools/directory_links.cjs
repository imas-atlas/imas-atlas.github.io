'use strict';
// Verify the site mounted at /, on a loopback server or a published Pages build.
// The regular acceptance suite separately tests the offline file:// distribution.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const release = require('../UPDATE-STATUS.json');


function serve(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const file = url.pathname === '/' ? 'index.html' : url.pathname==='/links/' ? 'links/index.html' : url.pathname.slice(1);
  // Only expose the static site. Never serve the source tree or Git metadata.
  if (!/^(?:links\/(?:index\.html|links\.css|(?:data|links)\.js)|index\.html|UPDATE-STATUS\.json|release\.js|(?:js|data)\/[\w-]+\.js|css\/[\w-]+\.css|assets\/[\w-]+\/[\w.-]+\.(?:webp|png|jpg|jpeg|svg|woff2))$/.test(file))
    return res.writeHead(404).end();
  const type = {js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',
    svg:'image/svg+xml',png:'image/png',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',woff2:'font/woff2'};
  res.setHeader('Content-Type',type[path.extname(file).slice(1)]);
  fs.createReadStream(path.join(root, file)).on('error',()=>res.writeHead(404).end()).pipe(res);
}


async function check(browser,site,width){
 const mobile=width<=844;
 const ctx=await browser.newContext({viewport:{width,height:width===844?390:mobile?844:970}, isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 const p=await ctx.newPage(),fail=[];
 p.on('pageerror',e=>fail.push(e.message));
 p.on('response',r=>{if(r.status()>=400)fail.push([r.status(),r.url()])});
 p.setDefaultTimeout(30000);
 const one=s=>p.locator(s).first(),click=async s=>mobile?one(s).tap():one(s).click();
 const choose=async(key,id)=>{
  await click('#'+key);await click('#reset-group');await click('#pick-list input[value="'+id+'"]');await click('#pick-done');
 };
 const totals=()=>p.evaluate(()=>[new Set([...document.querySelectorAll('.ld-card')].map(e=>e.dataset.dir)).size,document.querySelectorAll('[data-entry]').length]);
 async function checkState(tag){
  assert.deepEqual(fail,[],tag+' '+JSON.stringify(fail));
  const overflow=await p.evaluate(()=>[...document.querySelectorAll('html,.ld-card,.sn-header,.ld-info,.ld-children')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth-e.clientWidth]));
  assert.deepEqual(overflow,[],tag+' '+width+' '+JSON.stringify(overflow.slice(0,6)));
  if(process.env.SHOTS){
   fs.mkdirSync(process.env.SHOTS,{recursive:true});
   await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+tag+'.png')})
  }
 }
 try{
  await p.goto(site+'links/',{waitUntil:'load',timeout:90000});
  await checkState('directory');
  const counts=release.snapshot.counts;
  assert.deepEqual(await totals(),[counts.siteDirectories,counts.siteLinks]);
  const idsOnPage=()=>p.evaluate(()=>[...document.querySelectorAll('[data-entry]')].map(e=>e.dataset.entry).sort());
  const checkTopics=async()=>{
   const layout=await p.evaluate(()=>[...document.querySelectorAll('#categories button')].map(b=>[
    b.offsetTop,b.offsetWidth,b.scrollWidth,b.querySelector('span').offsetHeight,
    [...b.querySelectorAll('em')].filter(e=>e.offsetHeight>0).length
   ]));
   assert.equal(layout.length,6);
   assert.equal(new Set(layout.map(row=>row[0])).size,width<=700?3:width<1280?2:1);
   assert(layout.every(([,w,scroll,h,examples])=>scroll<=w+1&&h<30&&examples===1),JSON.stringify(layout));
  };
  await checkTopics();
  assert(await p.evaluate(()=>{
   const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
   return new Set(ids).size===ids.length&&[...document.querySelectorAll('.ld-toggle')].every(b=>
    document.getElementById(b.getAttribute('aria-controls'))===b.closest('article').querySelector('.ld-children'));
  }));
  const a=await p.evaluate(()=>[...document.querySelectorAll('[data-entry]')].map(e=>[e.dataset.entry,e.querySelector('.ld-title a').getAttribute('href')]));
  assert.equal(new Set(a.map(x=>x[0])).size,a.length);
  assert.equal(new Set(a.map(x=>x[1])).size,a.length);
  assert.ok(await p.evaluate(()=>Array.from(document.querySelectorAll('main a')).every(a=>a.protocol==='https:'&&a.target==='_blank'&&a.relList.contains('noopener')&&a.relList.contains('noreferrer'))));
  assert.ok(await p.evaluate(()=>ATLAS_SITES.sites.every(d=>d.links.every(l=>AtlasPins.valid(l.id)&&document.querySelector('[data-entry="'+l.id+'"] .ld-title a').getAttribute('href')===l.url))));
  assert.equal(await p.locator('.ld-warn').count(),await p.evaluate(()=>ATLAS_SITES.sites.flatMap(d=>d.links).filter(l=>l.notice).length));
  assert.ok(await p.evaluate(()=>ATLAS_SITES.sites.find(d=>d.id==='tieba').links.every(l=>{
   const u=new URL(l.url);return u.pathname==='/f'&&l.name===l.label&&l.label===u.searchParams.get('kw')+'吧'
  })));
  // Favorites saved before the Tieba links moved to the forum home pages.
  for(const id of ['c978cf76044cad67','04be3d23467b029e','95d3d3dd41989b29'])
   assert.equal(await p.locator('[data-dir=tieba] [data-pin="'+id+'"]').count(),1);
  assert.ok(await p.evaluate(()=>Array.from(document.querySelectorAll('.ld-warn')).every(w=>w.textContent==='⚠ 内容提醒'&&w.closest('[data-entry]'))));
  assert.ok(await p.evaluate(()=>ATLAS_SITES.sites.flatMap(d=>d.links).every(l=>
   !l.referenceOnly||!document.querySelector('[data-entry="'+l.id+'"] .ld-source'))));
  assert.doesNotMatch(await p.locator('#cards').textContent(),/精品区|运营者身份|第 393 串|未实测|可核实/);
  assert.equal(await one('.ld-badge.official').evaluate(b=>getComputedStyle(b).color),'rgb(8, 112, 82)');
  await click('[data-script=hant]');
  assert.equal(await one('h1').innerText(),'站點與社群');
  assert.ok(await p.evaluate(()=>ATLAS_SITES.sites.flatMap(d=>d.links).filter(l=>l.labelLang==='ja').every(l=>
   document.querySelector('[data-entry="'+l.id+'"] .ld-title a').textContent.includes(l.label))));
  await checkTopics();
  await checkState('traditional');
  await click('[data-script=hans]');
  assert.equal(await one('h1').innerText(),'站点与社群');
  assert.equal(await p.locator('[data-dir=youtube] a.ld-main').count(),0);
  const index=await p.evaluate(()=>ATLAS_SITES.sites.flatMap(d=>d.links.map(l=>({
   id:l.id,legacy:d.cat+1,uses:[l.topic,...l.also],dir:d.id,origin:l.origin,description:l.description
  }))));
  assert.equal(await p.locator('[data-dir=bilibili] .ld-head:has-text("BWIKI")').count(),1);
  for(const key of ['works','media','news','community','events']){
   const selector='[data-cat="'+key+'"]',expect=index.filter(l=>l.uses.includes(key)).map(l=>l.id).sort();
   assert.equal(Number(await one(selector+' small').innerText()),expect.length);
   await click(selector);assert.deepEqual(await idsOnPage(),expect);
   assert.equal(new URL(p.url()).searchParams.get('cat'),key);
   assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.ld-item p')].map(e=>e.textContent).sort()),
    index.filter(l=>l.uses.includes(key)).map(l=>l.description).sort());
  }
  await click('[data-cat=""]');
  for(const origin of ['官方','民间','other']){
   await choose('origin',origin);
   assert.deepEqual(await idsOnPage(),index.filter(l=>origin==='other'?!['官方','民间'].includes(l.origin):l.origin===origin).map(l=>l.id).sort());
  }
  await click('[data-clear]');
  for(const terms of [['B站','bilibili','哔哩哔哩'],['BWIKI','B Wiki'],['百科','維基','wiki'],['梗','網絡梗','meme'],['汉化','翻譯'],['加群','交流群'],['同人展','only'],['LV','Live Viewing','影院直播'],['打Call','應援']]){
   await p.fill('#query',terms[0]);const expected=await idsOnPage();assert(expected.length>0,terms[0]);
   for(const term of terms.slice(1)){await p.fill('#query',term);assert.deepEqual(await idsOnPage(),expected,term)}
   if(terms[0]==='B站')assert.deepEqual(expected,index.filter(l=>l.dir==='bilibili').map(l=>l.id).sort());
   if(terms[0]==='BWIKI')assert.equal(expected.length,2);
  }
  for(const [key,expected] of [
    ['SideM Wiki',['c9f5c9996e9d3879','334686b630db7e61']],
    ['GAKUM@S Localization',['ba4eeaee7293f0f5','cb44db6a43da193b']],
    ['Facebook · ANIMONIUM',['501f1c4cdb6f5726']],['Instagram · KOE Official KR',['68be927597772bf1']],
    ['KOE Official KR',['68be927597772bf1','efef1016561243b8']],
    ['ONE FOR ALL',['54a247c4e8df3412']],['Lantis Channel',['2f4d411e76e75407']],
    ['The iDOLM@STER España 招募帖',['208b110f6b79da7b']]
  ]){
   await p.fill('#query',key);const found=await idsOnPage();
   for(const id of expected)assert(found.includes(id),key+' '+id);
  }
  for(const [i,name] of (await p.evaluate(()=>ATLAS_SITES.categories)).entries()){
   await p.fill('#query',name);
   assert.deepEqual(await idsOnPage(),index.filter(l=>l.legacy===i+1).map(l=>l.id).sort());
  }
  await click('#cancel');
  for(let i=1;i<=7;i++){
   await p.goto(site+'links/?cat='+i,{waitUntil:'load',timeout:90000});
   assert.deepEqual(await idsOnPage(),index.filter(l=>l.legacy===i).map(l=>l.id).sort());
  }
  await click('[data-clear]');
  await click('[data-dir=tieba] .ld-toggle');
  await checkState('details');
  assert.equal(await p.locator('[data-dir=tieba] .ld-warn:visible').count(),1);
  await click('[data-dir=tieba] .ld-toggle');
  await click('[data-cat="news"]');await choose('project','sm');await choose('lang','日文');await choose('origin','官方');
  assert.ok((await totals())[1]>0);
  assert.ok(await p.evaluate(()=>Array.from(document.querySelectorAll('.ld-item')).every(e=>e.textContent.includes('日文')&&e.querySelector('.official'))));
  await checkState('filters');
  await click('[data-clear]');
  await p.fill('#query','閃耀色彩');const matches=await totals();assert.ok(matches[1]>0);
  await p.fill('#query','闪耀色彩');assert.deepEqual(await totals(),matches);
  for(const [plain,trad] of [['游戏','遊戲'],['声优','聲優'],['讨论','討論']]){
   await p.fill('#query',plain);const rows=await totals();assert.ok(rows[1]>0);
   await p.fill('#query',trad);assert.deepEqual(await totals(),rows);
  }
  for(const [query,project] of [['GKMS','gk'],['346','cg'],['SideM','sm'],['765','as'],['876','ds'],['百万','ml'],['283','sc']]){
   await p.fill('#query',query);
   assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('[data-entry]')].map(n=>n.dataset.entry).sort()),
    await p.evaluate(k=>ATLAS_SITES.sites.flatMap(d=>d.links).filter(l=>l.projects.includes(k)).map(l=>l.id).sort(),project));
  }
  await p.fill('#query','X');assert.deepEqual(await totals(),[1,await p.evaluate(()=>ATLAS_SITES.sites.find(d=>d.id==='x').links.length)]);
  await p.fill('#query','不存在的站点404');assert.deepEqual(await totals(),[0,0]);
  await click('.ld-empty [data-clear]');
  await p.fill('#query','团结紫吧');assert.deepEqual(await totals(),[1,1]);await checkState('notice');
  const id=await one('[data-pin]').getAttribute('data-pin');
  await click('[data-pin]');await click('#cancel');await click('#saved');
  assert.deepEqual(await totals(),[1,1]);
  await p.reload({waitUntil:'load'});assert.deepEqual(await totals(),[1,1]);
  await click('#more-menu');await checkState('menu');await p.keyboard.press('Escape');
  await click('.sn-actions [data-page=favs]');
  await click('[data-nx=tab][data-v=site]');
  assert.match(await one('#list .empty').innerText(),/已收藏 1/);
  await checkState('pinned');
  await click('[data-nx=backup]');
  const download=p.waitForEvent('download');await click('[data-nx=export]');
  const file=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));assert.deepEqual(file.sites,[id]);
  await p.evaluate(()=>localStorage.removeItem(AtlasPins.key));
  file.sites.push('ffffffffffffffff','https://example.org/');
  await p.setInputFiles('#nx-file',{name:'copy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))});
  await p.waitForFunction(()=>document.querySelector('#nx-report')?.textContent.includes('已合并 1 项'));
  assert.deepEqual(await p.evaluate(()=>[...AtlasPins.read()]),[id]);
  const ids=a.map(([key])=>key).sort();
  await p.setInputFiles('#nx-file',{name:'all.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...file,sites:ids}))});
  await p.waitForFunction(n=>AtlasPins.read().size===n,ids.length);
  const full=p.waitForEvent('download');await click('[data-nx=export]');
  assert.deepEqual(JSON.parse(fs.readFileSync(await (await full).path(),'utf8')).sites.sort(),ids);
  await p.evaluate(id=>AtlasPins.write([id]),id);
  await click('.nx-backup [data-act=close]');await click('.atlas-sites-shortcut');
  await one('[data-pin]').waitFor();await click('[data-pin]');assert.deepEqual(await totals(),[0,0]);
  await click('#logo');await one('.sunrise').waitFor();
  await click('footer .atlas-sites');await one('#site-search').waitFor();
  assert.equal(new URL(p.url()).pathname,'/links/');
  await p.goto(site+'#find/'+encodeURIComponent('巴哈姆特'),{waitUntil:'domcontentloaded'});
  await click('.sf-external-index');
  await p.waitForURL(url=>url.pathname==='/links/'&&url.searchParams.get('q')==='巴哈姆特',{waitUntil:'domcontentloaded'});
  await one('#cards [data-entry]').waitFor();
  assert.equal(await one('#query').inputValue(),'巴哈姆特');assert.ok((await totals())[1]>0);
  await checkState('from-search');
  console.log(width,'directory, scoped filters, warnings, search, backup and return OK');
 }finally{await ctx.close()}
}

(async()=>{
  let server,browser;
  try {
    let site = process.env.SITE;
    if (!site) {
      server=http.createServer(serve);
      await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
      site='http://127.0.0.1:'+server.address().port+'/';
    }
    assert.equal(new URL(site).pathname,'/');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
    for (const w of (process.env.WIDTHS||'390,1440,320,844').split(',').map(Number)) await check(browser,site,w);
  } finally {
    if (browser) await browser.close();
    if (server) server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
