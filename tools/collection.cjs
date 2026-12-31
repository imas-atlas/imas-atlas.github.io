'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const url=process.env.SITE||require('node:url').pathToFileURL(path.join(__dirname,'../index.html')).href;
const req=process.env.TEST_PROXY?{server:process.env.HTTPS_PROXY}:undefined;
async function test(b,w){
 const m=w<=760;
 const context=await b.newContext({viewport:{width:w,height:w===844?390:m?844:934},isMobile:m,hasTouch:m,reducedMotion:'reduce',ignoreHTTPSErrors:!!req});
 const p=await context.newPage(),errors=[];
 const wait=s=>p.waitForSelector(s);
 const click=async s=>{const t=p.locator(s).first();await(m?t.tap():t.click())};
 const go=async h=>{await p.goto(url+'#'+h,{waitUntil:'domcontentloaded',timeout:105000});await p.waitForFunction(()=>typeof ready!=='undefined'&&ready)};
 const check=async k=>{
  await p.waitForTimeout(130);
  const a=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,location.hash,NAVI_RELEASE.version]);
  assert.equal(a[0],a[1],k+' '+a.join(' '));assert.deepEqual(errors,[]);
  if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.SHOTS,w+'-'+k+'.png')})}
  console.log(w,k,a[3],'OK')
 };
 p.setDefaultTimeout(req?70000:26000);
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url().slice(-96))});
 const tab=t=>click('.nx-tabs [data-v="'+t+'"]');
 const library=async()=>{await click('.sn-header .sn-actions [data-page=favs]');await wait('.nx-tabs')};
 try{
  await p.goto(url,{waitUntil:'load',timeout:100000});await wait('.sunrise');
  assert.equal(await p.locator('.sunrise .s-brands button').count(),6);
  assert(await p.evaluate(()=>[...document.querySelectorAll('.sunrise img')].every(t=>t.naturalWidth>0)));
  await check('landing');
  await click('.s-brands button:nth-child(2)');await wait('.nx-intro');await check('brand');
  await click('.nx-intro [data-guide*="groups"]');await click('.group-card');
  await click('.chosen .nx-save');await click('.grid [data-like]');
  await library();assert.equal(await p.locator('.grid .idol').count(),1);await tab('group');await check('group');
  await click('.nx-item .nx-open');await wait('.chosen');await p.goBack();await wait('.nx-item .nx-open');
  await go('find/'+encodeURIComponent('未央 step'));await click('.sf-song [data-l=song]');
  await click('.mu-links .nx-save');await click('.mu-primary .nx-save');
  const rec=JSON.parse(await p.locator('.mu-primary .nx-save').getAttribute('data-pin'));
  assert.equal(rec[0],'version');await check('recording');
  await library();await tab('version');await click('.nx-open');
  await wait('.mu-primary');assert.deepEqual(JSON.parse(await p.locator('.mu-primary .nx-save').getAttribute('data-pin')),rec);
  const link=p.url();
  assert.equal(new URLSearchParams(link.split('?')[1]).get('v'),String(rec[2]));
  await p.goto('about:blank');await p.goto(link,{waitUntil:'domcontentloaded',timeout:110000});await wait('.mu-primary');
  assert.equal(await p.evaluate(()=>Live.snapshot().leadRow),rec[2]);
  await go('live/show/cinderella10th_okinawa_day2~0/23');await wait('.lv-event');
  await click('.lv-event .nx-save');await click('.lv-set [data-track="23"] .nx-save');
  await library();await tab('track');await check('tracks');
  await click('.nx-open');await wait('.lv-set [data-track="23"][open]');await check('return');
  await library();await click('[data-nx=backup]');
  const download=p.waitForEvent('download');await click('[data-nx=export]');
  const f=await download,raw=fs.readFileSync(await f.path()),data=JSON.parse(raw);
  assert.equal(f.suggestedFilename(),'iMAS-Atlas-收藏.json');
  assert.equal(data.format,'imas-atlas/pins/1');
  assert.equal(data.pins.length,5);assert.equal(data.idols.length,1);assert(!data.recent);
  await click('dialog[open] [data-act=close]');await tab('song');await click('.nx-item .nx-save');
  await click('[data-nx=backup]');
  const restore=async buf=>{await p.setInputFiles('#nx-file',{name:'backup.json',mimeType:'application/json',buffer:buf})};
  await restore(Buffer.from('{}'));await p.waitForFunction(()=>document.querySelector('#nx-report').innerText.includes('无法读取'));
  await restore(raw);await p.waitForFunction(()=>document.querySelector('#nx-report').innerText.includes('已合并 1 项'));
  // Old backups must merge, including valid additions alongside duplicates and unknown IDs.
  const extraId=data.idols.includes(10002)?10003:10002;
  const legacy={format:'imas-navi/pins/1',idols:[...data.idols,extraId,-99999],pins:data.pins};
  await restore(Buffer.from(JSON.stringify(legacy)));
  await p.waitForFunction(()=>document.querySelector('#nx-report').innerText.includes('无法识别 1 项'));
  assert.match(await p.innerText('#nx-report'),/已合并 1 项/);
  await check('backup');await click('dialog[open] [data-act=close]');await p.reload({waitUntil:'domcontentloaded',timeout:110000});await wait('.nx-item');
  assert.equal(await p.locator('.nx-item').count(),1);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('imasAtlas.likes.v1'))),[...data.idols,extraId]);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('imasAtlas.library.v1')).pins.length),5);
  await tab('recent');await click('[data-nx=pause]');await click('[data-nx=wipe]');await click('[data-nx=confirm]');assert.equal(await p.locator('.nx-item').count(),0);
  await click('[data-nx=pause]');await check('recent');
  await go('find/'+encodeURIComponent('天海春香 如月千早'));await click('[data-l=joint-open][data-val=sing]');await wait('[data-lsel=pairYear]');
  await click('[data-l=pair-only]');await p.selectOption('[data-lsel=pairYear]','2015');
  await p.selectOption('[data-lsel=pairBrand]','mix');await check('pair');
  const pairHash=await p.evaluate(()=>location.hash);
  assert(pairHash.includes('only=1')&&pairHash.includes('year=2015')&&pairHash.includes('brand=mix'));
  await p.goto('about:blank');await go(pairHash.slice(1));
  assert.equal(await p.inputValue('[data-lsel=pairYear]'),'2015');assert.equal(await p.locator('[data-l=pair-only]').getAttribute('aria-pressed'),'true');
  await click('[data-l=pair-clear]');await wait('.lv-line');
  await click('[data-l=joint][data-val=disc]');await wait('.lv-discs');await click('[data-l=pair-only]');
  assert(await p.evaluate(()=>[...document.querySelectorAll('.lv-discs .lv-people')].every(n=>n.children.length===2)));
  await check('pair-disc');
  await go('live/show/idolmaster_master_expo~11/3');await wait('.lv-set [data-track="3"][open]');
  const duplicate='.lv-set [data-track="3"]',unique=await p.locator(duplicate+' .nx-save').getAttribute('data-pin');
  await click(duplicate+' .nx-save');await library();await tab('track');
  const button=p.locator('.nx-item').filter({hasText:'あっちこっちプリンセス'}).locator('.nx-open');
  await(m?button.tap():button.click());await wait(duplicate+'[open]');
  assert.equal(await p.locator(duplicate+' .nx-save').getAttribute('data-pin'),unique);
  await click(duplicate+' [data-l=song]');await wait('.mu-source');const saved=p.url();
  await p.goto('about:blank');await p.goto(saved,{waitUntil:'domcontentloaded',timeout:105000});await wait('.mu-source');
  assert.match(await p.innerText('.mu-song h1'),/あっちこっちプリンセス/);
  await check('duplicate-position')
 }catch(e){console.error('failed',w,p.url().slice(-135),errors, (await p.innerText('body')).slice(-350));throw e}
 finally{await context.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,proxy:req,args:['--disable-dev-shm-usage']});
 try{for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[320,390,844,1440])await test(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
