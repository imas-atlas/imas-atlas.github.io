'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs');
const site=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../../index.html')).href;
async function run(browser,w){
 const touch=w<=844,errors=[];
 const p=await browser.newPage({viewport:{width:w,height:w===844?390:w<800?844:960},hasTouch:touch,isMobile:touch,timezoneId:'Asia/Shanghai',reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(38000);
 const one=s=>p.locator(s).first(),wait=s=>one(s).waitFor({state:'visible'});
 const click=async s=>{const el=one(s);if(touch)await el.tap();else await el.click()};
 const cal=(c,k)=>click('[data-cal="'+c+'"]'+(k==null?'':'[data-k="'+k+'"]'));
 const date=d=>click('.nc-days [data-k="'+d+'"]');
 const chosen=async d=>{await wait('.nc-days [aria-pressed=true][data-k="'+d+'"]')};
 const jump=async m=>{await cal('months');await cal('pick',m)};
 const shot=async tag=>{
  const issue=await p.evaluate(()=>[...document.querySelectorAll('html,.nc,.nc-head,.nc-grid,.nc-detail,.nc-month,.nc-legend,.nc-filters,.nc-when,.nc-links,.nc-sublabel,.nc-event,.nc-songline,.nc-faves')].filter(el=>el.scrollWidth>el.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth]));
  assert.deepEqual(issue,[],w+' '+tag+' '+JSON.stringify(issue));assert.deepEqual(errors,[]);
  if(process.env.SHOTS){
   fs.mkdirSync(process.env.SHOTS,{recursive:true});
   await p.evaluate(()=>document.getElementById('navi-cal').scrollIntoView({behavior:'instant'}));
   await p.waitForTimeout(190);
   await one('#navi-cal').screenshot({path:path.join(process.env.SHOTS,w+'-'+tag+'.png'),timeout:30000});
  }
 };
 const setTime=async t=>{await p.clock.setFixedTime(new Date(t));await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')))};
 const expand=async()=>{if(await one('[data-cal=moreH]').isVisible())await cal('moreH')};
 try{
  await p.clock.setFixedTime(new Date('2026-12-30T14:58:00Z'));
  await p.goto(site,{waitUntil:'domcontentloaded',timeout:process.env.SITE?250000:110000});
  await click('[data-calendar-jump]');await p.waitForSelector('#navi-cal',{timeout:100000});
  await chosen('2026-12-30');assert.equal(await one('.nc-birth h3').textContent(),'近期生日');
  await cal('moreB');assert(await p.locator('.nc-bdate').count()>2);await cal('moreB');
  await shot('today');
  await setTime('2026-12-30T15:01:00Z');await chosen('2026-12-31');
  await p.selectOption('[data-zone]','');await chosen('2026-12-30');
  await p.selectOption('[data-zone]','Asia/Tokyo');await chosen('2026-12-31');
  await cal('step',1);await chosen('2027-01-01');await setTime('2026-12-30T14:58:00Z');await chosen('2027-01-01');
  await cal('today');await chosen('2026-12-30');
  await cal('months');await cal('year',1);await cal('year',1);await cal('pick',2);await chosen('2028-02-29');
  await one('.nc-day[aria-pressed=true]').press('ArrowRight');await chosen('2028-03-01');
  await cal('today');
  if(touch){
    await one('.nc-days').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    const box=await one('.nc-days').boundingBox(),c=await p.context().newCDPSession(p);
    for(const [type,frac] of [['touchStart',.78],['touchMove',.63],['touchMove',.44],['touchMove',.24],['touchEnd',0]])
     await c.send('Input.dispatchTouchEvent',{type,touchPoints:frac?[{x:box.x+box.width*frac,y:box.y+box.height/2}]:[]});
    await chosen('2027-01-30');await cal('move',-1);await chosen('2026-12-30');
  }
  console.log(w,'timezones, manual date, rollover, leap day, month controls OK');
  await jump(5);await date('2026-05-22');await cal('filter','as');
  assert.deepEqual(await p.locator('.nc-face').evaluateAll(x=>x.map(y=>y.dataset.id).sort()),['10009','10010']);
  await cal('like',10009);await wait('.nc-liked');await wait('.nc-day[aria-pressed=true] strong svg');
  await shot('twins');
  await click('.nc-face[data-id="10010"]');await wait('#dialog[open]');await click('#dialog .sn-crumb [data-act=close]');await one('#dialog[open]').waitFor({state:'hidden'});await chosen('2026-05-22');
  await wait('[data-cal=filter][aria-pressed=true][data-k=as]');
  await cal('filter','all');await jump(9);await date('2026-09-09');
  await click('.nc-face[data-person=kotori]');await wait('#dialog[open] .pd-top');
  assert.match(await one('#dialog #pd-about').innerText(),/生日出处/);
  await click('#dialog .sn-crumb [data-act=close]');await one('#dialog[open]').waitFor({state:'hidden'});await chosen('2026-09-09');
  console.log(w,'twins, favorite, staff, profile return OK');
  await jump(12);await date('2026-12-10');await expand();
  const day2='.nc-event [data-show="ijigenfes_utagassen_day2~0"]';
  await wait(day2);assert.equal(await p.locator('.nc-event [data-show="ijigenfes_utagassen_day1~0"]').count(),0);
  await shot('day2');
  await click(day2);await wait('.lv-days-select');await wait('#ng-return button');
  assert.match(await one('#ng-return').innerText(),/返回日历/);
  await click('#ng-return button');await chosen('2026-12-10');
  await click('.nc-event [data-guide$="h20081210"]');await wait('.ch-detail h2');
  assert(await one('.ch-detail h2').evaluate(e=>e.getBoundingClientRect().top<innerHeight));
  await click('.nc-return');await chosen('2026-12-10');
  await cal('filter','as');assert.equal(await p.locator(day2).count(),0);
  await cal('filter','all');await date('2026-12-14');await expand();
  const labels=await p.locator('.nc-sublink[data-show^="idolmaster_master_expo"]').allTextContents();
  assert.equal(new Set(labels).size,6);await shot('expo');
  await click('.nc-links [data-guide$="h20241214"]');await wait('.ch-detail h2');
  const gigs=await p.locator('.ch-actions .ch-gig').allTextContents();
  assert.equal(new Set(gigs).size,12);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await click('.nc-return');await chosen('2026-12-14');
  await date('2026-12-01');await cal('filter','cg');
  assert.match(await one('.nc-birth').innerText(),/本田未央/);
  assert.match(await one('.nc-music').innerText(),/个人曲/);
  await wait('.nc-songline[data-record]');await click('.nc-songline');await wait('.mu-primary');
  await p.goBack();await chosen('2026-12-01');await wait('[data-cal=filter][aria-pressed=true][data-k=cg]');
  await click('[data-cal=favday]');await chosen('2027-05-22');
  await cal('like',10009);await cal('today');await chosen('2026-12-30');
  await p.goto(site+'#guide/calendar',{waitUntil:'domcontentloaded',timeout:process.env.SITE?250000:110000});
  await p.waitForFunction(()=>{
    const y=document.querySelector('#navi-cal')?.getBoundingClientRect().top;
    return y>=0&&(y<40||y<innerHeight&&scrollY+innerHeight>=document.documentElement.scrollHeight-1)
  });
  assert.deepEqual(errors,[]);console.log(w,'Live, timeline, record, browser back, birthday countdown OK');
 }catch(e){
   console.error(w,await p.evaluate(()=>[location.hash,document.querySelector('.nc-day[aria-pressed=true]')?.dataset.k,document.querySelector('.nc-detail')?.innerText.slice(0,245)]).catch(()=>[]),errors);
   throw e
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[390,1440])await run(b,w)}
 finally{await b.close()}})().catch(e=>{console.error(e.stack.slice(0,1000));process.exitCode=1});
