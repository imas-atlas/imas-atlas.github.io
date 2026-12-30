const {chromium}=require('playwright'),assert=require('node:assert/strict');
const target=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[390,1440]){
 const mobile=w<1000;const p=await b.newPage({viewport:{width:w,height:w===844?390:w<600?845:980},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',e=>{if(e.status()>=400)errs.push(e.status()+e.url().slice(-68))});
 p.setDefaultTimeout(22000);
 const click=async s=>{const x=p.locator(s).first();if(mobile)await x.tap();else await x.click()};
 const inspect=async label=>{
 let e=await p.evaluate(()=>{
 let errors=[];for(const a of [document.documentElement,...document.querySelectorAll('dialog[open],#list')])if(a.scrollWidth>a.clientWidth+2&&!(a.id==='list'&&a.classList.contains('ng')))errors.push([a.nodeName,a.scrollWidth,a.clientWidth]);
 if(/undefined|\[object Object\]|(?:^|\s)NaN/.test(document.querySelector('dialog[open]')?.innerText||document.body.innerText))errors.push('undefined');
 return errors});
 if(e.length)errs.push([label,e])
 };
 let label='start';try{
 await p.goto(target+'#idols/as/view/10002',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForSelector('.sn-name',{timeout:60000});
 await inspect(label);label='gallery';
 await click('.sn-expand');await p.waitForSelector('.av-stage img:visible');
 await click('[data-view=in]');assert.equal(await p.innerText('[data-view=reset]'),'150%');
 await click('[data-view=reset]');await click('[data-view=next]');await click('[data-view=sign]');
 await p.waitForSelector('.art-pop[data-kind=sign] img:visible');await click('[data-view=ink]');await inspect('sign');
 await click('[data-view=art]');await p.waitForSelector('.art-pop[data-kind=art] img:visible');
 assert.equal(await p.innerText('.av-tabs span'),'2 / 3');await click('[data-view=close]');
 await click('.sn-cuts [data-cut="2"]');await click('.sn-expand');assert.equal(await p.innerText('.av-tabs span'),'3 / 3');await click('[data-view=close]');
 await click(w<=380?'.sn-crumb [data-act=close]':'.sn-crumb [data-atlas-brand]');assert.equal(await p.locator('dialog[open]').count(),0);
 label='projects';
 for(const [k,id] of Object.entries({as:10002,cg:20182,ml:30017,sm:40004,sc:50006,gk:60014,va:70003,ds:70001,rival:70007,st:70009})){
 label=k;
 await click('[data-brand="'+k+'"]');await inspect(k);
 await click('.entry[data-id="'+id+'"]');await inspect(k+' facts');
 await click('.profile-tabs [data-pane=relations]');await inspect(k+' relations');
 await click('.profile-tabs [data-pane=history]');await inspect(k+' history');
 await click('.sn-crumb [data-act=close]');await inspect(k+' home')
 }
 label='search';
 for(const [query,expected] of [['贺阳燐羽','data-id="60015"'],['賀陽燐羽','data-id="60015"'],['上水流宇宙','data-id="70004"'],['高山佑介','data-person="takayama"'],['高山祐介','data-person="takayama"'],['異次元フェス','h20231209'],['异次元歌合战','h20231209'],['中村彼方 作词','sf-creator'],['田中秀和 编曲','sf-creator']]){
 const ok=await p.evaluate(([q,s])=>renderSearch(q).includes(s),[query,expected]);if(!ok)errs.push('search '+query)
 }
 label='directory';
 if(!process.env.FAST){
 const add=await p.evaluate(async()=>{
 let errs=[];for(const p of Directory.all){
 Directory.open(p.id,false);
 if(modal.scrollWidth>modal.clientWidth+2||modal.innerText.includes('undefined'))errs.push('staff '+p.id);
 if(p.art){
 viewArt(p.id);let art=document.querySelector('.art-pop[open]');
 for(const [i,f] of Directory.images[p.id].entries()){
 if(i)art.querySelector('[data-view=next]').click();
 const img=art.querySelector('.av-stage img');await img.decode();if(!img.width)await new Promise(ok=>requestAnimationFrame(ok));
 if(img.naturalWidth!==f.size[0]||img.naturalHeight!==f.size[1])errs.push('staff img '+p.id)
 }
 art.close()
 }
 }
 hide();return errs
 });errs.push(...add)
 }
 label='homepage';await click('#logo');await p.waitForSelector('#sky-search');
 await p.fill('#sky-search input','异次元歌合战');await p.press('#sky-search input','Enter');await p.waitForSelector('.sf-block');
 await inspect('search result');await click('.sf-event [data-guide*="h20231209"]');
 assert.ok((await p.innerText('#list')).includes('异次元歌合战'));await inspect('timeline');
 console.log(w,'finished',JSON.stringify(errs.slice(0,20)));if(errs.length)process.exitCode=1;
 }catch(e){console.log(w,'issue',label,e.message.slice(0,390),errs.slice(0,6));process.exitCode=1}
 await p.close()
 }await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
