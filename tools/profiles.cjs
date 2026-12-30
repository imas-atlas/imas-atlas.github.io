// Run with Node + Playwright. Use CHROMIUM for a system browser.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const site=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 let errors=[],sum=0;
 try{
 for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
  const mobile=width<761;
  const page=await b.newPage({viewport:{width,height:mobile?844:960},reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile,deviceScaleFactor:.4});
  page.on('pageerror',err=>errors.push([width,'JS',err.message]));
  page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push([width,'resource',r.url().slice(-100)])});
  await page.goto(site+'#idols/as');await page.waitForFunction(()=>window.NAVI_ART&&window.NAVI_MARKS&&typeof ready!=='undefined'&&ready);
  const ids=await page.evaluate(()=>IMAS.idols.map(p=>p.i).sort((a,b)=>a-b));
  const photos=process.env.SHOTS;
  if(photos)fs.mkdirSync(path.join(photos,''+width),{recursive:true});
  let total=0;
  for(const id of ids){
   let issues=await page.evaluate(async id=>{
    const errors=[];profile(id,false);
    const test=(t,k)=>{if(!t)errors.push(k)};
    const box=q=>modal.querySelector(q).getBoundingClientRect();
    test(modal.open&&modal.querySelector('h1').textContent===people.get(id).cn,'title');
    const large=modal.querySelector('.sn-stage img');
    await Promise.all([large,...modal.querySelectorAll('.sn-cuts img,.sn-official,.sn-sign img')].map(i=>i.decode().catch(()=>errors.push('decode'))));
    test(large.naturalWidth===NAVI_ART[id][0].size[0],'width');
    test(!window.NAVI_MARKS.signs[id]||!!modal.querySelector('.sn-sign'),'sign');
    test(modal.scrollWidth<=modal.clientWidth+1,'overflow');
    test(box('.sn-expand').bottom<=box('.sn-card').bottom,'controls');
    if(innerWidth<=760){
     test(box('.sn-identity').top>=box('.sn-card').top-1,'top');
     if(modal.querySelector('[data-cut]'))test(box('.sn-identity').bottom<=box('.sn-cuts').top+3,'cuts')
    }
    return errors
   },id);
   if(photos)await page.locator('.sn-card').screenshot({path:path.join(photos,''+width,id+'.jpg'),quality:78,timeout:8000});
   const [second,count]=await page.evaluate(async ({id,quick})=>{
    let errors=[],count=0;
    const test=(t,k)=>{if(!t)errors.push(k)};
    for(const pane of ['relations','groups','songs','live','history']){
     pickPane(pane);
     test(modal.scrollWidth<=modal.clientWidth+1,pane+' overflow '+modal.scrollWidth);
     test(modal.querySelector('#sections').innerText.length>24,pane+' empty');
    }
    if(!quick){
     viewArt(id);
     const panel=document.querySelector('.art-pop[open]');
     const testGallery=async (arr,kind)=>{
      for(let i=0;i<arr.length;i++){
       if(i)panel.querySelector('[data-view=next]').click();
       let img=panel.querySelector('.av-stage img');
       await img.decode();
       if(img.hidden)await new Promise(r=>requestAnimationFrame(r));
       const a=img.getBoundingClientRect(),s=img.parentElement.getBoundingClientRect(),f=arr[i];
       test(a.width&&a.height&&a.x>=s.x-.5&&a.right<=s.right+.5&&a.y>=s.y-.5&&a.bottom<=s.bottom+.5,kind+i+' fit');
       test(img.naturalWidth===(f.width||f.size?.[0])&&img.naturalHeight===(f.height||f.size?.[1]),kind+i+' pixels');
       test(panel.scrollWidth<=panel.clientWidth+1,kind+i+' overflow');
       count++
      }
     };
     await testGallery(NAVI_ART[id].filter(f=>!f.previewOnly),'art');
     const signs=NAVI_MARKS.signs[id];
     if(signs){panel.querySelector('[data-view=sign]').click();await testGallery(signs,'sign')}
     panel.close()
    }
    return [errors,count];
   },{id,quick:!!process.env.QUICK});
   total+=count;sum++;
   if(issues.length||second.length)errors.push([width,id,...issues,...second]);
   if(sum%50===0)console.log(width,sum,'profiles',total,'images',errors.length,'flags')
  }
  console.log('verified',width,ids.length,total);
  await page.close()
 }
 }finally{await b.close()}
 console.log('profiles',sum,'flags',errors.length,JSON.stringify(errors.slice(0,40)));
 if(errors.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
