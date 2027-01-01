'use strict';
// Render every person's links. The click test uses an intercepted response,
// never contacts a third party and checks isolation from the original tab.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const {waitProfile,checkProfile}=require('./profile_ready.cjs');
const root=path.resolve(__dirname,'..');
const home=process.env.SITE||pathToFileURL(path.join(root,'index.html')).href;
const version=require('../UPDATE-STATUS.json').version;
const expected=JSON.parse(fs.readFileSync(path.join(root,'data/reading.js'),'utf8').replace(/^window.ATLAS_READING=/,'').trim().slice(0,-1));
const download='https://github.com/imas-atlas/imas-atlas.github.io/releases/download/v'+version+'/iMAS-Atlas-V'+version+'-offline.zip';
const widths=process.argv.slice(2).map(Number);
async function check(browser,width){
 const mobile=width<1000,ctx=await browser.newContext({viewport:{width,height:mobile?850:920},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try {
  const href=new URL('#idols/sm/view/40042',home).href;
  await page.goto(href,{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:90000});
  assert.equal(await page.getAttribute('footer .atlas-zip','href'),download);
  assert.deepEqual(await page.evaluate(()=>ATLAS_READING),expected);
  const offline=await page.evaluate(()=>!!window.EMBED);
  if(offline)await ctx.setOffline(true);
  const summary=await page.evaluate(()=>{
   const people=[...idols,...Directory.staff,...Directory.other,...Directory.real];
   let n=0,m=0;
   const frag=document.createElement('template');
   for(const p of people){
    const k=p.i||p.id,want=ATLAS_READING.entries[k]||{};
    frag.innerHTML=readingPanel(k);
    const all=Array.from(frag.content.querySelectorAll('a'));
    if(all.length!==Object.keys(want).length||new Set(all.map(a=>a.dataset.reading)).size!==all.length)throw Error('链接不完整 '+k);
    if(all.length)n++;
    for(const a of all){
     const key=a.dataset.reading;
     if(a.getAttribute('href')!==want[key]||a.protocol!=='https:'||a.target!=='_blank'||!a.relList.contains('noopener')||!a.relList.contains('noreferrer')||
       a.hreflang!==ATLAS_READING.sites[key][1]||!a.innerText.includes(ATLAS_READING.sites[key][0]))throw Error('外部链接错误 '+k+' '+key);
     m++;
    }
   }
   return [people.length,n,m];
  });
  assert.equal(summary[1],Object.keys(expected.entries).length);
  if(process.env.FULL_READING==='1'){
   const ids=await page.evaluate(()=>[...idols.map(p=>p.i),...Directory.all.filter(p=>p.cat!=='org').map(p=>p.id)]);
   assert.equal(ids.length,summary[0]);
   const opened=new Set();
   for(let offset=0;offset<ids.length;offset+=12){
    const problems=await page.evaluate(batch=>{
     const issues=[];
     for(const id of batch){
      if(typeof id==='number')profile(id,false);
      else Directory.open(id,false);
      const section=modal.querySelector('.atlas-reading');
      const links=Array.from(modal.querySelectorAll('a[data-reading]'));
      const expected=ATLAS_READING.entries[id]||{};
      if(cur!==id||!modal.open||!modal.querySelector('h1')||!!section!==!!links.length||
        links.length!==Object.keys(expected).length||links.some(a=>!a.offsetWidth||
        a.getAttribute('href')!==expected[a.dataset.reading]||a.scrollWidth>a.clientWidth+1)||
        modal.scrollWidth>modal.clientWidth+2)issues.push(id);
     }
     return issues;
    },ids.slice(offset,offset+12));
    assert.deepEqual(problems,[],width+' layout '+problems);
    for(const id of ids.slice(offset,offset+12))opened.add(id);
   }
   assert.equal(opened.size,summary[0]);
   console.log('Opened',width,opened.size);
   await page.evaluate(()=>profile(40042,false));
  }
  const panel=page.locator('#dialog[open] .atlas-reading');
  for(const k of [40042,60015,70003,'kunio','chihiro','hikari','mogamidad','yamamoto']){
   if(k!==40042)await page.evaluate(k=>typeof k==='number'?profile(k,false):Directory.open(k,false),k);
   await panel.waitFor({state:'visible',timeout:15000});
   await panel.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   const available=await panel.evaluate(el=>Array.from(el.querySelectorAll('a')).every(a=>{
    const r=a.getBoundingClientRect();
    return a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }));
   assert.ok(available,'按钮被遮挡 '+width+' '+k);
   const result=await panel.evaluate(async el=>{
    await document.fonts.ready;
    const r=el.getBoundingClientRect();
    return [r.left>=-1&&r.right<=innerWidth+1,[el,...el.querySelectorAll('a')].every(n=>n.scrollWidth<=n.clientWidth+1),el.querySelectorAll('a').length,el.innerText.includes('联网')];
   });
   assert.deepEqual(result,[true,true,Object.keys(expected.entries[k]).length,offline],width+' '+k+' '+result);
   if(process.env.SHOTS){
    fs.mkdirSync(process.env.SHOTS,{recursive:true});
    await panel.screenshot({path:path.join(process.env.SHOTS,'reading-'+width+'-'+k+'.png')});
   }
   if(k===40042){
    await waitProfile(page,href);
    const first=panel.locator('a').first(),target=await first.evaluate(a=>a.href),before=page.url();
    assert.equal(target,expected.entries[k].official);
    await ctx.route(target,r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>OK</title>'}));
    const [tab]=await Promise.all([ctx.waitForEvent('page'),first.click()]);
    await tab.waitForLoadState();
    assert.equal(tab.url(),target);
    assert.deepEqual(await tab.evaluate(()=>[document.title,!!window.opener,document.referrer]),['OK',false,'']);
    await tab.close();
    assert.equal(page.url(),before);
    await checkProfile(page,href);
    assert.ok(await panel.isVisible());
   }
  }
  await page.locator('#dialog .close').first().click();
  await page.locator('footer [data-sky=news]').click();
  const news=page.locator('#dialog[open] h3 + p[data-news-version]');
  assert.equal(await news.getAttribute('data-news-version'),version,'请同步更新 js/sky.js 的版本摘要');
  assert.ok((await news.innerText()).trim());
  assert.equal(await page.locator('#dialog[open] a[href$=".zip"]').getAttribute('href'),download);
  const latest=page.locator('#dialog[open] a[href="https://github.com/imas-atlas/imas-atlas.github.io/releases/latest"]');
  assert.ok(await latest.isVisible());
  assert.equal(await latest.getAttribute('target'),'_blank');
  assert.ok(await latest.evaluate(a=>a.relList.contains('noopener')&&a.relList.contains('noreferrer')));
  await page.locator('dialog[open] [data-act=close]').first().click();
  await page.locator('.sn-header [data-script=hant]').first().click();
  await page.evaluate(()=>profile(40042,false));
  await panel.getByText('延伸閱讀',{exact:true}).waitFor({timeout:5000});
  assert.equal(await panel.locator('a').first().getAttribute('href'),expected.entries['40042'].official);
  if(!offline){
   await page.goto(new URL('links/index.html',home).href);
   assert.equal(await page.getAttribute('footer .atlas-zip','href'),download);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.deepEqual(errors,[]);
  console.log(width,offline?'offline':'site',summary.join(' / '),'new tab, groups, script, ZIP OK');
 } finally {await ctx.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const width of widths.length?widths:[320,390,768,1440])await check(b,width)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
