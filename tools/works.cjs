'use strict';
// Exercise the same routes against the Pages tree and the unzipped, network-disabled package.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), version=JSON.parse(fs.readFileSync(path.join(root,'UPDATE-STATUS.json'))).version;
const site=path.join(root,'index.html'),targets=[site];
if(process.argv[2])targets.push(path.resolve(process.argv[2],'package/extracted/iMAS-Atlas-V'+version+'.html'));

async function test(browser,file,width){
 const offline=file!==site,touch=width<1000,errors=[];
 const base=pathToFileURL(file).href;
 assert(fs.statSync(file).isFile());
 const p=await browser.newPage({viewport:{width,height:width===768?1024:844},hasTouch:touch,isMobile:touch,reducedMotion:'reduce',offline});
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
 p.on('request',r=>{if(offline&&/^https?:/.test(r.url()))errors.push(r.url())});
 const l=s=>p.locator(s).first();
 const wait=sel=>l(sel).waitFor({state:'visible'});
 const go=async(hash,sel)=>{
  await p.goto(base+hash,{waitUntil:'domcontentloaded',timeout:90000});await wait(sel)
 };
 const click=async s=>touch?l(s).tap():l(s).click();
 const back=async sel=>{await p.goBack();await wait(sel)};
 const check=async()=>{
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&!document.querySelector('path[d="undefined"]')));
  assert.deepEqual(errors,[])
 };
 try{
  await go('#works','#wk-q');await check();
  assert.equal(await p.locator('.wk-rail .wk-card').count(),9);
  // An identical address can produce popstate without a subsequent hashchange.
  await p.goto(base+'#works',{waitUntil:'domcontentloaded',timeout:90000});
  await wait('#wk-q');
  await click('.wk-rail [data-work="#works/V001"]');await wait('.wk-chapters');
  await p.waitForFunction(()=>location.hash==='#works/V001'&&history.state?.imas21?.hash===location.hash);
  await back('#wk-q');
  await l('#wk-q').fill('島村卯月');await wait('.wk-matches button[data-work^="#works/V017/1?"]');
  await click('.wk-matches button[data-work^="#works/V017/1?"]');await wait('.wk-episode');
  await click('.wk-scene summary');await wait('.wk-scene[open]');
  await click('[data-script=hant]:visible');await wait('html[lang=zh-Hant]');
  assert((await l('.wk-episode ul').textContent()).includes('渋谷凛'));
  await click('[data-script=hans]:visible');await check();
  await click('.wk-episode [data-id="20084"]');await wait('#dialog[open] .wk-linked');
  await click('#dialog .wk-linked summary');await click('#dialog .wk-linked [data-work="V017/1"]');
  await wait('.wk-episode');await back('#dialog[open]');await back('.wk-scene[open]');await back('#wk-q');
  assert.equal(await l('#wk-q').inputValue(),'島村卯月');
  await l('#wk-q').fill('无匹配条目9876');await wait('.wk-empty');
  await click('.wk-empty button');await click('[data-wk=group][data-value=游戏]');
  await l('[data-wk=brand]').selectOption('百万现场');await l('[data-wk=year]').selectOption('2017');
  await click('.wk-card[data-work^="#works/G025"]');await wait('.wk-store a');
  assert.equal(await p.locator('.wk-store a[target=_blank][rel~="noopener"]').count(),2);
  await p.reload({waitUntil:'domcontentloaded',timeout:90000});await wait('.wk-store a');
  await p.waitForFunction(()=>document.querySelector('.wk-head img')?.naturalWidth>0);
  if(offline)assert((await l('.wk-head img').getAttribute('src')).startsWith('data:image/webp;base64,'));
  await check();await back('#wk-q');assert.equal(await l('[data-wk=year]').inputValue(),'2017');
  await go('#works/V004/13','.wk-episode');
  await click('.wk-episode li [data-l=song]');await wait('.wk-linked summary');
  await click('.wk-linked summary');await click('.wk-linked [data-work="V004/13"]');await wait('.wk-episode');
  await click('.wk-episode li details summary');await click('.wk-episode details[open] [data-show]');
  await wait('.lv-event ~ .wk-linked summary');await click('.lv-event ~ .wk-linked summary');
  await click('.lv-event ~ .wk-linked [data-work="V004/13"]');await wait('.wk-episode');
  await go('#works/V069/1','.wk-episode');
  await click('.wk-episode > .wk-linked summary');await click('.wk-episode > .wk-linked [data-show]');
  await click('.lv-event ~ .wk-linked summary');await click('.lv-event ~ .wk-linked [data-work="V069/1"]');
  await wait('.wk-episode');
  await go('#live/show/10th_day1~0','.lv-event');
  await click('.lv-event ~ .wk-linked summary');await click('.lv-event ~ .wk-linked [data-guide^="terms/"]');
  await wait('#ng-term-focus .wk-linked');
  await go('#works/G033','.wk-head');await click('.wk-head + .wk-block [data-guide^="history/"]');
  await click('[data-work=G033]');await click('[data-starlit=initial]');await wait('.st-roles');
  await go('#works/V001/1','.wk-episode');
  assert.equal(await p.locator('.wk-episode [data-id],.wk-episode [data-person],.wk-episode [data-l]').count(),0);
  await click('.wk-turn [data-work="#works/V001/2"]');await wait('.wk-turn [data-work="#works/V001/3"]');
  await back('.wk-turn [data-work="#works/V001/2"]');
  await go('#works/V018/1','.wk-empty');
  await click('#nav [data-page=guide]');await wait('#sky-search input');
  await l('#sky-search input').fill('学マス');await click('#suggestions [data-work=G037]');await wait('.wk-store');
  await click('#nav [data-page=guide]');await l('#sky-search input').fill('本家動畫');await click('#suggestions .suggest-all');
  await click('.sf-media [data-work=V004]');await wait('.wk-chapters');await check();
  const counts=await p.evaluate(()=>{
   const {items,episodes}=ATLAS_WORKS;
   const show=h=>{AtlasWorks.read('#works/'+h);AtlasWorks.render()};
   let stores=0,links=0,cast=0;
   for(const w of items){
    show(w.id);const entry=document.querySelector('.wk-head');
    if(!entry||!entry.querySelector('.wk-sources a')||entry.querySelector('path[d="undefined"]'))throw Error(w.id);
    stores+=entry.querySelectorAll('.wk-store a[target="_blank"]').length;
    if(widthCheck()||document.querySelectorAll('.wk-chapters button').length!==episodes.filter(e=>e.work===w.id).length)throw Error('layout/episodes '+w.id)
   }
   function widthCheck(){return document.documentElement.scrollWidth>innerWidth+2}
   const shows=new Map(LIVE_DB.shows.map(s=>[s.id,s]));
   for(const e of episodes){
    show(e.work+'/'+e.no);const entry=document.querySelector('.wk-episode');
    if(!entry||entry.querySelectorAll('li').length!==e.songs.length||widthCheck())throw Error('cues/layout '+e.work+'/'+e.no);
    const persons=entry.querySelectorAll('[data-id],[data-person]');
    if(persons.length!==(e.work==='V001'?0:e.people.length))throw Error('cast '+e.work+'/'+e.no);
    cast+=persons.length;
    for(const b of entry.querySelectorAll('[data-show]')){
     if(b.closest('.wk-linked')){
      if(!shows.has(b.dataset.show)||!ATLAS_WORKS.moments.some(m=>m.show===b.dataset.show&&m.work===e.work&&m.no===e.no))throw Error('moment '+e.work+'/'+e.no);
      continue
     }
     const r=shows.get(b.dataset.show)?.tracks[b.dataset.j],k=b.closest('li').querySelector('[data-key]')?.dataset.key;
     if(!k||r?.key!==k)throw Error('track '+e.work+'/'+e.no);
     links++
    }
   }
   return {works:items.length,episodes:episodes.length,stores,links,cast}
  });
  assert.equal(counts.stores,10);assert.equal(counts.episodes,137);assert(counts.works>0&&counts.cast>0&&counts.links>0);
  await check();console.log(offline?'offline':'site',width,JSON.stringify(counts),'OK')
 }catch(e){console.error(width,p.url().slice(-135),errors.slice(0,3));throw e}finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const f of targets)for(const width of [390,768,1440,320])await test(b,f,width)}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,950));process.exitCode=1});
