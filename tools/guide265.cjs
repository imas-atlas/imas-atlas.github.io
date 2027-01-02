'use strict';
// Exercise the only public entry, the legacy progress record, and actual browser navigation.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const site=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
async function inspect(browser,width){
 const mobile=width<761;
 const p=await browser.newPage({viewport:{width,height:width===844?390:mobile?844:900},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack.slice(0,400)));p.setDefaultTimeout(15000);
 const wait=s=>p.waitForSelector(s),click=s=>{const el=p.locator(s).first();return mobile?el.tap():el.click()};
 const go=async (path,selector)=>{await p.goto(site+'#'+path,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForSelector(selector,{timeout:90000})};
 const check=async label=>{
  const extra=await p.evaluate(()=>[...document.querySelectorAll('html,dialog[open],.ng-panel,.ng-selectors,.ng-options,.ng-scopes,.ng-tools,.ng-stage,.ng-lanes,.ng-resume,.ng-start,.ng-scope,.rn-game')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth]));
  assert.deepEqual(errors,[],label);assert.deepEqual(extra,[],label)
 };
 const close=async()=>{await click('#dialog[open] .close');await p.waitForSelector('#dialog[open]',{state:'hidden'})};
 const tab=k=>click('.ng-tools [data-guide="start'+(k?'/'+k:'')+'"]');
 const none=async selector=>assert.equal(await p.locator(selector).count(),0,selector);
 const hiddenFeatures='[data-guide^="start"],[data-act=quiz],[data-rel=quiz],[data-l=stage],[data-reading=producer],[data-reading=beginner]';
 try{
  await p.addInitScript(()=>{if(!localStorage.getItem('imasAtlas.continue.1'))localStorage.setItem('imasAtlas.continue.1','start/intro//2')});
  await go('guide','.s-explore');
  const cards=await p.locator('.s-explore b').allTextContents();
  assert.deepEqual(cards,['Live 档案馆','发展时间线','制作人辞典','新人入坑']);
  assert.equal(await p.textContent('.s-intro p'),'从一位偶像、一首歌、一场 Live，探索偶像大师的世界。');
  assert.equal(await p.locator(hiddenFeatures).count(),1);
  await none('.ng-resume,#ng-return:visible');
  await click('.s-explore [data-guide=start]');await p.waitForSelector('.ng-lanes',{timeout:90000});
  assert.equal(await p.locator('.ng-lane').count(),6);assert.equal(await p.locator('.ng-tools button').count(),4);
  await check('home and routes');
  await click('.ng-resume [data-guide="start/intro//2"]');
  await p.selectOption('#ng-intro-brand','start/intro//2/cg');
  await wait('.ng-browse');assert.equal(await p.inputValue('#ng-route-input'),'');
  assert.equal(await p.locator('.ng-opt').count(),12);
  await click('.ng-browse button:last-child');await click('[data-guide="!random/cg"]');
  await wait('.sn-crumb');assert.equal(await p.evaluate(()=>people.get(cur).b),'cg');
  await click('.sn-crumb [data-act=close]');await wait('.ng-browse');
  const original=await p.locator('.ng-opt').first().getAttribute('data-guide');
  await click('.ng-opt');await wait('[data-confirm-route]');await check('switch confirmation');
  await click('#dialog .secondary');await wait('.ng-opt');
  await click('.ng-opt');await click('[data-confirm-route]');await wait('.ng-journey .ng-line');
  assert.equal(new URL(p.url()).hash,'#guide/'+original);
  await tab('');await click('.ng-resume [data-guide="start/intro//2/cg/1"]');
  assert.equal(await p.locator('.ng-opt').first().getAttribute('data-guide'),original);
  await check('intro and return');
  await tab('');await click('.ng-lane[data-guide="start/song"]');
  const versions=[];
  for(const query of ['READY!!','READY!! 天海春香']){
   await p.fill('#ng-route-input',query);await wait('.ng-opt');
   assert.match(await p.locator('.ng-opt').first().innerText(),/12 项署名/);
   versions.push(await p.locator('.ng-opt').first().getAttribute('data-guide'));
   await click('.ng-opt');await wait('.jr-extras');await check('joint recording credit');
   assert.match(await p.innerText('.jr-box'),/12 项署名 · 11 人有图鉴/);
   for(const id of [10009,10010])await wait('.jr-extras [data-id="'+id+'"]');
   await click('.ng-pager .ng-text')
  }
  assert.equal(versions[0],versions[1]);
  await tab('practice');await wait('.ng-scope');await check('practice');
  for(const key of await p.evaluate(()=>[...Directory.primary,...Directory.more,'other','all'])){
   await click('.ng-scope[data-guide="start/practice/'+key+'"]');
   const button='[data-range="'+key+'"]';await wait(button);
   const ids=await p.evaluate(k=>(k==='all'?idols:k==='other'?idols.filter(p=>Directory.more.includes(p.b)):roster(k)).map(t=>t.i),key);
   if(ids.length<2){assert.ok(await p.isDisabled(button));continue}
   await click(button);await wait('.q-body');
   assert.deepEqual(await p.evaluate(()=>quiz.pool.map(t=>t.i)),ids);
   assert.equal(await p.evaluate(()=>new Set(quiz.target).size),Math.min(5,ids.length));
   await close()
  }
  await click('.ng-scope[data-guide="start/practice/sm"]');
  await p.selectOption('#ng-practice-group','start/practice/sm/u54');await click('[data-range="sm/u54"]');
  const targets=await p.evaluate(()=>quiz.target.map(t=>t.i));
  assert.deepEqual(targets.slice().sort(),await p.evaluate(()=>units[54].members.slice().sort()));
  for(const id of [targets[1],targets[1]]){
   await click('[data-pick="'+id+'"]');await click('.feedback [data-act=go]')
  }
  await click('[data-act=retry]');assert.deepEqual(await p.evaluate(()=>quiz.target.map(t=>t.i)),[targets[0]]);
  await click('[data-pick="'+targets[0]+'"]');await click('.feedback [data-act=go]');
  await none('#dialog [data-act=retry]');await click('.score [data-act=quiz]');await wait('.q-body');
  assert.deepEqual(await p.evaluate(()=>quiz.target.map(t=>t.i).sort()),targets.sort());await close();
  await tab('quiz');await click('.ng-relationship [data-rel=quiz]');
  const seen=new Set();
  for(let i=0;i<5;i++){
   await wait('.rn-answer:enabled');
   const options=await p.locator('.rn-answer').evaluateAll(a=>a.map(b=>b.dataset.v));
   assert.equal(options.length,4);options.forEach(v=>seen.add(v));assert.equal(seen.size,(i+1)*4);
   await click('.rn-answer');await wait('.rn-answer.right');await check('guess the connection');await click('[data-rel=next]')
  }
  await wait('.rn-game [data-rel=quiz]');assert.equal(await p.locator('.rn-game .rn-person').count(),5);await close();
  await tab('stage');await p.fill('#ng-route-input','GO MY WAY!!');
  assert.ok(await p.locator('#ng-stage-show option').count()>1);
  await p.fill('#ng-route-input','');
  const concert='ijigenfes_utagassen_day2~0';
  await p.selectOption('#ng-stage-show','start/stage/'+concert+'/0');
  await p.selectOption('#ng-stage-track','start/stage/'+concert+'/12');await check('choose a concert and track');
  await click('.ng-start a[href="#live/stage/'+concert+'/12"]');await wait('.lv-stage');
  assert.equal(await p.inputValue('.lv-stage [data-lsel=track]'),'12');
  await p.goBack();await wait('#ng-stage-track');assert.equal(await p.inputValue('#ng-stage-track'),'start/stage/'+concert+'/12');
  await go('relations/30017,50005,50006,70009,70007/official+note-519','.rn-notes .rn-title');
  assert.equal(await p.locator('.rn-pick').count(),2);assert.match(await p.innerText('.rn-notes'),/12 人完整署名/);
  await none('#list [data-rel=quiz]');await wait('.rn-actions [data-rel=person]');await wait('.rn-actions [data-rel=random]');
  await go('relations/30017,50005,50006,70009,70007/official','.rn-pick:nth-child(5)');
  assert.equal(await p.locator('.rn-pick').count(),5);
  await go('idols/rival/view/70007','#dialog .memory details');
  assert.equal(await p.locator('.memory').count(),await p.evaluate(()=>people.get(70007).notes.length));
  await wait('.notes-refs[open]');await none('.memory details[open]');
  await click('.memory summary');await wait('.memory details[open] p');
  await check('story and protected profile notes');
  await click('.sn-crumb [data-act=close]');await click('.sn-header [data-act=options]:visible');await wait('#dialog[open]');
  await none(hiddenFeatures);await close();
  await go('guide/map/cg','#ng-info');await none(hiddenFeatures);await check('single entry');
  console.log(width,'guide265 OK')
 }catch(e){console.error(width,p.url(),errors);throw e}finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[390,768,1440])await inspect(b,w)}
 finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
