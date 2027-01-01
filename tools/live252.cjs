'use strict';
// Use SITE for HTTP(S) or the generated single-file edition. No external services.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const home=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
const covers=[
 ['961production_reflame~0','/re/kyoto/ogp.png?v2'],
 ['cinderella10th_okinawa_day2~0','/cinderella10th/ogp.jpg'],
 ['sidem_fclive_bp2~0','/sidem_fclive_bp/images/common/logo.png?v1'],
 ['sidem_6th_hokkaido_day1~0','/sidem6th/images/top/logo.png'],
 ['ijigenfes_utagassen_day1~0','/utagassen/img/logo.png'],
 ['961production_reflame_osaka~0','/re/ogp.png?v2'],
 ['cinderella10th_final_day2~0','/cinderella10th/final/ogp.jpg'],
 ['sidem_fclive_bp~0','/sidem_fclive_bp/ogp.png']
];
async function check(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',ignoreHTTPSErrors:!!process.env.TEST_PROXY});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().slice(-120)])});
 page.setDefaultTimeout(60000);
 const summary='.lv-cast > summary';
 const go=async (id,lateToggle=false)=>{
  const hash='#live/show/'+id;
  if(page.url()==='about:blank')await page.goto(home+hash,{waitUntil:'domcontentloaded',timeout:120000});
  else await page.evaluate(([next,lateToggle])=>{
   document.querySelector('.lv-cast').dataset.old='1';
   // Deliver the outgoing details event after location.hash changes, before
   // the incoming view is drawn. This ordering must not undo navigation.
   const stale=lateToggle?document.querySelectorAll('#lv-set .lv-track')[5]:null;
   if(stale)stale.open=true;
   location.hash=next;
   if(lateToggle)stale.dispatchEvent(new Event('toggle'));
   if(location.hash!==next)throw Error('Stale track rewrote '+next+' to '+location.hash);
  },[hash,lateToggle]);
  await page.waitForSelector('.lv-cast:not([data-old]) > summary');
  assert.equal(new URL(page.url()).hash,hash);
 };
 try{
  await go(covers[0][0]);
  await go('961production_reflame~2');
  await go('cinderella10th_final_day2~0',true);
  await go('961production_reflame~2/3');
  const find='キミはメロディ';
  await go('961production_reflame~2/3?find='+encodeURIComponent(find),true);
  assert.equal(await page.locator('#ls-find').inputValue(),find);
  const match=page.locator('#lv-set .lv-track:not([hidden])').first();
  const index=await match.getAttribute('data-track');
  assert.equal(index,'3');
  assert.ok(await match.evaluate(row=>row.open));
  await match.locator('summary').tap();
  await page.waitForURL(url=>url.hash==='#live/show/961production_reflame~2?find='+encodeURIComponent(find));
  await match.locator('summary').tap();
  await page.waitForURL(url=>url.hash==='#live/show/961production_reflame~2/'+index+'?find='+encodeURIComponent(find));
  await go(covers[0][0]);
  const sizes=await page.evaluate(()=>LIVE_DB.shows.map(s=>[s.id,s.cast.length]));
  const examples=[1,4,5,6,7,8,Math.max(...sizes.map(row=>row[1]))];
  for(const [pos,[id,tail]] of covers.entries()){
   if(pos)await go(id);
   const ok=await page.evaluate(async id=>{
    const s=LIVE_DB.shows.find(x=>x.id===id),img=document.querySelector('.lv-poster img');
    await img.decode();
    const url=LIVE_DB.art[s.art],hasLink=[...document.querySelectorAll('.lv-sources a')].some(a=>a.href===url);
    const matches=window.POSTERS?.[s.art]?img.src===window.POSTERS[s.art]:img.src.endsWith('/assets/live/'+s.art);
    return img.naturalWidth&&hasLink&&matches?url:'';
   },id);
   assert.ok(ok.endsWith(tail),id+' '+ok);
  }
  for(const [id,track,vocal,support] of [
   ['961production_reflame~2',6,1,2],['cinderella10th_final_day2~0',12,3,4],
   ['cinderella10th_okinawa_day1~0',5,1,1],['cinderella10th_okinawa_day2~0',13,1,1],
   ['cinderella10th_final_day1~0',32,0,19]
  ]){
   await go(id);
   const cue=page.locator('#lv-set .lv-track').nth(track-1);
   await cue.locator('summary').tap();
   await page.waitForURL(url=>url.hash==='#live/show/'+id+'/'+(track-1));
   assert.equal(await cue.locator('.lv-credit > .lv-people [data-id]').count(),vocal,id);
   assert.equal(await cue.locator('.lv-part [data-id]').count(),support,id);
  }
  const cast=await page.evaluate(()=>{
   const get=id=>LIVE_DB.shows.find(s=>s.id==='cinderella10th_'+id+'~0');
   const f=get('final_day1'),a=get('fukuoka_day1'),b=get('fukuoka_day2');
   const onlyImage=[20048,20088,20094].every(id=>f.visual[id]==='32'&&!f.cast.includes(id)&&!f.tracks.some(t=>t[2].includes(id)));
   return [f.cast.length,onlyImage,a.cast.includes(20003),b.cast.length,b.tracks.some(t=>t[2].includes(20003))];
  });
  assert.deepEqual(cast,[49,true,true,20,false]);
  const widths=[390,844,760,761,768,1440,320,390];
  for(const size of examples){
   const id=sizes.find(row=>row[1]===size)[0];
   await go(id);
   await page.locator(summary).tap();
   assert.equal(await page.locator('.lv-cast[open] > .lv-people').first().locator(':scope > *').count(),size,id);
   for(const width of widths){
    await page.setViewportSize({width,height:width===844?390:844});
    const stats=await page.evaluate(selector=>{
     const el=document.querySelector(selector),faces=el.querySelector('.lv-faces');
     const visible=[...faces.children].filter(x=>x.getClientRects().length);
     return [innerWidth,visible.filter(x=>x.tagName!=='SMALL').length,visible.filter(x=>x.tagName==='SMALL').map(x=>x.textContent),
      [document.documentElement,el,faces].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className||x.tagName)];
    },summary);
    const cap=width<=760?4:7;
    assert.deepEqual(stats,[width,Math.min(size,cap),size>cap?['+'+(size-cap)]:[],[]],id+' '+width+' '+JSON.stringify(stats));
   }
  }
  assert.deepEqual(errors,[]);
  console.log('Live',JSON.stringify({shows:sizes.length,covers:covers.length,cast:examples,widths,checks:examples.length*widths.length}));
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{await check(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
