'use strict';
// Exercise the public pages. The ZIP contains the atlas, with the online
// directory linked separately. Check the latter from the site checkout.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const file=target=>pathToFileURL(path.resolve(__dirname,'..',target)).href;
const home=process.env.SITE||file('index.html');
const widths=process.argv.slice(2).map(Number);
const check=async(b,w)=>{
 const mobile=w<=844,height=w===844?390:mobile?844:940;
 const c=await b.newContext({viewport:{width:w,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',offline:true});
 try{
  const p=await c.newPage(),errors=[];
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>errors.push(e.message));
  const layout=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' overflow');
  const go=async(hash,sel)=>{
   await p.goto(home+hash,{waitUntil:'domcontentloaded',timeout:120000});
   await p.locator(sel).first().waitFor({timeout:85000});
  };
  const click=async s=>mobile?p.locator(s).first().tap():p.locator(s).first().click();
  const hash='#guide/calendar?date=2027-02-02&brand=sm&zone=local';
  await go(hash,'.nc-day[data-k="2027-02-02"][aria-pressed=true]');
  await p.waitForFunction(()=>NaviCalendar.shareHash()===location.hash);
  await layout();
  const share='.nc-share';
  await click(share);
  const copied=await p.inputValue('.sn-copylink');
  assert.equal(copied,'https://imas-atlas.github.io/'+hash);
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('.nc-day[aria-pressed=true]')?.dataset.k==='2027-02-02'&&NaviCalendar.shareHash()===location.hash);
  assert.equal(await p.locator('[data-cal=filter][aria-pressed=true]').getAttribute('data-k'),'sm');
  await click('[data-cal=step][data-k="1"]');
  assert.equal(await p.evaluate(()=>NaviCalendar.snapshot().picked),'2027-02-03');
  // Clicking the calendar itself has an explicit target even below the
  // global menu's auto-detection threshold. The incoming address is stale.
  await p.evaluate(()=>window.scrollBy({top:document.getElementById('navi-cal').getBoundingClientRect().top-innerHeight*.62,behavior:'instant'}));
  assert.equal(await p.evaluate(()=>NaviCalendar.shareHash()),'');
  await click(share);
  assert.equal(await p.inputValue('.sn-copylink'),'https://imas-atlas.github.io/'+hash.replace('02-02','02-03'));
  await go('#find/'+encodeURIComponent('极月学园')+'?cat=person','.sf-org-note');
  await layout();
  assert.match(await p.innerText('.sf-org-note'),/机构名册 4 人，其他关联 4 人/);
  const audit=await p.evaluate(()=>{
   const find=q=>{const t=document.createElement('template');t.innerHTML=renderSearch(q);return t.content};
   const rows=[];
   for(const [name,n,extra] of [['765',52,1],['初星学园',15,3],['极月学园',4,4]]){
    const note=find(name).querySelector('.sf-org-note')?.textContent;
    const people=searchIdolMatches(name);
    if(!note?.includes('机构名册 '+n+' 人，其他关联 '+extra+' 人')||people.length!==n+extra)rows.push(name);
   }
   for(const [name,id] of [['琴叶棒球',30017],['甘奈PL',50005],['suki薯条',60003],['手球炸猪排',60002],['薯条',60003],['炸猪排',60002],['前川喵',0],['担当',0],['徳武竜也',40032],['成海瑠奈',50021],['希水しお',50021],['落合祐里香',10008]]){
    const hits=AtlasSuggest.lookup(name),found=find(name);
    if(!hits.length||!found.querySelector('.sf-block'))rows.push(name);
    if(id&&(!hits.some(m=>m.item.action.id===id)||!searchIdolMatches(name).some(x=>x.i===id)))rows.push(name+' role');
   }
   for(const [name,n] of [['成海瑠奈',16],['希水しお',38],['徳武竜也',7]]){
    const count=Number(find(name).querySelector('button[data-cat=show] span')?.textContent);
    const actual=LIVE_DB.shows.filter(s=>s.cast.some(i=>Live.network.actorIds(name).includes(i)&&Live.network.actorMatches(i,s,name))).length;
    if(count!==actual||count<n)rows.push([name,count,actual]);
   }
   for(const k of ['生日','时间线','社群','企划','人物关系','辞典']){
    if(!find(k).querySelector('.sf-shortcut button')||!AtlasSuggest.lookup(k).some(m=>m.item.cat==='功能'))rows.push(k)
   }
   const cd=find('COCX-41738');
   if(cd.querySelector('.sf-show')||!cd.querySelector('.sf-song'))rows.push('edition scope');
   if(!find('本田未央 私のSymphony').querySelector('.sf-song')?.textContent.includes('跨系列共同出演'))rows.push('guest stage');
   return rows
  });
  assert.deepEqual(audit,[]);
  await go('#find/'+encodeURIComponent('生日'),'.sf-shortcut [data-calendar-jump]');
  await click('.sf-shortcut [data-calendar-jump]');await p.waitForFunction(()=>NaviCalendar.shareHash()?.startsWith('#guide/calendar?'));
  await go('#guide/calendar?date=2027-02-29&brand=not-a-project&zone=evil','.nc-day');
  assert.notEqual(await p.evaluate(()=>NaviCalendar.snapshot().picked),'2027-02-29');
  if(!process.env.SITE){
   const links=file('links/index.html');
   await p.goto(links);await p.waitForSelector('[data-entry]',{state:'attached'});
   const entries=()=>p.locator('[data-entry]').evaluateAll(a=>a.map(b=>b.dataset.entry).sort());
   const verify=async(project=[],lang=[],origin=[])=>{
    const expected=await p.evaluate(([b,l,o])=>ATLAS_SITES.sites.flatMap(d=>d.links).filter(t=>
     (!b.length||b.some(k=>t.projects.includes(k)))&&(!l.length||l.some(k=>t.languages.includes(k)))&&
     (!o.length||o.includes(['官方','民间'].includes(t.origin)?t.origin:'other'))).map(t=>t.id).sort(),[project,lang,origin]);
    assert.deepEqual(await entries(),expected);await layout();
   };
   await verify();assert.equal((await entries()).length,348);
   const pick=async(key,...ids)=>{
    await click('#'+key);for(const id of ids)await click('#pick-list input[value="'+id+'"]');
    assert.ok(await p.locator('#pick-done').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1));
    await click('#pick-done');
   };
   await pick('project','ml','sc');await verify(['ml','sc']);assert.equal((await entries()).length,85);
   const url=p.url();assert.deepEqual(new URL(url).searchParams.getAll('project'),['ml','sc']);
   await pick('lang','日文','简中');await pick('origin','官方','民间');
   await verify(['ml','sc'],['日文','简中'],['官方','民间']);
   await p.reload();await verify(['ml','sc'],['日文','简中'],['官方','民间']);
   await click('[data-drop="project"][value="ml"]');await verify(['sc'],['简中','日文'],['民间','官方']);
   await click('[data-clear]');await verify();
   await p.goto(links+'?project=ml,sc&project=ml&project=invalid');await verify(['ml','sc']);
   await p.goto(links+'?project=all');await verify(['all']);
   await p.goto(links+'?project=sm');await verify(['sm']);await p.goBack();await verify(['all']);
   await click('#project');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.id),'project');
   await p.goto(links);
   for(let i=0;i<60;i++){
    await p.keyboard.press('Tab');
    const hidden=await p.evaluate(async()=>{
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const a=document.activeElement,r=a.getBoundingClientRect();
     if(!a.closest('main,footer')||!r.width)return '';
     const node=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     return a.contains(node)?'':a.outerHTML.slice(0,110)
    });
    assert.equal(hidden,'',w+' Tab '+i+' '+hidden);
   }
  }
  assert.deepEqual(errors,[]);console.log(w,'features265 OK');
 }finally{await c.close()}
};
(async()=>{
 assert.ok(widths.length);
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-dev-shm-usage']});
 try{for(const w of widths)await check(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
