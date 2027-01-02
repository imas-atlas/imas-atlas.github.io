// Playwright regression for the atlas, timeline, dictionary, newcomer paths and relationship explorer.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
async function inspect(b,w){
 const mobile=w<761;
 const p=await b.newPage({viewport:{width:w,height:w===844?390:mobile?844:900},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
 const errors=[];
 p.setDefaultTimeout(26000);
 p.on('pageerror',e=>errors.push(e.message));
 const click=async s=>{const el=p.locator(s).first();if(mobile)await el.tap();else await el.click()};
 const load=async (h,s)=>{await p.goto(url+'#'+h,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForSelector(s,{timeout:90000})};
 const text=async s=>p.locator(s).first().innerText();
 const check=async s=>{
  const res=await p.evaluate(()=>[...document.querySelectorAll('html,#list:not(.ng),.ch-grid,.rn-layout,.rn-box,.ng-panel')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.id||el.className,el.scrollWidth,el.clientWidth]));
  assert.deepEqual(res,[],w+' '+s+' '+JSON.stringify(res));assert.deepEqual(errors,[])
 };
 const back=async()=>{await p.goBack();await p.waitForTimeout(140)};
 try{
  await load('guide/history/all/any/any','#ng-history-input');
  await p.fill('#ng-history-input','异次元');
  await click('#ch-years [data-guide="history/2023/any/any"]');
  assert.equal(await p.inputValue('#ng-history-input'),'异次元');
  assert.equal(await p.locator('.ch-row').count(),1);
  await p.selectOption('.ch-filters [aria-label="选择类型"]','history/2023/any/合作');
  await check('history');
  assert.equal(await p.locator('.ch-row .ch-kind:visible').count(),2);
  await click('.ch-row');
  assert.ok(await p.locator('.ch-detail h2').evaluate(e=>e.getBoundingClientRect().top<innerHeight));
  if(mobile){await click('.ch-back-list');assert.equal(await p.locator('.ch-row:focus').count(),1)}
  await back();
  assert.equal(await p.inputValue('#ng-history-input'),'异次元');
  await p.fill('#ng-history-input','无匹配例子');
  await click('[data-guide="!allEvents"]');
  assert.equal(await p.inputValue('#ng-history-input'),'');
  const row=p.locator('#ch-list .ch-row').nth(48);
  await row.scrollIntoViewIfNeeded();
  const y=await p.locator('#ch-list').evaluate(e=>e.scrollTop);
  await row.click();
  assert.ok(Math.abs(y-await p.locator('#ch-list').evaluate(e=>e.scrollTop))<=2,'list moved');
  if(mobile){await click('.ch-back-list');assert.equal(await p.locator('.ch-row:focus').count(),1)}
  console.log(w,'timeline passed');
  await load('guide/terms','#ng-term-input');
  await p.fill('#ng-term-input','MOIW');
  const size=await p.locator('.ng-defs .ng-def').count();
  assert.ok(size>0&&size<10);
  await click('.ng-defs .ng-text');await check('dictionary');
  assert.equal(await p.locator('.ng-defs .ng-def').count(),size);
  assert.equal(await p.inputValue('#ng-term-input'),'MOIW');
  await back();
  assert.equal(await p.locator('.ng-defs .ng-def').count(),size);
  assert.equal(await p.inputValue('#ng-term-input'),'MOIW');
  await click('.ng-defs .ng-text');await click('#ng-term-focus .ng-text');
  await p.waitForSelector('#ng-term-focus',{state:'detached'});
  assert.equal(await p.inputValue('#ng-term-input'),'MOIW');
  await click('#nav [data-page=guide]');await click('.s-explore [data-guide=start]');await click('.ng-lane[data-guide="start/idol"]');
  await p.fill('#ng-route-input','春香');await click('.ng-opt');
  await check('journey');await back();
  assert.equal(await p.inputValue('#ng-route-input'),'春香');
  await click('.ng-opt');await click('.ng-pager .ng-text');
  assert.equal(await p.inputValue('#ng-route-input'),'春香');
  await p.fill('#ng-route-input','双海姉妹');
  assert.equal(await p.locator('.ng-opt').count(),2);
  console.log(w,'dictionary and newcomer route passed');
  await load('relations/10002','.rn-ranking');
  await p.fill('#rn-search','双海姐妹');
  assert.equal(await p.locator('#rn-options [data-rel=add]').count(),2);
  await p.press('#rn-search','Escape');
  const total=async kind=>Number(await text('.rn-totals [data-v="'+kind+'"] b'));
  await click('.rn-totals [data-v=disc]');await check('discs');
  assert.match(await text('.rn-notes .rn-title small'),/首歌.*条录音记录/);
  assert.doesNotMatch(await text('.rn-rank'),/Live 0 次/);
  await click('[data-rel=metric][data-v=live]');
  assert.ok(await p.locator('.rn-rank').count()>0);
  assert.equal(await p.locator('.rn-totals [data-v=live]').getAttribute('aria-pressed'),'true');
  assert.doesNotMatch(await text('.rn-rank'),/录音 0 曲/);
  await click('.rn-totals [data-v=live]');await click('[data-rel=small]');await click('[data-rel=cross]');
  const actor=await p.locator('.rn-rank').first().getAttribute('data-v');
  const n=Number((await text('.rn-rank')).match(/Live (\d+) 次/)[1]);
  await click('.rn-rank');await check('pair');
  assert.equal(await total('live'),n);
  assert.equal(await p.locator('[data-rel=small]').first().getAttribute('aria-pressed'),'true');
  await click('[data-rel=back]');
  await p.waitForSelector('.rn-rank');
  assert.equal(await p.locator('.rn-rank').first().getAttribute('data-v'),actor);
  assert.equal(await p.locator('[data-rel=cross]').getAttribute('aria-pressed'),'true');
  await click('[data-rel=pair].rn-rank');await back();
  await p.waitForSelector('.rn-rank');assert.equal(await p.locator('.rn-rank').first().getAttribute('data-v'),actor);
  await p.fill('#rn-search','双海姐妹');
  await click('#rn-options [data-rel=select][data-v="10009,10010"]');await check('twins');
  assert.equal(await p.locator('.rn-pick').count(),2);
  assert.equal(await p.locator('.rn-atlas [data-l=twins]').count(),1);
  console.log(w,'relations and twins passed',actor,n);
  await load('guide/map/cg/people','.ng-face');
  await click('[data-guide="!plus"]');
  const z=await p.locator('.ng-world').evaluate(n=>n.style.transform);
  await click('.ng-face');await p.waitForSelector('.sn-crumb');
  await back();await p.waitForSelector('#dialog[open]',{state:'detached'});
  assert.ok(p.url().includes('guide/map/cg/people'));
  assert.equal(await p.locator('.ng-world').evaluate(n=>n.style.transform),z);
  await check('atlas');console.log(w,'atlas passed');
  await load('guide/history/2023/any/'+encodeURIComponent('合作')+'/h20231209?find='+encodeURIComponent('异次元'),'.ch-detail');
  assert.equal(await p.inputValue('#ng-history-input'),'异次元');
  assert.equal(await p.locator('.ch-row').count(),1);
  await load('idols/gk/view/60003?tab=songs&look=2','#dialog .sn-crumb');
  assert.equal(await p.locator('.profile-tabs [aria-pressed=true]').getAttribute('data-pane'),'songs');
  assert.equal(await p.locator('.sn-cuts [aria-pressed=true]').getAttribute('data-cut'),'2');
  assert.deepEqual(errors,[]);console.log(w,'deep links passed');
 }catch(e){
  console.error(w,p.url().split('#').at(-1),e.message.slice(0,350),e.stack?.split('\n').find(x=>x.includes('guide.cjs:')),errors.slice(0,3));process.exitCode=1
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
try{for(const w of (process.env.WIDTHS||'390,1440').split(',').map(Number))await inspect(b,w)}
finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
