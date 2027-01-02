'use strict';
// Run against index.html, a local server, or SITE=file:///.../offline.html.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {waitProfile}=require('./profile_ready.cjs');
const home=process.env.SITE||pathToFileURL(resolve(__dirname,'../index.html')).href;
const expected=[
 [10008,'浅倉杏美','長谷優里奈','2010-07-04'],
 [40032,'比留間俊哉','徳武竜也','2020-01-28'],
 [40039,'伊能幸輝','村瀬歩','2026-08-28'],
 [50021,'希水しお','成海瑠奈','2022-01-18'],
 ...['master','veteran','trainer','rookie'].map(id=>[id,'佐倉綾音','藤村歩','2022-11-28'])
];
const former=[
 [10008,'長谷優里奈','落合祐里香'],[30013,'愛美','寺川愛美'],[30028,'髙橋ミナミ','高橋未奈美'],
 ['cineria','ユリン千晶','ゆりん'],['wwg','たくみ靖明','内匠靖明']
];
async function check(browser,width){
 const mobile=width<=760,p=await browser.newPage({viewport:{width,height:mobile?844:960},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));
 p.setDefaultTimeout(30000);
 const click=async selector=>mobile?p.tap(selector):p.click(selector);
 const enter=async hash=>{
  const href=new URL('#'+hash,home).href;
  if(p.url()==='about:blank')await p.goto(href,{waitUntil:'domcontentloaded',timeout:120000});
  else await p.evaluate(hash=>{location.hash=hash},hash);
  await waitProfile(p,href)
 };
 try{
  await enter('idols/as/view/10008');
  if(await p.evaluate(()=>!!window.EMBED))await p.context().setOffline(true);
  const scope=await p.evaluate(({expected,former})=>{
   const test=(ok,label)=>{if(!ok)throw Error(label)};
   const subjects=[...idols,...Directory.staff,...Directory.other];
   const byId=new Map(subjects.map(p=>[p.i||p.id,p]));
   const checked=new Set([...expected,...former].map(([id])=>id));
   const t=document.createElement('template'),names=new Set();
   const normal=s=>s.normalize('NFKC').replace(/\s/g,'');
   for(const [id,p] of byId){
    const extra=AtlasCast.names(p);
    test(JSON.stringify(extra)===JSON.stringify(AtlasCast.names(id)),id+' lookup');
    test(!extra.includes(p.cv)&&new Set(extra).size===extra.length,id+' duplicate');
    if(p.cvAlt)test(extra.includes(p.cvAlt),id+' alternate voice');
    for(const cv of [p.cv,...extra].filter(Boolean))names.add(normal(cv));
    t.innerHTML=AtlasCast.panel(p);
    const card=t.content.querySelector('.cast-history');
    if(!checked.has(id)){test(!card&&!extra.length,id+' unreviewed cast change');continue}
    test(card&&!card.open&&card.querySelector('a'),id+' missing folded sources');
    for(const a of card.querySelectorAll('a'))test(a.protocol==='https:'&&a.target==='_blank'&&a.relList.contains('noopener')&&a.relList.contains('noreferrer'),id+' unsafe source');
    for(const cv of extra)test(card.querySelector('[data-query="'+cv+'"]')&&AtlasCast.label(id,cv),id+' missing alias '+cv);
    if(typeof id==='string')test(extra.every(v=>Directory.fields(p).includes(v)),id+' directory lookup')
   }
   for(const [id,current,prior,date] of expected){
    const p=byId.get(id);
    t.innerHTML=AtlasCast.panel(p);
    test(p.cv===current&&AtlasCast.label(id,prior)==='前任声优'&&t.content.querySelector('time').dateTime===date,id+' actor transition');
    test(!AtlasCast.aliases(current).includes(prior)&&!AtlasCast.aliases(prior).includes(current),id+' conflated actors')
   }
   for(const [id,current,old] of former){
    test(AtlasCast.names(id).includes(old)&&AtlasCast.aliases(current).includes(old)&&AtlasCast.aliases(old).includes(current),id+' previous credit');
    test(AtlasCast.label(id,old).includes('旧名'),id+' rename')
   }
   let casts=0,printed=0;
   for(const s of LIVE_DB.shows)for(const [raw,voice] of Object.entries(s.cv||{})){
    const id=+raw,p=byId.get(id)||Directory.guest(id);
    if(id===-1){test(voice==='下田麻美','merged credit');continue}
    if(id===-36){test(voice==='茅原実里'&&byId.get(70006).cv===voice&&byId.get('sanjotomomi').cv===voice,'multiple characters');continue}
    test(p&&[p.cv,...AtlasCast.names(p)].includes(voice),s.id+' unknown voice '+voice);casts++
   }
   for(const track of DISCS.tracks){
    for(const [,voice] of normal(track[8]||'').matchAll(/CV[:.]?([^)／/、・&;]+)\)/gi)){
     test(names.has(voice),track[0]+' unknown printed CV '+voice);printed++
    }
   }
   test(casts>0&&printed>0,'empty cast indexes');
   const keyEvents={h20200323:[50001,50018,50019,50004],h20210321:[50024,50025],h20230723:[50026,50027,50028]};
   for(const [event,members] of Object.entries(keyEvents)){
    const entries=NAVI.events.filter(e=>e.id===event);
    test(entries.length===1&&JSON.stringify(entries[0].people)===JSON.stringify(members),event+' membership')
   }
   for(const e of NAVI.events){
    if(e.group){
     const members=units.find(g=>g.name===e.group).members;
     test(members.length===e.people.length&&members.every(id=>e.people.includes(id)),e.id+' unit mismatch')
    }
    if(e.people)test(new Set(e.people).size===e.people.length&&e.people.every(id=>ProfileLinks.scope(id).mentions.includes(e)),e.id+' missing reverse links')
   }
   return {roles:byId.size,panels:checked.size,casts,printed}
  },{expected,former});
  assert.equal(await p.locator('.cast-history[open]').count(),0);
  await click('.cast-history summary');
  assert.match(await p.innerText('.cast-history[open]'),/落合祐里香/);
  assert.equal(await p.locator('.cast-history[open] [data-query]').count(),3);
  const layout=await p.evaluate(ids=>{
   const bad=[];
   for(const id of ids){
    if(typeof id==='string')Directory.open(id,false);else profile(id,false);
    const card=modal.querySelector('.cast-history');
    card.open=true;
    for(const el of [modal,card,...card.querySelectorAll('div,p')])if(el.scrollWidth>el.clientWidth+2)bad.push([id,el.className]);
    if(card.getBoundingClientRect().top<modal.querySelector('.sn-cv').getBoundingClientRect().bottom-1)bad.push([id,'overlap'])
   }
   return bad
  },[...new Set([...expected,...former].map(row=>row[0]))]);
  assert.deepEqual(layout,[]);
  await enter('idols/ds/view/70002');
  assert.doesNotMatch(await p.innerText('#dialog'),/仙人掌花/);
  await click('.memory [data-person=cineria]');
  await p.waitForSelector('[data-query="ユリン千晶"].sn-cv');
  await click('.cast-history summary');
  assert.match(await p.innerText('.cast-history[open]'),/ゆりん/);
  await enter('idols/rival/view/70007');
  assert.doesNotMatch(await p.innerText('#dialog'),/黑井崇男的女儿/);
  await click('.memory details summary');
  assert.match(await p.innerText('#dialog'),/黑井崇男的女儿/);
  await click('.profile-tabs [data-pane=relations]');
  assert.equal(await p.locator('.pd-kin details:not([open])').count(),1);
  await click('.pd-kin [data-person=kuroi]');
  await p.waitForSelector('#dialog [data-pd-tab=related]');
  assert.match(await p.innerText('#dialog .sn-brandname'),/961.*社长.*极月.*理事长/);
  await click('#dialog [data-pd-tab=related]');
  assert.equal(await p.locator('.pd-kin details:not([open])').count(),1);
  for(const [id,title] of [['goku','理事长'],['961','社长']]){
   await p.evaluate(id=>Directory.open(id,false),id);
   assert.equal(await p.innerText('#pd-about [data-person=kuroi] small'),title)
  }
  await enter('idols/cg/view/20146');
  assert.match(await p.innerText('.sn-tracks'),/个人曲/);
  assert.doesNotMatch(await p.innerText('.sn-tracks'),/Solo/);
  await enter('idols/sc/view/50001?tab=history');
  await click('.sn-life [data-guide$="/h20200323"]');
  await p.waitForFunction(()=>location.hash.includes('h20200323')&&!modal.open);
  await enter('idols/sc/view/50027?tab=history');
  await click('.sn-life [data-guide$="/h20230723"]');
  await p.waitForFunction(()=>location.hash.includes('h20230723')&&!modal.open);
  await enter('idols/as/view/10003');
  for(const [id,cn,tw,ja] of [[10003,'冲绳县','沖繩縣','沖縄県'],[20071,'冲绳县','沖繩縣','沖縄'],[20095,'冲绳县','沖繩縣','沖縄'],[20185,'鹿儿岛县','鹿兒島縣','鹿児島'],[20188,'鹿儿岛县','鹿兒島縣','鹿児島'],[20075,'神户','神戶','神戸']]){
   await p.evaluate(id=>profile(id,false),id);
   assert.equal(await p.innerText('.sn-stats div:last-child b'),cn);
   assert.ok(await p.evaluate(({id,ja})=>AtlasLookup.hints(people.get(id)).includes(ja),{id,ja}));
   await p.evaluate(()=>modal.querySelector('[data-script=hant]').click());
   assert.equal(await p.innerText('.sn-stats div:last-child b'),tw);
   assert.ok((await p.innerText('.sn-details')).includes(ja));
   await p.evaluate(()=>modal.querySelector('[data-script=hans]').click())
  }
  assert.deepEqual(errors,[]);
  console.log(width,'cast and profiles',JSON.stringify(scope),'OK')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const width of process.argv.length>2?process.argv.slice(2).map(Number):[390,768,1440])await check(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
