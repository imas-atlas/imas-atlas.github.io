'use strict';
// CHROMIUM=/path/to/chromium node tools/fair_profiles.cjs [390 1440]
// Tests the current checkout. SITE may point to a server serving the same revision.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const root=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const script=fs.readFileSync(path.resolve(__dirname,'../js/relations.js'),'utf8');
// Build an isolated instance with read access to the scoring and quiz routines.
// Do not replace the live Relations instance or expose test hooks in the deployed app.
async function audit(p){
 const src=script.replace(/function createRelations\(/,'function inspectRelations(')
   .replace(/return \{draw,init,restore,/, 'return {bank,questions,quizOptions,creditedRows,evidence,shared,partners,draw,init,restore,');
 assert.ok(src.includes('return {bank,questions,'),'Update the relation factory probe');
 await p.addScriptTag({content:src});
 return p.evaluate(()=>{
  const verify=(ok,msg)=>{if(!ok)throw Error(msg)};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const check=inspectRelations(Live.network,REL_STORIES);
  const cards=()=>Object.fromEntries(idols.map(p=>[p.i,profilePeers(p.i,belongs(p))]));
  const table=cards();
  REL_STORIES.reverse();
  try{verify(same(cards(),table),'Changing article order affected profile cards')}
  finally{REL_STORIES.reverse()}
  const template=document.createElement('template');
  for(const p of idols){
   const ids=table[p.i].map(r=>r.i);
   verify(ids.length<=3&&new Set(ids).size===ids.length&&ids.every(i=>people.has(i)&&i!==p.i),'Invalid peers '+p.i);
   if(['sc','sm'].includes(p.b)){
    const core=belongs(p).find(g=>coreEnsemble(g)&&g.brand===p.b);
    verify(core?.members.some(i=>ids.includes(i)),'Missing original unit '+p.i)
   }
   template.innerHTML=profileFriends(p.i,belongs(p));
   verify(same(ids,[...template.content.querySelectorAll('.sn-friends [data-id]')].map(b=>+b.dataset.id)),'Wrong card order '+p.i)
  }
  for(const [id,kin] of [[10009,10010],[10010,10009],[50005,50006],[50006,50005],[60001,60010],[60010,60001],[40002,40001],[40001,40002],[20131,20132],[20086,20087]]){
   verify(table[id][0]?.i===kin,'Family '+id)
  }
  verify(same(getUnits('sc').slice(0,8).map(g=>g.uid),[0,1,2,3,4,5,6,7]),'Unexpected SC order');
  verify(same(roster('sc').slice(13,16).map(p=>p.i),[50005,50006,50008]),'Unexpected SC roster');
  const ml=roster('ml');
  verify(same(ml.map(p=>p.i),ml.slice().sort((a,b)=>a.yomi.localeCompare(b.yomi,'ja')||a.i-b.i).map(p=>p.i)),'ML ordering');
  for(const b of Directory.primary){
   const list=roster(b).map(p=>p.i);
   verify(new Set(list).size===list.length&&idols.filter(p=>p.b===b).every(p=>list.includes(p.i)),'Incomplete roster '+b)
  }
  const refs=REL_STORIES.filter(v=>v.recordings);
  for(const v of refs)verify(check.creditedRows(v).length===v.recordings.length,'Unresolved recording '+v.title);
  const shared=check.shared([30017,50005,50006]),disc=shared.filter(e=>e.kind==='disc'&&e.t.code==='COCX-41738'&&e.t.no==='4');
  verify(disc.length===1&&disc[0].ids.length===12,'Recording identity or complete cast');
  const notes=shared.filter(e=>e.v?.recordings?.some(([code,no])=>code==='COCX-41738'&&no==='4'));
  const duo=check.shared([70009,70007]).filter(e=>e.v?.recordings?.some(([code,no])=>code==='COCX-41738'&&no==='4'));
  verify(notes.length===1&&duo.length===1&&same(duo[0].v.ids,[70009,70007])&&same(notes[0].v.ids,[30017,50005,50006])&&[...notes,...duo].every(e=>check.evidence(e)===null),'Articles counted as new recordings');
  const weights=a=>check.partners(30017,a).map(r=>[r.i,r.weight]);
  verify(same(weights([...disc,...notes,...duo,...notes,...disc]),weights(disc)),'A repeated recording changed the score');
  const concert=check.shared([10002]).find(e=>e.kind==='live');
  verify(concert&&same(weights([concert]),weights([concert,concert])),'A repeated performance changed the score');
  const counts={};
  for(const t of check.bank)counts[t.b]=(counts[t.b]||0)+1;
  verify(Directory.primary.every(b=>counts[b]>=3),'Too few quiz questions per brand');
  for(const brand of Directory.primary){
   const pool=check.quizOptions(brand,new Set());
   const entries=check.bank.filter(v=>v.b===brand);
   const eligible=units.filter(g=>g.brand===brand&&g.kind==='组合'&&g.members.length>=2&&g.members.length<=5&&
    !g.guests?.length&&g.members.every(i=>people.get(i)?.b===brand)&&g.url);
   const expected=new Set([...eligible.flatMap(g=>g.members),...entries.filter(v=>!v.g).map(v=>v.i)]);
   verify(pool.size===expected.size&&[...expected].every(i=>pool.has(i)),'Missing quiz lead '+brand);
   for(const [i,rows] of pool)verify(rows.length===entries.filter(t=>t.i===i||t.g?.members.includes(i)).length,'Lost question '+i)
  }
  for(let n=0;n<1000;n++){
   const q=check.questions(),used=new Set();
   verify(q.length===5&&new Set(q.map(z=>people.get(z.i).b)).size===5,'Quiz scope');
   for(const x of q){
    verify(x.options.length===4&&x.options.includes(x.answer),'Quiz answer');
    for(const id of [x.i,...x.options]){verify(people.has(id)&&!used.has(id),'Quiz repeated person '+id);used.add(id)}
    if(x.source){
     const g=units.find(g=>x.title.endsWith('「'+g.name+'」？')&&g.url===x.source);
     verify(g?.members.includes(x.i)&&g.members.includes(x.answer)&&x.options.filter(i=>g.members.includes(i)).length===1,'Ambiguous team answers')
    }
   }
  }
  return {profiles:idols.length,notes:REL_STORIES.length,linkedNotes:refs.length,questionTypes:counts}
 })
}
async function exercise(browser,w,full){
 const mobile=w<=760;
 const p=await browser.newPage({viewport:{width:w,height:860},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 p.setDefaultTimeout(15000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const click=async s=>{const b=p.locator(s).first();if(mobile)await b.tap();else await b.click()};
 const inspect=async label=>{
  const extra=await p.evaluate(()=>[...document.querySelectorAll('html,#dialog[open],.rn-head,.rn-box,.rn-game,.sn-friends,.pr-rosters')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+3).map(e=>e.className||e.tagName));
  assert.deepEqual(extra,[],w+' '+label+' overflow '+extra.join(', '));assert.deepEqual(errors,[])
 };
 try{
  await p.goto(root+'#relations/50005',{waitUntil:'domcontentloaded',timeout:100000});
  await p.waitForSelector('.rn-ranking',{timeout:100000});
  if(full)console.log(await audit(p));
  await inspect('entry');
  await click('[data-rel=person]');await p.waitForSelector('.rn-ranking');
  await click('[data-rel=random]');await p.waitForSelector('.rn-story');await inspect('random');
  assert.equal(await p.locator('[data-rel=quiz]').count(),0);
  await p.goto(root+'#guide/start/quiz',{waitUntil:'domcontentloaded'});
  await click('[data-rel=quiz]');
  for(let i=0;i<5;i++){
   await click('.rn-game [data-rel=answer]');
   assert.equal(await p.locator('.rn-game .right').count(),1);
   await inspect('question '+i);await click('.rn-game [data-rel=next]')
  }
  assert.equal(await p.locator('.rn-game .rn-person').count(),5);
  await click('.rn-game .rn-person');await p.waitForSelector('.rn-atlas');
  for(const [b,id,first] of [['sc',50005,[50006,50008]],['sc',50006,[50005,50008]],['sc',50020,[50003,50013]],['ml',30004,[30001,30034]],['st',70009,[70008]],['as',10009,[10010]],['sm',40001,[40002]],['gk',60001,[60010]],['cg',20131,[20132]]]){
   await p.goto(root+'#idols/'+b+'/view/'+id);
   await p.waitForSelector('dialog[open] .sn-heart[data-like="'+id+'"]',{state:'attached'});
   const ids=await p.locator('dialog[open] .sn-friends [data-id]').evaluateAll(ns=>ns.map(e=>+e.dataset.id));
   assert.deepEqual(ids.slice(0,first.length).sort(),first.slice().sort(),b+' '+id);
   await inspect('profile '+id);
   if(id===50005||id===70009){
    await click('dialog[open] .profile-tabs [data-pane=relations]');
    const links=p.locator('dialog[open] .rn-panel summary').filter({hasText:'12 人完整署名'});
    assert.ok(await links.count()>=1);await links.first().click();
    assert.ok(await links.first().evaluate(s=>s.parentElement.querySelector('p').innerText.split('、').length===12));
    await inspect('full credits')
   }
  }
  console.log(w,'profile tiers, recording roster, random discovery and quiz passed')
 }finally{await p.close()}
}
(async()=>{
 const widths=process.argv.length>2?process.argv.slice(2).map(Number):[390,1440];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage','--allow-file-access-from-files']});
 try{for(const [i,w] of widths.entries())await exercise(browser,w,i===0)}
 finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
