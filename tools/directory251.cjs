'use strict';
// Exercise local (file:) and deployed versions through the same public routes.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const site=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const rows=fs.readFileSync(path.join(__dirname,'profile-genders.tsv'),'utf8').trim().split('\n').slice(1).map(row=>row.split('\t'));
async function inspect(browser,width){
 const mobile=width<=760;
 const p=await browser.newPage({viewport:{width,height:mobile?850:910},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000);
 try{
  await p.goto(site+'#idols/st',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:90000});
  await p.evaluate(()=>document.fonts.ready);
  const counts=await p.evaluate(rows=>{
   const check=(yes,reason)=>{if(!yes)throw Error(reason)};
   const facts=Object.fromEntries(rows.map(([id,jp,value])=>[id,{jp,value}]));
   check(new Set(rows.map(r=>r[0])).size===idols.length&&rows.length===idols.length,'duplicate or missing source row');
   check(Object.keys(NAVI_GENDERS).length===idols.length,'gender count');
   check(rows.every(row=>row.length===5&&row[4]),'source');
   for(const p of idols){
    const row=facts[p.i];
    check(row&&row.jp===p.jp&&row.value===NAVI_GENDERS[p.i],'gender mismatch '+p.i)
   }
   check(NAVI_GENDERS[40042]==='男'&&NAVI_GENDERS[40004]==='男','role and identity');
   const now=Date.now;
   try{
    for(const [part,ids] of Object.entries(starlitRosters)){
     starlitPart=part;
     const seats=[new Set(),new Set(),new Set()],test=document.createElement('template');
     for(let i=0;i<ids.length;i++){
      Date.now=()=>86400000*(20000+i);
      test.innerHTML=Directory.banner();
      const chosen=[...test.content.querySelectorAll('[data-id]')].map(b=>+b.dataset.id);
      check(chosen.length===3&&new Set(chosen).size===3&&chosen.every(id=>ids.includes(id)),part+' seats');
      if(part==='initial')check(new Set(chosen.map(id=>people.get(id).b)).size>=2,'single project day '+i);
      chosen.forEach((id,i)=>seats[i].add(id))
     }
     check(seats.every(set=>set.size===ids.length),part+' rotation')
    }
   }finally{Date.now=now;starlitPart='initial'}
   return {idols:idols.length,profiles:Directory.all.length}
  },rows);
  for(const part of ['extra','rival','initial']){
   await p.click('[data-starlit="'+part+'"]');
   assert.ok(await p.evaluate(part=>[...document.querySelectorAll('#banner [data-id]')].every(b=>starlitRosters[part].includes(+b.dataset.id)),part));
  }
  for(const b of ['as','cg','ml','sm','sc','gk','va','ds','rival','st']){
   await p.click('[data-brand="'+b+'"]');
   assert.equal(await p.locator('#banner [data-id]').count(),3);
  }
  for(const cat of ['staff','other','org','real']){
   await p.click('#people-nav [data-dir="'+cat+'"]');
   const grid=p.locator('.pd-grid .pd-card');
   assert.equal(await grid.count(),await p.evaluate(cat=>Directory[cat].length,cat));
   assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#list,.pd-grid,.pd-card,.pd-caption')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className)),[]);
   await grid.first().click();
   await p.click('#dialog [data-pd-tab=sources]');
   assert.ok(await p.locator('#dialog .pd-sources').isVisible());
   await p.click('#dialog .sn-crumb aside [data-person]:nth-child(2)');
   assert.equal(await p.evaluate(()=>cur),await grid.nth(1).getAttribute('data-person'));
   await p.keyboard.press('ArrowLeft');
   assert.equal(await p.evaluate(()=>cur),await grid.first().getAttribute('data-person'));
   await p.waitForSelector('#dialog .pd-sources:visible');
   await p.click('#dialog .close');
   await p.waitForSelector('#dialog[open]',{state:'hidden'});
  }
  const layout=await p.evaluate(()=>{
   const issues=[];
   const testOverflow=(root,id)=>{
    for(const el of [root,...root.querySelectorAll('.profile-tabs,.pd-body,.sn-identity,.sn-crumb,.sn-stats,.sn-stats b')]){
     if(el.clientWidth&&el.clientWidth+1<el.scrollWidth)issues.push([id,el.className,el.scrollWidth-el.clientWidth])
    }
   };
   for(const p of Directory.all){
    Directory.open(p.id,false);
    const name=modal.querySelector('.sn-identity'),card=modal.querySelector('.sn-card').getBoundingClientRect();
    if(innerWidth<=760&&(name.getBoundingClientRect().bottom>card.bottom+1||name.scrollHeight>name.clientHeight+2))issues.push([p.id,'identity',name.scrollHeight-name.clientHeight]);
    for(const panel of modal.querySelectorAll('.pd-body'))panel.hidden=false;
    testOverflow(modal,p.id)
   }
   profile(40042,false);
   const board=modal.querySelector('.sn-stats'),sample=document.createElement('div');
   sample.style.cssText='visibility:hidden;position:absolute;top:0;left:0;pointer-events:none;width:'+board.clientWidth+'px';
   document.body.append(sample);
   for(const p of idols){
    const tpl=document.createElement('template');
    tpl.innerHTML=skyFacts(p,units.filter(g=>g.members.includes(p.i)));
    const card=tpl.content.querySelector('.sn-stats');
    card.dataset.id=p.i;sample.append(card)
   }
   for(const card of sample.children){
    const id=card.dataset.id;
    testOverflow(card,id);
    for(const tag of ['b','span']){
     const values=[...card.querySelectorAll(tag)];
     if(values.length!==5||new Set(values.map(n=>getComputedStyle(n).fontSize)).size!==1)issues.push([id,'font size']);
     if(tag==='b'&&values[0].textContent!==NAVI_GENDERS[id])issues.push([id,'gender'])
    }
   }
   sample.remove();return issues
  });
  assert.deepEqual(layout,[]);assert.deepEqual(errors,[]);console.log('OK',width,counts)
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[390,1440])await inspect(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,1250));process.exitCode=1});
