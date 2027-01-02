'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const site=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
async function test(browser,width){
 const mobile=width<760;
 const p=await browser.newPage({viewport:{width,height:mobile?844:900},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack.slice(0,300)));p.setDefaultTimeout(35000);
 const go=async hash=>{await p.goto(site+'#'+hash,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:90000})};
 const wait=async s=>p.waitForSelector(s);
 const click=async s=>{const b=p.locator(s).first();if(mobile)await b.tap();else await b.click()};
 const inspect=async label=>{
  const extra=await p.evaluate(()=>[...document.querySelectorAll('html,dialog[open],#list,.sn-header,.profile-tabs,.chosen')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.tagName,el.id,el.className,el.scrollWidth,el.clientWidth]));
  assert.deepEqual(errors,[],label);assert.deepEqual(extra,[],label);console.log('OK',width,label)
 };
 const enter=async q=>{await click('.sn-header [data-sky=search]');await p.fill('#search',q);await wait('.sf-block')};
 const expectClosed=()=>p.waitForSelector('#dialog[open]',{state:'hidden'});
 try{
  await go('idols/gk');await click('[data-state=wait]');await p.selectOption('#sort','age');
  const expected=await p.evaluate(()=>list().map(t=>t.i).sort());
  assert.equal(await p.locator('[data-act=quiz]').count(),0);
  await click('#nav [data-page=guide]');await click('.s-explore [data-guide=start]');
  await click('.ng-tools [data-guide="start/practice"]');await click('.ng-scope[data-guide="start/practice/gk"]');
  // selectOption fires input/change without the click that normally starts a
  // new history action. Let the scope tap finish its end-of-task callback.
  await wait('[data-range=gk]');
  const scope=await p.evaluate(()=>new Promise(resolve=>setTimeout(()=>resolve([location.hash,history.length]),0)));
  assert.equal(scope[0],'#guide/start/practice/gk');
  await p.selectOption('#ng-practice-status','start/practice/gk/wait');
  assert.deepEqual(await p.evaluate(()=>[location.hash,history.length]),['#guide/start/practice/gk/wait',scope[1]+1]);
  await click('[data-range="gk/wait"]');
  assert.deepEqual(await p.evaluate(()=>[quiz.pool.length,quiz.target.length,quiz.pool.map(t=>t.i).sort()]),[4,4,expected]);
  await click('#dialog .close');
  for(const target of ['[data-range=gk]','[data-range=all]','.ng-lanes','.s-explore','.grid .entry']){await p.goBack();await wait(target)}
  await click('.grid [data-id]');await wait('#dialog[open]');
  assert.equal(await p.evaluate(()=>detailList.length),4);
  await p.waitForFunction(()=>location.hash.includes('status=wait')&&location.hash.includes('/view/'));
  await p.reload({waitUntil:'domcontentloaded',timeout:85000});await wait('#dialog .sn-crumb');await click('.sn-crumb [data-act=close]');await expectClosed();
  assert.equal(await p.locator('.grid .entry').count(),4);assert.equal(await p.inputValue('#sort'),'age');await inspect('filtered quiz, roster and reload');
  for(const key of ['va','rival']){await click('[data-brand='+key+']');assert.equal(await p.locator('.pd-states').count(),0)}
  await click('[data-brand=sc]');await click('.sn-header [data-act=options]:visible');await click('#dialog [data-page=groups]');
  await click('.series [data-series="常设组合"]');assert.equal(await p.locator('.group-card').count(),8);
  assert.match(await p.innerText('.list-head'),/8\s*\/\s*18/);
  await click('.group-card');await inspect('group hub');await click('.chosen [data-l=song]');await wait('.mu-primary');await click('[data-l=up]');await wait('.chosen');
  await click('[data-unit-back]');await wait('.group-card');assert.equal(await p.locator('.group-card').count(),8);await inspect('group and return');
  await enter('READY!!');await click('.sf-song [data-l=song]');await wait('.mu-primary');await click('[data-l=up]');
  await wait('.sf-song');assert.equal(await p.inputValue('#search'),'READY!!');await inspect('search and return');
  await p.fill('#search','双海姉妹');await wait('.sf-person [data-id="10009"]');await wait('.sf-person [data-id="10010"]');await wait('.sf [data-l=twins-disc]');
  await click('.sf-person [data-id="10009"]');await click('.sn-crumb [data-act=next]');assert.equal(await p.evaluate(()=>cur),10010);
  await p.goBack();await expectClosed();await inspect('twins');
  await click('#searchbox [data-act=clear]');await wait('.group-card');
  await go('songs/creators');await wait('#cr-query');await p.fill('#cr-query','中村彼方');
  await enter('田中秀和 编曲');assert.match(await p.innerText('.sf-creator .cr-tile'),/16/);
  await click('#searchbox [data-act=clear]');await wait('#cr-query');assert.equal(await p.inputValue('#cr-query'),'中村彼方');await inspect('cancel global search');
  await go('songs');await wait('.mu-grid');await click('#local-find');await p.fill('#search','なんどでも笑おう');
  await click('.mu-tile:has-text("なんどでも笑おう")');await wait('.mu-primary');
  const members=await p.locator('.mu-primary .lv-people [data-id]').evaluateAll(a=>[...new Set(a.map(el=>+el.dataset.id))]);
  assert.ok(members.length>1);await click('.mu-primary [data-id="'+members[1]+'"]');
  assert.deepEqual(await p.evaluate(()=>detailList),members);
  await click('.sn-crumb [data-act=next]');assert.equal(await p.evaluate(()=>cur),members[2%members.length]);
  await click('.sn-expand');await wait('.art-pop img:visible');await p.goBack();
  await p.waitForSelector('.art-pop',{state:'detached'});await wait('#dialog[open]');
  assert.equal(await p.evaluate(()=>cur),members[2%members.length]);
  await p.goBack();await expectClosed();await wait('.mu-primary');await p.goForward();await wait('#dialog[open]');assert.equal(await p.evaluate(()=>cur),members[2%members.length]);
  await click('.sn-crumb [data-act=close]');await expectClosed();await wait('.mu-primary');await inspect('song cast, previous and next, forward and back');
  await go('idols/as/view/10002');await wait('#dialog .sn-stage');
  await click('[data-cut="2"]');await click('.sn-details [data-art]');await wait('.art-pop img:visible');
  assert.match(await p.innerText('.art-pop .av-tabs span'),/3\s*\//);await click('.art-pop [data-view=close]');
  await click('.profile-tabs [data-pane=songs]');await click('[data-score=release]');
  await click('.sn-top [data-act=options]:visible');await click('.v21-extra .close');
  await wait('#dialog .profile-tabs [data-pane=songs][aria-pressed=true]');
  await click('.sn-top [data-act=options]:visible');await wait('.v21-extra');
  assert.equal(await p.locator('.v21-extra [data-reading],.v21-extra .pref-choices').count(),0);
  await click('.v21-extra .close');await wait('#dialog .score-choices [data-score=release][aria-pressed=true]');
  assert.equal(await p.evaluate(()=>NaviHistory.look()),2);
  await p.locator('#dialog').evaluate(el=>el.scrollTop=el.scrollHeight);await wait('.v21-floatback:visible');
  await inspect('long profile, preferences and art version');await click('.v21-floatback');await expectClosed();
  await click('[data-dir=org]');await click('.pd-card[data-person="765"]');await click('#dialog [data-id="10002"]');
  await click('.sn-crumb [data-act=return]');await wait('.pd-top');assert.match(await p.innerText('.pd-top'),/765/);
  await click('#dialog .close');await expectClosed();await click('[data-dir=real]');await p.fill('#pd-filter','高山佑介');await click('.pd-card');await click('#dialog .close');await expectClosed();
  assert.equal(await p.inputValue('#pd-filter'),'高山佑介');await inspect('directory, office and creator');
  await go('groups/sc');await wait('.group-card');
  // Reproduce the browser's event order with a delayed hashchange. A
  // queued write from the group list must never overwrite the map URL.
  const route=await p.evaluate(async()=>{
   const oldURL=location.href;
   NaviHistory.queue();
   history.pushState(null,'','#guide/map/sc');
   const newURL=location.href;
   window.dispatchEvent(new PopStateEvent('popstate',{state:null}));
   await new Promise(resolve=>setTimeout(resolve,175));
   const hash=location.hash;
   window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL}));
   return hash
  });
  assert.equal(route,'#guide/map/sc');
  await wait('#ng-info .ng-cast-grid');await inspect('pending history save versus incoming map link');
 }catch(e){console.error(width,p.url().slice(-160),errors,e.message.slice(0,440));throw e}
 finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});try{for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[390,1440])await test(b,w)}finally{await b.close()}})().catch(e=>{console.error(e.stack.slice(0,460));process.exitCode=1});
