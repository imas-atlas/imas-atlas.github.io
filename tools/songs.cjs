'use strict';
// Local interaction regression. Uses no remote content except when SITE is supplied.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const home=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
async function check(browser,w){
 const mobile=w<600,p=await browser.newPage({viewport:{width:w,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 p.setDefaultTimeout(25000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(w,e.message.slice(0,170))});
 const click=async s=>{const b=p.locator(s).first();if(mobile)await b.tap();else await b.click()};
 const text=s=>p.locator(s).first().innerText(), hash=()=>new URL(p.url()).hash;
 const go=async(dest,visible)=>{await p.goto(home+dest,{waitUntil:'domcontentloaded',timeout:65000});await p.waitForSelector(visible,{timeout:45000})};
 const inspect=async label=>{
  const wide=await p.evaluate(()=>[document.documentElement,document.querySelector('#list'),...document.querySelectorAll('.lv-stage,.mu-compare,.lv-transport,.lv-duo,dialog[open]')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(a=>[a.className,a.clientWidth,a.scrollWidth]));
  assert.deepEqual(wide,[],label+' overflows '+JSON.stringify(wide));assert.deepEqual(errors,[]);console.log('OK',w,label)
 };
 try{
  await go('#find/'+encodeURIComponent('田中秀和 编曲'),'.cr-tile');
  await click('.cr-tile:has-text("田中秀和")');await p.waitForSelector('.cr-heading');
  assert.match(await text('.cr-heading'),/16/);assert.equal(await p.locator('[data-l=cr-role][aria-pressed=true]').getAttribute('data-val'),'a');
  await click('[data-l=up]');await p.waitForSelector('.cr-tile');assert.equal(await p.inputValue('#search'),'田中秀和 编曲');await inspect('global creator return');
  await go('#songs/creators','#cr-query');
  await p.fill('#cr-query','田中');await click('[data-l=cr-role][data-val=a]');
  const tanaka='.cr-tile:has-text("田中秀和")';
  assert.match(await text(tanaka),/16/);await click(tanaka);
  assert.match(await text('.cr-heading'),/16/);assert.equal(await p.locator('.cr-work:has-text("Go Just Go!")').count(),0);
  assert.equal(await p.locator('[data-l=cr-role][aria-pressed=true]').getAttribute('data-val'),'a');await inspect('author role');
  const compositionOnly=['Go Just Go!','アイドル活動！オンパレード！ver.'];
  for(const title of compositionOnly)assert.equal(await p.locator('.cr-work').filter({hasText:title}).count(),0,title);
  await click('.cr-all');assert.match(await text('.cr-heading strong'),/18$/);
  for(const title of compositionOnly)assert.equal(await p.locator('.cr-work').filter({hasText:title}).count(),1,title);
  await click('[data-l=up]');await p.waitForSelector('.cr-all');assert.match(await text('.cr-heading'),/16/);
  await click('[data-l=up]');await p.waitForSelector(tanaka);assert.equal(await p.inputValue('#cr-query'),'田中');
  await click(tanaka);await p.selectOption('[data-cr=brand]','cg');const count=await text('.cr-heading');
  const url=hash();assert.ok(url.includes('brand=cg'));await p.reload({waitUntil:'domcontentloaded',timeout:55000});await p.waitForSelector('.cr-heading');assert.equal(await text('.cr-heading'),count);await inspect('creator refresh');
  await go('#songs','.mu-grid');await click('[data-l=genre][data-val=solo]');
  const song='.mu-grid .mu-tile:has-text("なんどでも笑おう")';assert.match(await text(song),/Solo/);await click(song);
  assert.match(await text('.mu-primary'),/Solo/);assert.match(await text('[data-lsel=reference] option:checked'),/Solo/);await inspect('Solo lead');
  await click('.mu-primary [data-id]');await p.waitForSelector('#dialog.detail[open]');await p.goBack();await p.waitForSelector('#dialog[open]',{state:'hidden'});assert.match(await text('.mu-primary'),/Solo/);
  await click('.lv-back');await p.waitForSelector(song);assert.equal(await p.locator('[data-l=genre][aria-pressed=true]').getAttribute('data-val'),'solo');await inspect('song-singer history');
  await click('[data-l=genre][data-val=""]');await click(song);
  const edition='[data-l=edition][data-val=solo]';await click(edition);
  const row='.mu-variant[data-format=solo]:has-text("春日未来")';await click(row+' summary');await click(row+' [data-l=mu-ref]');
  assert.match(await text('[data-lsel=reference] option:checked'),/春日未来/);await p.selectOption('[data-lsel=stagepick]','1');
  assert.equal(await p.locator(edition).getAttribute('aria-pressed'),'true');
  const compare=hash();assert.ok(compare.includes('rec=')&&compare.includes('stage=')&&compare.includes('open='));
  await click('[data-l=mu-return]');assert.ok(await p.locator(row+'[open]').count());await inspect('comparison and return');
  // Test the shared URL without history.state, including each selected recording and stage.
  await p.goto('about:blank');await go(compare,'#mu-compare');assert.match(await text('[data-lsel=reference] option:checked'),/春日未来/);
  assert.equal(await p.inputValue('[data-lsel=stagepick]'),'1');assert.equal(await p.locator(edition).getAttribute('aria-pressed'),'true');assert.ok(await p.locator(row+'[open]').count());await inspect('comparison sharing');
  await go('#live','.lv-grid');await click('[data-l=brand][data-val=ml]');await p.selectOption('[data-lsel=year]','2023');
  const filtered=hash();assert.ok(filtered.includes('year=2023')&&filtered.includes('brand=ml'));
  await p.goto('about:blank');await go(filtered,'.lv-grid');assert.match(await text('.lv-count'),/15 个场次/);await inspect('live archive filters');
  await go('#live/show/ijigenfes_utagassen_day1~0/1','.lv-track[open]');
  assert.equal(await p.locator('.lv-track [data-l=stage],.lv-head [data-l=stage],.lv-head .ng-direct').count(),0);
  await click('.lv-track[open] [data-l=song]');await p.waitForSelector('#mu-compare');
  assert.match(hash(),/ijigenfes_utagassen_day1/);await inspect('stage to song comparison');
  assert.equal(await p.locator('.mu-links .ng-direct,.mu-route-picks').count(),0);
  await go('#guide/start','.ng-tools');
  await click('[data-guide="start/stage"]');await p.waitForSelector('#ng-stage-show');
  await p.selectOption('#ng-stage-show','start/stage/ijigenfes_utagassen_day1~0/0');
  await p.waitForSelector('#ng-stage-track');
  await p.selectOption('#ng-stage-track','start/stage/ijigenfes_utagassen_day1~0/1');
  await click('a[href="#live/stage/ijigenfes_utagassen_day1~0/1"]');await p.waitForSelector('.lv-stage');
  assert.match(await text('.lv-stage h1'),/Shine!!/);
  await go('#live/stage/ijigenfes_utagassen_day1~0/0','.lv-stage');
  await p.waitForFunction(()=>document.querySelector('[data-lsel=track]')?.value==='0');await click('[data-l=next]');assert.match(await text('.lv-stage h1'),/Shine!!/);
  const shown=()=>p.evaluate(()=>{const rect=document.querySelector('.lv-transport').getBoundingClientRect();return rect.y>=-2&&rect.bottom<innerHeight-60});
  assert.ok(await shown());await p.fill('#lv-time','1:00');await click('[data-l=savecue]');
  for(const time of ['1:01','0:01']){await p.fill('#lv-time',time);await click('[data-l=seek]')}
  assert.equal(await p.inputValue('[data-lsel=track]'),'0');assert.match(await text('.lv-clock [role=status]'),/首个标记/);
  await p.selectOption('[data-lsel=track]',{index:await p.locator('[data-lsel=track] option').count()-1});assert.ok(await shown());
  await p.evaluate(()=>window.scrollBy(0,450));await p.waitForTimeout(130);if(await p.locator('.lv-stage').evaluate(el=>el.getBoundingClientRect().bottom>500))assert.ok(await shown());
  await inspect('recognition controls and seek');
  await go('#live/joint/-1/sing/all','.lv-line');await click('.lv-line .lv-track summary');
  const duo='.lv-track[open] .lv-duo';assert.equal(await p.locator(duo+' [data-id]').count(),2);
  await click(duo+' [data-id="10010"]');await p.waitForSelector('#dialog.detail[open]');assert.match(await text('.sn-crumb'),/双海真美/);
  await click('#dialog .profile-tabs [data-pane=songs]');await click('#dialog [data-l=twins-disc]');await p.waitForSelector('.mu-grid');
  const expected=await p.evaluate(()=>Live.network.discKeys(-1).length);
  assert.ok((await text('.lv-count')).includes(String(expected)));await click('.mu-grid .mu-tile');assert.equal(await p.locator('.mu-primary .lv-duo [data-id]').count(),2);await inspect('twins');
 }catch(err){console.error('FAIL',w,hash(),err.message.slice(0,350));throw err}
 finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[390,1440])await check(b,w)}
 finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,600));process.exitCode=1})
