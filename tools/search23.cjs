'use strict';
// Exercise the same queries through the finder, recordings, stage rows and newcomer guide.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const base=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function test(browser,width){
 const mobile=width<700;
 const p=await browser.newPage({viewport:{width,height:mobile?width<350?568:844:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',ignoreHTTPSErrors:!!process.env.TEST_PROXY});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(-96))});
 p.setDefaultTimeout(process.env.SITE?90000:42000);
 const wait=s=>p.waitForSelector(s),loc=s=>p.locator(s).first(),text=s=>loc(s).innerText(),attr=(s,k)=>loc(s).getAttribute(k);
 const click=async s=>mobile?loc(s).tap():loc(s).click();
 const go=async(route,selector)=>{await p.goto(base+'#'+route,{waitUntil:'domcontentloaded',timeout:120000});await wait(selector)};
 const check=async label=>{
  const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#list,.ng-options,.mu-primary,.mu-source,.sf-joint,.ng-tools,.lv-song-head,.ng-stage,.mu-grid,.sf-grid')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.clientWidth,x.scrollWidth]));
  assert.deepEqual(bad,[],label+' overflow '+JSON.stringify(bad));assert.deepEqual(errors,[]);
  if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.SHOTS,width+'-search-'+label+'.png')})}
  console.log(width,label,'OK')
 };
 const key=(name)=>name.normalize('NFD');
 const target='.sf-song [data-l=song]',shows='.sf-show [data-l=show]',song='.mu-grid [data-l=song]';
 // The newcomer area owns the song routes. Check that both its search
 // results and old, version-specific bookmarks still reopen this edition.
 const journey=async query=>{
  assert.equal(await p.locator('.mu-links .ng-direct,.mu-route-picks').count(),0);
  const [path,params]=new URL(p.url()).hash.split('?'),args=new URLSearchParams(params);
  const songKey=decodeURIComponent(path.split('/')[2]);
  const suffix=args.has('via')?'|s'+args.get('via'):args.has('v')?'|r'+args.get('v'):'';
  const token=encodeURIComponent('@'+songKey+suffix);
  if(query){
   await go('guide/start','.ng-lanes');await click('.ng-lane[data-guide="start/song"]');await wait('#ng-route-input');
   await p.fill('#ng-route-input',query);
   assert.equal((await attr('.ng-opt','data-guide')).split('/')[2],token);
   await click('.ng-opt');await wait('.ng-stage')
  }else await go('guide/start/song/'+token+'/0','.ng-stage');
  assert.equal(decodeURIComponent(new URL(p.url()).hash.split('/')[3]),decodeURIComponent(token))
 };
 const query=async q=>{await p.fill('#search',q);await wait('.sf')};
 const mio='本田未央 GO MY WAY!!';
 try{
  await go('find/'+encodeURIComponent('step！'),target);
  for(const term of ['未央step','step！未央','本田未央 ステップ','Manami step 作词','作詞 Manami step','step Manami 作词','岡野裕次郎 step 編曲']){
   await query(term);assert.equal(await attr(target,'data-key'),key('ステップ'),term)
  }
  for(const term of ['作曲 Manami step','未央step错误','甘奈ステップ！']){
   await query(term);assert.equal(await p.locator(target).count(),0,'false hit '+term)
  }
  await query('甘奈 READY!!');assert.match(await text(target),/匹配舞台 0 \/ 42/);assert.equal(await p.locator(shows).count(),0);
  await query('天道辉 GOIN!!!');assert.equal(await p.locator(shows).count(),1);
  await query(mio);
  assert.equal(await p.locator(shows).count(),1);assert.match(await text(shows),/2015-07-19/);assert.match(await text(target),/本田未央/);
  assert.match(await text(target),/匹配舞台 1 \/ 35/);assert.equal(await attr(target,'data-stage-ref'),'10th_day2~0:19');
  await check('filtered');await click(shows);await wait('.lv-track[open]');assert.match(await text('.lv-track[open]'),/GO MY WAY/);
  await p.goBack();await wait(target);assert.equal(await p.inputValue('#search'),mio);
  await click(target);await wait('.mu-source');assert.match(await text('.mu-source'),/本田未央/);assert.match(await text('[data-lsel=stagepick] option:checked'),/2015\.07\.19/);
  await check('cue');await journey(mio);await wait('.ng-journey');
  assert.match(await text('.ng-stage'),/本田未央/);
  assert.match(decodeURIComponent(p.url()),/gomyway\|s10th_day2~0:19/);
  await check('journey');
  await click('.ng-stage [data-l=song]');await wait('.mu-source');assert.match(await text('.mu-source'),/2015-07-19/);
  await go('guide/start/song','#ng-route-input');
  for(const [query,doc] of [['未央step','ステップ'],['最後女演員','ラストアクトレス'],['花组 Message','メッセージ〔sc〕'],['灰姑娘 Message','メッセージ'],['三颗星','ミツボシ']]){
   await p.fill('#ng-route-input',query);
   assert.equal(decodeURIComponent(await attr('.ng-opt','data-guide')).split('/')[2].split('|')[0],'@'+key(doc),query)
  }
  // These five titles have another work that would be selected if a
  // display name were used as a key. Test both directions and refresh.
  for(const [songID,actor] of [['resolution〔as〕','秋月律子'],['恋〔as〕','萩原雪步'],['メッセージ〔sc〕','大崎甘奈'],['花〔cg〕','依田芳乃'],['beproud〔gk〕','雨夜燕']]){
   await go('songs/song/'+encodeURIComponent(key(songID)),'.mu-primary');
   await journey();assert.ok((await text('.ng-stage')).includes(actor),songID+' '+await text('.ng-stage'));
   if(songID.includes('sc')){
    const url=p.url();await p.goto('about:blank');await p.goto(url,{waitUntil:'domcontentloaded'});await wait('.ng-stage');assert.match(await text('.ng-stage'),/大崎甘奈/);
    await click('.ng-stage .ng-person');await wait('.ng-stage .ng-profile');await click('.ng-pager .ng-text');await wait('.ng-stage [data-l=song]')
   }
   assert.equal(await attr('.ng-stage [data-l=song]','data-key'),key(songID));await click('.ng-stage [data-l=song]');await wait('.mu-primary');assert.ok((await text('.mu-primary')).includes(actor))
  }
  await check('homonyms');
  await go('songs','.mu-grid');await click('#local-find');await p.fill('#search',mio);
  assert.match(await text(song),/本田未央/);assert.equal(await attr(song,'data-stage-ref'),'10th_day2~0:19');
  await click(song);await wait('.mu-source');await p.goBack();await wait(song);assert.equal(await p.inputValue('#search'),mio);
  await p.fill('#search','Step! (Game Version)');await click(song);await wait('.mu-primary');assert.match(await text('.mu-primary'),/游戏/);
  await journey('Step! (Game Version)');assert.match(await text('.ng-stage'),/游戏名单/);await click('.ng-stage [data-l=song]');await wait('.mu-primary');assert.match(await text('.mu-primary'),/游戏/);
  await go('songs','.mu-grid');await click('[data-l=genre][data-val=solo]');
  const solo='.mu-tile:has-text("なんどでも笑おう")',row=await attr(solo,'data-record');assert.ok(row);
  await click(solo);await wait('.mu-primary');assert.equal(new URLSearchParams(new URL(p.url()).hash.split('?')[1]).get('v'),row);await journey();
  assert.equal(await attr('.ng-stage [data-l=song]','data-record'),row);assert.equal(await p.locator('button.ng-person[data-guide]').count(),1);
  await check('edition');
  await go('find/'+encodeURIComponent('天海春香 如月千早'),'.sf-joint');
  const counts=await text('.sf-types');await query('天海春香×如月千早');assert.equal(await text('.sf-types'),counts);
  await query('天海春香 如月千早');assert.match(await text('.sf-show'),/同曲合唱/);await check('pair');
  await click('.sf-joint [data-val=sing]');await wait('.lv-line');assert.match(p.url(),/live\/joint\/.*\/sing/);
  await p.goBack();await wait('.sf-joint');assert.equal(await p.inputValue('#search'),'天海春香 如月千早');
  await query('ML10th Act4');assert.match(await text('.sf-show'),/Act-4/);
  await check('concert')
 }catch(err){console.error(width,p.url().slice(-145),errors.slice(0,4),err.message.slice(0,430),(await p.locator('body').innerText().catch(()=>'' )).slice(0,240));throw err}
 finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage'],proxy:process.env.TEST_PROXY?{server:process.env.HTTPS_PROXY}:undefined});
 try{for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[390,1440])await test(b,w)}
 finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,680));process.exitCode=1})
