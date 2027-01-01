'use strict';
// Validate actual navigation and performance non-vocal roles with the site's own indexes.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
async function exercise(browser,width){
 const small=width<760,page=await browser.newPage({isMobile:small,hasTouch:small,reducedMotion:'reduce',viewport:{width,height:small?844:910}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const open=async(hash,selector)=>{await page.goto(root+'#'+hash,{waitUntil:'domcontentloaded',timeout:120000});await page.waitForSelector(selector)};
 const hit=async s=>{const el=page.locator(s).first();if(small)await el.tap();else await el.click()};
 const check=async name=>{
  const overflow=await page.evaluate(()=>[...document.querySelectorAll('html,dialog[open],.lv-credit,.lv-part,.mu-source,.group-music,.lv-people,.lv-pshow,.lv-pair')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+3).map(el=>[el.className,el.clientWidth,el.scrollWidth]));
  assert.deepEqual(overflow,[],name+' '+JSON.stringify(overflow));
  assert.deepEqual(errors,[]);
 };
 try{
  await open('idols/cg/258','.chosen .group-music');
  const summary=await page.evaluate(()=>{
   const s=LIVE_DB.shows.filter(s=>s.id.startsWith('cinderella_cg_ptb~'));
   const missing=idols.filter(p=>!ProfileLinks.scope(p.i).songs);
   const versions=units.flatMap(g=>g.musicLinks?.versions||[]);
   const check=units.filter(g=>g.musicLinks).map(g=>[g,g.musicLinks,groupMusicLinks(g)]);
   const failed=check.filter(([g,m,html])=>(html.match(/data-show=/g)||[]).length!==(m.stages?.length||0)||(html.match(/data-record=/g)||[]).length!==(m.versions?.length||0)).map(([g])=>g.uid);
   const sources=[2151,2280,2322,11089,11093].map(row=>Live.network.music.get(Live.network.songKey(DISCS.tracks[row][0],'cg')).main.row);
   const roleIDs=[20082,20069,20099,20130,20058,20108,20017];
   return {shows:s.length,rows:s.reduce((n,show)=>n+Object.keys(show.parts).length,0),nonvocal:s.reduce((n,show)=>n+Object.values(show.parts).flatMap(roles=>Object.values(roles).flat()).length,0),noMusic:missing.length,byBrand:missing.reduce((acc,p)=>({...acc,[p.b]:(acc[p.b]||0)+1}),{}),supportLost:roleIDs.filter(i=>!ProfileLinks.scope(i).live||s.some(show=>show.tracks.some(row=>row[2].includes(i)))),unassigned:units.filter(g=>!g.songs.length).length,linked:check.length,versions:versions.length,failed,sources}
  });
  assert.deepEqual(summary.failed,[]);assert.deepEqual(summary.supportLost,[]);assert.deepEqual(summary.sources,[2151,2280,2322,11089,11093]);
  assert.equal(summary.rows,48);assert.equal(summary.nonvocal,126);
  await hit('.group-music summary');await check('group');
  await hit('.group-music [data-show="cinderella_cg_ptb~0"]');
  await page.waitForSelector('#lv-set .lv-track[open][data-track="13"] .lv-part');
  const row='#lv-set [data-track="13"]';
  assert.equal(await page.locator(row+' .lv-credit > .lv-people [data-id="20080"]').count(),1);
  assert.equal(await page.locator(row+' .lv-part [data-id="20069"]').count(),1);
  assert.match(await page.innerText(row),/独唱/);
  await page.fill('#ls-find','财前时子');
  await page.waitForSelector(row+':not([hidden]) .lv-part');
  await check('stage roles');
  await hit(row+' [data-l=song]');
  await page.waitForSelector('.mu-source');
  assert.match(await page.innerText('.mu-source'),/舞蹈支援（不计演唱）.*财前时子/);
  await check('song stage');
  await open('idols/cg/view/20069?tab=live','.lv-personal .lv-pshow');
  assert.equal(await page.locator('.profile-tabs [data-pane=songs]').count(),0);
  assert.match(await page.innerText('.lv-personal .lv-pair'),/0 条演唱记录/);
  await hit('.lv-pshow > summary');await hit('.lv-pshow[open] .lv-track > summary');
  await page.waitForSelector('.lv-pshow[open] .lv-track[open] .lv-part [data-id="20069"]');await check('individual');
  await open('idols/cg/view/20152?tab=live','.lv-appearance');
  await hit('.lv-appearance button');
  await page.waitForSelector('#lv-set [data-track="38"][open] .lv-part [data-id="20152"]');await check('screen appearance');
  await open('find/'+encodeURIComponent('松本沙理奈'),'[data-finder=filter][data-cat=show]');
  await hit('[data-finder=filter][data-cat=show]');
  const visual='.sf-open[data-show="cinderella10th_final_day1~0"][data-j="38"]';
  assert.match(await page.innerText(visual),/影像出演/);await hit(visual);
  await page.waitForSelector('#lv-set [data-track="38"][open] .lv-part [data-id="20152"]');await check('visual search');
  console.log(width,JSON.stringify(summary));
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const width of (process.argv.length>2?process.argv.slice(2).map(Number):[390,1440]))await exercise(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
