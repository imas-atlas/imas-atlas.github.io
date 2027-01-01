// Run alongside profiles.cjs. This test covers gestures and profile handoff.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const site=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(90000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const panel=page.locator('.art-pop[open]');
  const wait=async n=>{
   await panel.locator('.av-stage img:visible').waitFor();
   if(n)assert.equal(await panel.locator('.av-tabs span').innerText(),n)
  };
  const press=op=>panel.locator('[data-view='+op+']').tap();
  const transform=()=>panel.locator('.av-stage img').evaluate(el=>el.style.transform);
  const scale=()=>panel.locator('.av-reset').innerText();
  const preview=async n=>{
   await page.locator('.art-pop').waitFor({state:'detached'});
   await page.waitForFunction(i=>document.querySelector('.sn-stage')?.dataset.frame===String(i),n)
  };
  await page.goto(site+'#idols/sc/view/50005',{waitUntil:'domcontentloaded'});
  await page.locator('.sn-expand').tap();
  await wait('1 / 7');
  await press('prev');
  await wait('7 / 7');
  const start=await transform();
  const session=await page.context().newCDPSession(page);
  const touch=(type,...points)=>session.send('Input.dispatchTouchEvent',{
   type:'touch'+type,touchPoints:points.map(([x,y],index)=>({x,y,id:index+1}))
  });
  await touch('Start',[160,315],[220,405]);
  await touch('Move',[120,255],[260,465]);
  await touch('End');
  const enlarged=await transform();
  assert.notEqual(await scale(),'100%');
  await touch('Start',[180,300]);
  await touch('Move',[198,170]);
  await touch('End');
  assert.notEqual(await transform(),enlarged);
  await press('reset');
  assert.equal(await transform(),start);
  await touch('Start',[300,400]);
  await touch('Move',[80,400]);
  await touch('End');
  await wait('1 / 7');
  await press('prev');
  await wait('7 / 7');
  await press('canvas');
  await press('sign');
  await wait();
  await press('art');
  await wait('7 / 7');
  assert.equal(await panel.locator('[data-view=canvas]').getAttribute('aria-pressed'),'true');
  await press('person');
  const visited=[page.viewportSize().width];
  for(const [width,height] of [[730,320],[844,390],[320,568],[360,740],[430,930],[768,1024],[390,844]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const valid=await panel.evaluate(d=>{
    const bar=d.querySelector('.av-bar');
    return d.scrollWidth<=d.clientWidth&&bar.scrollHeight<=bar.clientHeight&&bar.scrollWidth<=bar.clientWidth
   });
   assert.ok(valid,'toolbar overflow '+width);
   assert.equal(await scale(),'100%');
   visited.push(page.viewportSize().width)
  }
  await press('close');
  await preview(6);
  await page.locator('.sn-sign').tap();
  await wait();
  await press('art');
  await wait('7 / 7');
  await press('close');
  await preview(6);
  await page.locator('.sn-details [data-art]').tap();
  await wait('7 / 7');
  await page.keyboard.press('ArrowLeft');
  await wait('6 / 7');
  await page.keyboard.press('Escape');
  await preview(5);
  await page.waitForFunction(()=>new URLSearchParams(location.hash.split('?')[1]).get('look')==='5');
  await page.reload({waitUntil:'domcontentloaded'});
  await preview(5);
  await page.locator('.sn-expand').tap();
  await wait('6 / 7');
  await press('prev');await wait('5 / 7');
  await page.goBack();await preview(4);
  await page.goForward();await wait('5 / 7');
  await press('sign');await wait();
  await page.reload({waitUntil:'domcontentloaded'});await wait();
  assert.equal(await panel.getAttribute('data-kind'),'sign');
  await page.goBack();await preview(4);
  assert.deepEqual(errors,[]);
  console.log('Visited',JSON.stringify(visited));
  console.log('Gallery touch, orientation, signature, handoff and refresh verified')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
