'use strict';
// Run in the site root. A fresh navigation checks public URLs independently of the Back stack.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const home=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function check(browser,width){
 const mobile=width<600;
 const p=await browser.newPage({viewport:{width,height:mobile?(width===320?568:844):width===844?390:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',deviceScaleFactor:mobile?1:.8,ignoreHTTPSErrors:!!process.env.TEST_PROXY});
 p.setDefaultTimeout(process.env.SITE?80000:30000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().slice(-120)])});
 const wait=async s=>p.waitForSelector(s);
 const click=async s=>{const el=p.locator(s).first();if(mobile)await el.tap();else await el.click()};
 const go=async h=>p.goto(home+'#'+h,{waitUntil:'domcontentloaded',timeout:115000});
 const screenshot=async label=>{
  const wide=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.ls-group,.ls-finder,.lv-set,.lv-grid,.lv-card-info,.ls-days,.ls-link,.lv-count')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.clientWidth,el.scrollWidth]));
  assert.deepEqual(wide,[],label+' '+JSON.stringify(wide));
  assert.deepEqual(errors,[]);
  if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.SHOTS,'concert-'+width+'-'+label+'.png')})}
  console.log(width,label,'OK')
 };
 const query=async(q,n)=>{
  await p.fill('#search',q);
  const t=await p.innerText('.lv-count');
  assert.equal(t.match(/· (\d+) 个场次/)?.[1],String(n),q+' '+t);
 };
 try{
  await go('live');await wait('.ls-group');await click('#local-find');
  for(const [q,n] of [['MOIW',8],['SSA',17],['东京巨蛋',6],['武道馆',10],['百万10th',8],['ML10th Act4 Day2',1],['PJ7',2],['闪彩7th',10],['学偶1st',4],['IWSF',3],['上海 夜场',1],['MOIW 2023 DAY3',0]])await query(q,n);
  await query('MOIW2023',2);
  assert.equal(await p.locator('.ls-exact').count(),0);
  const second='.ls-link[data-show="idolmaster_idolworld2023_day2~0"]';
  await click(second);await wait('#ls-find');assert(p.url().includes('idolmaster_idolworld2023_day2~0'));
  await p.goBack();await wait('.ls-group');assert.equal(await p.inputValue('#search'),'MOIW2023');
  for(const q of ['ステップ！','step！','未央 step'])await query(q,5);
  assert.equal(await p.locator('.ls-exact').count(),5);
  const top='.lv-card.ls-top';
  await p.locator(top).first().scrollIntoViewIfNeeded();
  await screenshot('archive');
  await click(top);
  await wait('[data-track="23"][open]');
  assert.match(await p.innerText('[data-track="23"][open]'),/本田未央/);
  assert(p.url().includes('cinderella10th_okinawa_day2~0/23'));
  await p.waitForFunction(()=>{const r=document.querySelector('.lv-set [open] summary')?.getBoundingClientRect();return r&&r.y>0&&r.y<innerHeight-60});
  await screenshot('jump');
  const visible='.lv-set .lv-track:not([hidden])';
  for(const [q,n] of [['#24',1],['未央 step',1],['本场查不到的曲目',0],['Step!',1]]){
   await p.fill('#ls-find',q);
   assert.equal(await p.locator(visible).count(),n,q)
  }
  await p.fill('#ls-find','未央');assert((await p.locator(visible).count())>0);
  await p.fill('#ls-find','第24首');await click('[data-l=set-first]');await wait('[data-track="23"][open]');
  const shared=p.url().split('#')[1];assert(shared.includes('find='));
  await p.goBack();await wait('.ls-group');assert.equal(await p.inputValue('#search'),'未央 step');
  await click('.ls-exact[data-show="cinderella5th0708~1"]');await wait('[data-track="2"][open]');
  assert(p.url().includes('cinderella5th0708~1/2'));
  await p.goto('about:blank');await go(shared);await wait('[data-track="23"][open]');
  assert.equal(await p.inputValue('#ls-find'),'第24首');
  assert.equal(await p.locator(visible).count(),1);
  await p.locator('#ls-find').scrollIntoViewIfNeeded();
  await screenshot('shared');
  await click('[data-l=set-clear]');assert.equal(await p.locator(visible).count(),26);
  await p.fill('#ls-find','1');await p.press('#ls-find','Enter');await wait('[data-track="0"][open]');
  await screenshot('set');
  await go('find/MOIW');await wait('.sf-show');
  assert.equal(await p.locator('.sf-show [data-l=show]').evaluateAll(list=>list.every(e=>/idolworld|10th_day|ssa2014/.test(e.dataset.show))),true);
  await go('find/'+encodeURIComponent('未央 step'));await wait('.sf-show [data-l=show]');
  await click('.sf-show [data-l=show]');await wait('.lv-set .lv-track[open]');
  assert.match(await p.innerText('.lv-set .lv-track[open]'),/ステップ/);
  await screenshot('global');
  await go('live/show/cinderella5th0813~0');await wait('#ls-find');
  for(const [q,r] of [['#22+','22+'],['M22','22']]){
   await p.fill('#ls-find',q);assert.equal(await p.locator(visible).count(),1);
   assert.equal(await p.innerText(visible+' .lv-no'),r)
  }
  await screenshot('special')
 }catch(e){console.error(width,p.url().slice(-144),errors.slice(0,2),e.message.slice(0,500));throw e}
 finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage'],proxy:process.env.TEST_PROXY?{server:process.env.HTTPS_PROXY}:undefined});
 try{for(const width of process.argv.length>2?process.argv.slice(2).map(Number):[320,390,844,1440])await check(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,590));process.exitCode=1})
