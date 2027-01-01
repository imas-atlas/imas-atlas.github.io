'use strict';
// Functional checks for search, script choice, neutral entry points and modal links.
const assert=require('node:assert/strict'), {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {waitProfile,checkProfile}=require('./profile_ready.cjs');
const widths=process.argv.slice(2).map(Number);
assert.ok(widths.length && widths.every(x=>Number.isSafeInteger(x) && x>0),
  '请指定一个或多个有效视口宽度，如 node tools/interface251.cjs 390 768 1440');
assert.equal(new Set(widths).size,widths.length,'同一视口宽度不可重复');
const site=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const shots=process.env.SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
async function check(browser,width){
 const mobile=width<=760,height=width===844?390:mobile?844:910;
 const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 const go=async(h,show)=>{await page.goto(site+(h?'#'+h:''),{waitUntil:'domcontentloaded',timeout:90000});await page.waitForSelector(show,{timeout:60000})};
 const hit=async s=>{const b=page.locator(s).first();if(mobile)await b.tap();else await b.click()};
 const screen=async name=>{
  assert.deepEqual(errors,[]);
  const wide=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.sn-header .mast,.sn-top .sn-width,.ng-panel,.sn-stats,.atlas-declaration[open],#suggestions')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.scrollWidth,x.clientWidth]));
  assert.deepEqual(wide,[],width+' '+name+' overflow '+JSON.stringify(wide));
  if(shots)await page.screenshot({path:path.join(shots,width+'-'+name+'.png')})
 };
 const q=page.locator('#sky-search input'),pop=page.locator('#suggestions'),buttons=pop.locator('.suggest-rows button');
 const enter=async text=>{
  await q.fill(text);await page.waitForFunction(t=>document.querySelector('#suggestions:not([hidden]) .suggest-all')?.dataset.query===t,text)
 };
 const author=async()=>{
  await hit('footer [data-author]');await page.waitForSelector('.atlas-declaration[open]');
  assert.deepEqual(await page.locator('.atlas-contact a').evaluateAll(a=>a.map(x=>x.href)),['https://github.com/imas-atlas/imas-atlas.github.io','https://x.com/shanghai821']);
  await screen('author');await hit('dialog.atlas-declaration .close');await page.waitForSelector('.atlas-declaration',{state:'detached'})
 };
 try{
  await go('','#sky-search input');
  assert.equal(await page.locator('.s-hot button').count(),0);
  await q.focus();await page.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:120000});
  assert.ok(await pop.isHidden());await q.dispatchEvent('compositionstart');await q.fill('shua');await page.waitForTimeout(110);assert.ok(await pop.isHidden());
  await q.fill('双海');await q.dispatchEvent('compositionend');await pop.waitFor();
  assert.equal(await buttons.count(),mobile?4:6);assert.equal(await pop.locator('[data-id]').count(),2);
  assert.equal(await pop.locator('[data-rel=select]').count(),1);await screen('suggest');
  await q.press('ArrowDown');assert.equal(await q.getAttribute('aria-activedescendant'),'suggest-0');
  await q.press('Escape');assert.ok(await pop.isHidden());assert.equal(await q.inputValue(),'双海');
  await enter('下田麻美');assert.equal(await buttons.count(),2);
  await enter('星耀季節');assert.equal(await buttons.first().getAttribute('data-guide'),'map/stella');
  await enter('MOIW');assert.ok(await pop.locator('[data-show]').count());
  await enter('神前暁');assert.equal(await buttons.first().getAttribute('data-l'),'creator');
  await enter('One Life');assert.deepEqual(await buttons.evaluateAll(list=>list.map(x=>x.dataset.key)),['onelife','onelife〔sm〕']);
  await hit('#suggestions [data-key="onelife〔sm〕"]');await page.waitForSelector('#mu-primary');
  assert.ok(decodeURIComponent(page.url()).includes('onelife〔sm〕'));await screen('song');
  await go('guide','#sky-search input');await enter('みずしま さき');assert.equal(await buttons.first().getAttribute('data-id'),'40042');
  await q.press('ArrowDown');await q.press('Enter');await page.waitForSelector('.sn-stats');
  const fields=page.locator('#dialog .sn-stats b');
  assert.deepEqual((await fields.allTextContents()).map(x=>x.replaceAll(' ','')),['男','18岁','8月19日','160cm','千叶县']);
  assert.equal(await fields.evaluateAll(a=>new Set(a.map(e=>getComputedStyle(e).fontSize)).size),1);
  const href=new URL('#idols/sm/view/40042',site).href;
  await waitProfile(page,href);
  const address=page.url();await hit('.sn-top [data-script=hant]');
  assert.equal(page.url(),address);assert.equal(await page.locator('html').getAttribute('lang'),'zh-Hant');
  await checkProfile(page,href);
  assert.match(await fields.last().innerText(),/千葉縣/);await screen('profile');
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('#dialog .sn-stats',{timeout:95000});
  await waitProfile(page,href);
  assert.equal(await page.locator('html').getAttribute('lang'),'zh-Hant');assert.match(await fields.last().innerText(),/千葉縣/);
  await go('guide/map/offices','.pd-map-org');await page.waitForSelector('#dialog[open]',{state:'detached'});
  await page.waitForFunction(()=>[...document.querySelectorAll('.atlas-insignia img')].filter(i=>i.naturalWidth>0).length===6);
  await screen('offices');await go('guide/map/offices/1','.pd-map-org[data-person=hatsu]');
  assert.equal(await page.locator('.atlas-insignia img').count(),1);assert.equal(await page.locator('.atlas-short').count(),2);
  assert.match(await page.locator('.pd-map-org[data-person=goku]').innerText(),/極月學園/);
  await screen('schools');await go('guide/start/intro','.ng-line');await hit('.ng-line button:nth-child(3)');
  await page.waitForSelector('#ng-route-input');assert.equal(await page.locator('#ng-route-results button').count(),0);
  assert.doesNotMatch(await page.innerText('.ng-stage'),/秋月/);await page.fill('#ng-route-input','秋月涼');await page.waitForSelector('#ng-route-results .ng-opt');
  assert.match(await page.innerText('#ng-route-results'),/秋月涼/);await screen('choice');
  await go('relations','#rn-search');assert.equal(await page.locator('.rn-pick').count(),0);
  await page.fill('#rn-search','雙海姐妹');await hit('#rn-options [data-rel=select][data-v="10009,10010"]');await page.waitForSelector('.rn-pick');
  assert.equal(await page.locator('.rn-pick').count(),2);assert.match(await page.innerText('.rn-pickbox'),/雙海真美/);await screen('relations');
  await go('guide/map/main','.ng-ask');assert.doesNotMatch(await page.innerText('.ng-ask'),/秋月/);
  await hit('.sn-header [data-script=hans]');assert.match(await page.innerText('.ng-ask'),/企划/);
  await author();
  await go('guide','#sky-search input');await enter('水嶋咲');await q.press('Enter');await page.waitForURL(/#find\//);assert.equal(await page.inputValue('#search'),'水嶋咲');
  await screen('results');console.log(width,'search, language, neutral routes, logos and statement OK');
 }catch(e){console.error(width,page.url().split('#').pop(),errors.slice(0,3),e.stack.slice(0,720));process.exitCode=1}
 finally{await page.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});try{for(const w of widths)await check(b,w)}finally{await b.close()}})()
