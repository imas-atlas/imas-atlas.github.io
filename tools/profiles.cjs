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
  page.setDefaultTimeout(90000);
  await page.goto(site+'#idols/as',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.NAVI_ART&&window.NAVI_MARKS&&typeof ready!=='undefined'&&ready);
  const profiles=await page.evaluate(()=>{
   if(!window.NAVI_BOUNDS?.['gk-kotone'])throw Error('missing data/bounds.js');
   const ids=[...IMAS.idols.map(p=>p.i).sort((a,b)=>a-b),...Object.keys(Directory.images)];
   return ids.map(id=>{
    const p=people.get(id)||Directory.lookup(id);
    return {id,name:p.cn,project:p.b||p.cat}
   })
  });
  const photos=process.env.SHOTS;
  if(photos)fs.mkdirSync(path.join(photos,''+width),{recursive:true});
  let total=0,signCount=0;
  for(const item of profiles){
   const id=item.id;
   const detail=!process.env.GALLERY_ONLY&&typeof id==='number';
   let issues=detail?await page.evaluate(async id=>{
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
   },id):[];
   if(photos&&detail)await page.locator('.sn-card').screenshot({path:path.join(photos,''+width,id+'.jpg'),quality:78,timeout:8000});
   const [second,count,signs]=await page.evaluate(async ({id,quick,detail})=>{
    let errors=[],count=0,signCount=0;
    const test=(t,k)=>{if(!t)errors.push(k)};
    if(detail)for(const pane of ['relations','groups','songs','live','history']){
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
       // A shared cached image can be complete before its load handler ran.
       if(img.hidden&&img.parentElement.getAttribute('aria-busy')==='true')await new Promise(resolve=>{
        img.addEventListener('load',resolve,{once:true});
        img.addEventListener('error',resolve,{once:true});
       });
       if(img.hidden){errors.push(kind+i+' load');continue}
       const s=img.parentElement.getBoundingClientRect(),f=arr[i];
       const canvas=[0,0,img.naturalWidth,img.naturalHeight];
       const person=kind==='art'&&!/合影|介绍卡|签名立绘/.test(f.label)?NAVI_BOUNDS[f.key]:null;
       const checkFit=(box,mode)=>{
        const a=img.getBoundingClientRect(),[x,y,w,h]=box;
        const z=a.width/canvas[2],pad=Math.max(6,Math.min(18,Math.min(s.width,s.height)*.035));
        const cx=a.x+(x+w/2)*z,cy=a.y+(y+h/2)*z;
        test(z>0&&Math.abs(z*canvas[3]-a.height)<.5,kind+i+' aspect');
        test(Math.abs(cx-s.x-s.width/2)<.65&&Math.abs(cy-s.y-s.height/2)<.65,kind+i+' '+mode+' center');
        test(Math.abs(Math.min(s.width-w*z,s.height-h*z)-pad*2)<1.1,kind+i+' '+mode+' fit');
       };
       const press=k=>panel.querySelector('[data-view='+k+']').click();
       test(panel.querySelector('.av-fit').hidden===!person,kind+i+' mode');
       checkFit(person||canvas,'default');
       if(person){
        press('canvas');checkFit(canvas,'canvas');
        press('person');checkFit(person,'person')
       }
       press('in');test(panel.querySelector('.av-reset').textContent==='150%',kind+i+' zoom');
       press('reset');checkFit(person||canvas,'reset');
       test(img.naturalWidth===(f.width||f.size?.[0])&&img.naturalHeight===(f.height||f.size?.[1]),kind+i+' pixels');
       test(panel.scrollWidth<=panel.clientWidth+1,kind+i+' overflow');
       if(kind==='sign')signCount++;else count++
      }
     };
     await testGallery((NAVI_ART[id]||Directory.images[id]).filter(f=>!f.previewOnly),'art');
     const signs=NAVI_MARKS.signs[id];
     if(signs){panel.querySelector('[data-view=sign]').click();await testGallery(signs,'sign')}
     panel.close()
    }
    return [errors,count,signCount];
   },{id,quick:!!process.env.QUICK,detail});
   total+=count;signCount+=signs;sum++;
   Object.assign(item,{art:count,signatures:signs,issues:[...issues,...second]});
   if(item.issues.length)errors.push([width,id,...item.issues]);
   if(sum%50===0)console.log(width,sum,'profiles',total,'images',errors.length,'flags')
  }
  if(process.env.REPORT){
   fs.mkdirSync(process.env.REPORT,{recursive:true});
   fs.writeFileSync(path.join(process.env.REPORT,'profiles-'+width+'.json'),JSON.stringify(profiles,null,2))
  }
  console.log('verified',width,profiles.length,'people',total,'art',signCount,'signatures');
  await page.close()
 }
 }finally{await b.close()}
 console.log('profiles',sum,'flags',errors.length,JSON.stringify(errors.slice(0,40)));
 if(errors.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
