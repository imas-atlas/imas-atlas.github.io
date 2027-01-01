'use strict';
// Browser regression for public profile links, source-scoped song buttons
// and ensemble coverage. Run with Playwright + Chromium from the site root.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;

async function coverage(p){
 const result=await p.evaluate(()=>{
  const a=Live.network,issues=[];
  const totals={persons:0,representatives:0,groupSongs:0,noMusic:0,otherLead:0,lockedRelease:0,lockedGame:0,choices:0};
  const equal=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
  const issue=(...args)=>{if(issues.length<15)issues.push(args)};
  const element=document.createElement('template');
  function check(s,id,html,group=false){
   const key=a.songKey(s.name,s.brand||people.get(id)?.b),d=a.music.get(key);
   if(!d)return issue('missing song',s.name,id);
   const versions=d.records.concat(d.games);
   const direct=versions.filter(t=>!t.partial&&!t.ids.includes(-1)&&equal(t.ids,s.ids)&&equal(t.guests,s.guests||[]));
   const roster=id?t=>!t.partial&&t.ids.includes(id):null;
   const risk=id&&d.main&&!roster(d.main)&&!(d.main.ids.includes(-1)&&[10009,10010].includes(id))&&d.records.some(roster);
   element.innerHTML=html;
   const nodes=[...element.content.querySelectorAll('[data-l=song][data-record]')];
   const clicked=nodes.map(n=>versions.find(t=>t.row===+n.dataset.record&&n.dataset.key===key));
   if(Number.isInteger(s.record)&&!clicked.some(t=>t?.row===s.record))issue('wrong edition',s.name,id,s.record);
   if(clicked.some(t=>!t||t.partial))return issue('unverified link',s.name,id);
   if(direct.length&&!clicked.some(t=>direct.includes(t)))issue('exact not linked',s.name,id);
   if(id&&clicked.some(t=>!roster(t)&&!(t.ids.includes(-1)&&[10009,10010].includes(id)&&element.content.querySelector('.pr-choice'))))issue('unrelated candidate',s.name,id);
   if((d.records.length||d.games.length)&&element.content.querySelector('[data-l=song]:not([data-record])'))issue('unscoped link',s.name,id);
   if(risk){
    totals.otherLead++;
    if(!clicked.some(roster))issue('lost artist',s.name,id);
    else if(element.content.querySelector('.pr-choice'))totals.choices++;
    else if(d.games.includes(clicked[0]))totals.lockedGame++;
    else totals.lockedRelease++
   }
   if(group)totals.groupSongs++;else totals.representatives++
  }
  for(const p of idols){
   totals.persons++;
   for(const s of songIndex.get(p.i))check(s,p.i,songDetails(s,p.i));
   const f=profileFriends(p.i,belongs(p));
   if(f.includes('共同故事'))issue('unlabelled relationship',p.cn);
   const hasSongs=songIndex.get(p.i).length+a.discKeys(p.i).length+a.vocalKeys(p.i).length;
   if(!hasSongs){
    totals.noMusic++;
    if(ProfileLinks.pane(p.i,'songs')==='songs'||songPanel(p.i,[]))issue('empty song tab',p.cn)
   }
   if(p.upcoming?.length&&ProfileLinks.pane(p.i,'live')!=='live')issue('missing announcement',p.cn)
  }
  for(const g of units)for(const title of g.songs){
   const s={name:title,brand:g.brand,ids:g.members,guests:g.guests||[]};
   check(s,null,ProfileLinks.song(s,null,title,'v21-track'),true)
  }
  totals.sameCast=0;
  for(const g of units){
   element.innerHTML=matchingRecordings(g,new Set(g.songs.map(t=>a.songKey(t,g.brand))));
   for(const b of element.content.querySelectorAll('[data-record]')){
    const t=a.music.get(b.dataset.key).records.find(t=>t.row===Number(b.dataset.record));
    if(!t||t.partial||t.guests.length||!equal(t.ids,g.members))issue('wrong cast',g.uid,b.dataset.record);
    totals.sameCast++;
   }
  }
  return {totals,issues}
 });
 console.log('Profile and group audit',JSON.stringify(result));
 assert.deepEqual(result.issues,[]);
 assert.equal(result.totals.otherLead,result.totals.lockedRelease+result.totals.lockedGame+result.totals.choices)
}

async function exercise(browser,w,full){
 const mobile=w<761,opts={isMobile:mobile,hasTouch:mobile,ignoreHTTPSErrors:!!process.env.TEST_PROXY,reducedMotion:'reduce',viewport:{width:w,height:w<360?568:mobile?844:w===844?390:900}};
 const p=await browser.newPage(opts),errors=[];
 const watch=q=>{q.setDefaultTimeout(process.env.SITE?95000:28000);q.on('pageerror',e=>errors.push(e.message))};watch(p);
 const go=async(h,s='.sn-crumb')=>{
  await p.goto(root+'#'+h,{waitUntil:'domcontentloaded',timeout:130000});
  await p.waitForSelector(s);
  const target=h.match(/\/view\/(\d+)/);
  if(target)await p.waitForFunction(id=>modal.open&&cur===id,+target[1])
 };
 const click=async s=>{const el=p.locator(s).first();if(mobile)await el.tap();else await el.click()};
 const back=async s=>{await p.goBack();await p.waitForSelector(s)};
 const check=async name=>{
  const overflow=await p.evaluate(()=>[...document.querySelectorAll('html,dialog[open],.pr-choice[open],.pr-list,.sn-tracks,.pr-version,.profile-tabs,.sn-life')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.clientWidth,x.scrollWidth]));
  assert.deepEqual(overflow,[],name+' '+JSON.stringify(overflow));assert.deepEqual(errors,[]);console.log(w,name,'OK')
 };
 const lead=async(row,text)=>{
  await p.waitForSelector('.mu-primary');
  assert.equal(await p.evaluate(()=>Live.snapshot().leadRow),row);
  assert.match(await p.innerText('.mu-primary'),text)
 };
 try{
  await go('idols/cg/view/20041');
  if(full)await coverage(p);
  // The preview now shows different kinds of songs. Test a preview link,
  // then check both credited singers on the named remix in the full list.
  const first=await p.locator('.sn-tracks [data-record]').first().getAttribute('data-record');
  await click('.sn-tracks [data-record]');await lead(+first,/上条春菜/);
  await back('#dialog[open] .sn-crumb');
  await click('.profile-tabs [data-pane=songs]');
  await click('.track:has([data-record="3332"]) > summary');
  await click('.track [data-record="3332"]');await lead(3332,/上条春菜/);
  assert.match(await p.innerText('.mu-primary'),/荒木比奈/);
  await back('#dialog[open] .track[open] [data-record="3332"]');await check('named remix and return');
  await go('idols/ml/view/30020');
  await click('.sn-tracks [data-record="10933"]');await lead(10933,/所惠美/);
  await back('.sn-crumb');await click('.profile-tabs [data-pane=history]');await check('credited milestones');
  await go('idols/ml/21','.chosen');
  await click('.chosen [data-record="11015"]');await lead(11015,/游戏/);
  await back('.chosen');await click('.chosen [data-record="10933"]');await lead(10933,/所惠美/);
  await check('unit recording and game cast');
  await go('idols/cg/180','.chosen');
  assert.equal(await p.locator('.grid [data-id="20165"]').count(),1);
  await click('.chosen [data-record="4940"]');await lead(4940,/栋方爱海|棟方愛海/);
  await go('idols/gk/125','.chosen');
  await click('.chosen [data-record="9539"]');await lead(9539,/SEARCH RIGHT/);
  assert.match(await p.innerText('.mu-song h1'),/SEARCH RIGHT/);
  await go('idols/cg/137','.chosen');
  await click('.chosen [data-record="1643"]');await lead(1643,/城崎莉嘉/);
  await go('idols/cg/218','.chosen');
  await click('.same-cast summary');await check('same roster only');
  await click('.same-cast [data-record="2151"]');await lead(2151,/高垣枫/);
  assert.match(await p.innerText('.mu-song h1'),/Nocturne/);
  await go('idols/cg/view/20044?tab=songs');
  const track='.track:has(.track-info strong:text-is("Memories"))';
  await click(track+' > summary');await click(track+' .pr-choice > summary');
  await check('different credited lineups');
  await click(track+' [data-record="2339"]');await lead(2339,/神崎兰子/);
  await go('idols/as/view/10010');
  await click('.sn-tracks .pr-choice > summary');
  assert.match(await p.innerText('.sn-tracks .pr-choice'),/合并署名/);
  await check('collective credit');
  await go('idols/cg/view/20001?tab=history');
  assert.equal(await p.locator('.profile-tabs [data-pane=songs],.profile-tabs [data-pane=live],.profile-tabs [data-pane=history]').count(),0);
  assert.ok(await p.locator('.sn-friends').isVisible());
  await go('idols/gk/view/60015');
  await click('.profile-tabs [data-pane=live]');
  await p.waitForSelector('.pd-upcoming a');
  assert.equal(await p.locator('.lv-personal,.lv-empty').count(),0);await check('sparse profile and scheduled event');
  await go('idols/cg/view/20180');
  await click('.pr-why > summary');
  assert.doesNotMatch(await p.innerText('.sn-friends'),/共同故事/);
  await check('relationship sources');
  await click('.profile-tabs [data-pane=live]');
  await p.selectOption('[data-lsel=py]','2025');
  await click('[data-l=pform][data-val="形式未标明"]');
  await click('[data-l=pmode][data-val=small]');
  await click('[data-l=phidefull]');
  const link=await p.evaluate(()=>NaviHistory.personURL());
  for(const token of ['ly=2025','lf=unknown','lm=small','lh=1'])assert.ok(link.includes(token),link);
  const other=await browser.newPage(opts);watch(other);
  try{
   await other.goto(root+link,{waitUntil:'domcontentloaded',timeout:130000});await other.waitForSelector('.lv-personal');
   const state=async page=>page.evaluate(()=>[document.querySelector('[data-lsel=py]').value,...Array.from(document.querySelectorAll('.lv-personal [aria-pressed=true]'),e=>[e.dataset.l,e.dataset.val]),document.querySelector('.lv-pair strong').innerText]);
   assert.deepEqual(await state(other),await state(p));
   assert.equal(await other.evaluate(()=>NaviHistory.personURL()),link)
  }finally{await other.close()}
  await click('[data-l=preset]');assert.equal(await p.inputValue('[data-lsel=py]'),'');
  assert.doesNotMatch(await p.evaluate(()=>NaviHistory.personURL()),/l[ymhf]=/);
  await check('Live profile filters in fresh tab')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage'],proxy:process.env.TEST_PROXY?{server:process.env.HTTPS_PROXY}:undefined});
 try{const widths=process.argv.length>2?process.argv.slice(2).map(Number):[390,1440];for(const w of widths)await exercise(browser,w,w===widths[0])}
 finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1})
