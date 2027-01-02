'use strict';
// Reconstruct the expected answer from each pressing and each printed set
// list. The search indexes supply the answers under test, not the fixtures.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const site=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
const event='ijigenfes_utagassen_day2~0',mio='本田未央 私のSymphony';
async function sweep(p){
 const stats=await p.evaluate(()=>{
  const api=Live.network,errors=[];
  function check(ok,...what){if(!ok&&errors.length<30)errors.push(what)}
  for(const q of ['棒球','薯条','鹿児島県','炸猪排']){
   check(!api.filterMusic(q,'record').length&&!api.filterMusic(q,'live').length,'unrelated profile term',q)
  }
  for(const q of ['前川喵','Asuran','なーちゃん']){
   check(api.filterMusic(q,'record').length>0,'lost role alias',q)
  }
  const byCode=new Map(),solos=new Set(),byRow=new Map();
  for(const d of api.docs)for(const t of d.records)byRow.set(t.row,d.key);
  DISCS.tracks.forEach((row,id)=>{
   if(!byRow.has(id))return;
   const code=DISCS.albums[row[2]][2],key=byRow.get(id);
   if(row[5]==='solo')solos.add(key);
   if(!code)return;
   if(!byCode.has(code))byCode.set(code,[]);
   byCode.get(code).push({id,key,type:row[5]})
  });
  let targeted=0,ranges=0,positive=0;
  for(const [code,rows] of byCode){
   if(!rows.some(t=>t.type==='solo')&&rows.some(t=>solos.has(t.key))){
    if(/^[A-Z]+-\d+$/.test(code))targeted++;else ranges++
   }
   const lookup=NaviTitles.search(code);
   check(!NaviShows.tracks(code,lookup).size&&lookup.best.every(h=>!NaviTitles.context(h)),'album as show',code);
   for(const kind of ['record','solo','cover','arrange']){
    const expected=rows.filter(t=>kind==='record'||t.type===kind);
    const keys=new Set(expected.map(t=>t.key)),hits=api.filterMusic(code,kind);
    if(kind==='solo'&&expected.length)positive++;
    check(hits.length===keys.size,code,kind,'count',hits.length,keys.size);
    for(const {d,record} of hits){
     check(record?.code===code&&expected.some(t=>t.key===d.key&&record.row===t.id),code,kind,d.name,record?.row);
     keys.delete(d.key)
    }
    check(!keys.size,code,kind,'missing',...keys)
   }
  }
  const byTrack=(q,k='')=>api.filterMusic(q,k).map(x=>x.record);
  for(const [q,no] of [['COCX-41738 KAWAII ウォーズ','4'],['SACX-1098 #09','9'],['COCX-42278 #7','7'],['COCX-42278 #8 高垣楓','8']]){
   const [t,...more]=byTrack(q);
   check(t?.code===q.split(' ')[0]&&t.no===no&&!more.length,'track',q,t?.no);
   check(!NaviShows.tracks(q).size,'album cross-match',q)
  }
  for(const q of ['COCX-41738 #4 久川凪','COCX-41738 #9','COCX-42278 #7 高垣楓','COCX-42278 #8 星街すいせい'])check(!byTrack(q).length,'singer outside edition',q);
  const duet=byTrack('COCX-42278 #1')[0];
  check(duet?.ids.includes(20098)&&duet.guests.includes('星街すいせい'),'duet');
  check(byTrack('三颗星')[0]?.ids.includes(20146)&&!byTrack('三颗星','solo').length,'personal song');
  const unresolved=byTrack('LACA-9571 #22')[0];
  check(unresolved&&!unresolved.ids.length&&unresolved.artist&&!byTrack('LACA-9571 #22','solo').length,'collective only');
  const castRows=[
   [10008,'落合祐里香','浅倉杏美',3],[40032,'徳武竜也','比留間俊哉',7],
   [40039,'村瀬歩','伊能幸輝',10],[50021,'成海瑠奈','希水しお',16]
  ];
  let castChecks=0,historic=0;
  for(const [id,older,current,minimum] of castRows){
   const shows=LIVE_DB.shows.filter(s=>s.cast.includes(id));
   check(shows.filter(s=>s.cv?.[id]===older).length>=minimum,older,'historical coverage');
   for(const s of shows)if(s.cv?.[id]===older)for(const [j,r] of s.tracks.entries())if(r[2].includes(id)){
    if(id===50021)historic++;
    for(const term of [older,current,people.get(id).cn]){
     const query=term+' '+r[1],h=NaviTitles.search(query).out.get(api.music.get(r.key));
     check(!!h?.stage?.({s,r,j})===(term!==current),query,s.id,r[0])
    }
   }
   for(const query of [older,current]){
    const expected=new Set();
    for(const s of shows){
     const should=(s.cv?.[id]||people.get(id).cv)===query;
     check(api.actorMatches(id,s,query)===should,query,s.id);castChecks++;
     if(should)for(const r of s.tracks)if(!r[5]&&r[2].includes(id)&&r[3]!=='管弦乐演奏')expected.add(r.key)
    }
    const hits=api.filterMusic(query,'live');
    check(hits.length===expected.size,query,'songs',hits.length,expected.size);
    for(const {d,stage} of hits)check(expected.has(d.key)&&stage?.r[2].includes(id)&&(stage.s.cv?.[id]||people.get(id).cv)===query,query,d.name,stage?.s.id);
    for(const {record} of api.filterMusic(query,'record')){
     const names=query==='落合祐里香'?['長谷優里奈','落合祐里香']:[query];
     check(record?.ids.includes(id)&&names.some(n=>record.artist.replace(/\s/g,'').includes(n)),'uncredited singer',query,record?.code,record?.no)
    }
   }
  }
  for(const [a,b] of [['高橋未奈美','髙橋ミナミ'],['寺川愛美','愛美'],['落合祐里香','長谷優里奈']]){
   for(const kind of ['live','record']){
    const ids=q=>api.filterMusic(q,kind).map(x=>kind==='live'?api.rowToken(x.stage):x.record.row);
    const v=ids(a);check(v.length&&v.join()===ids(b).join(),a,b,kind)
   }
  }
  return {codes:byCode.size,targeted,ranges,positive,castChecks,historic,errors}
 });
 console.log(JSON.stringify(stats));assert.deepEqual(stats.errors,[]);
 assert.ok(stats.targeted>=559&&stats.ranges>=5&&stats.positive>=440&&stats.historic>=110);
 const shows=await p.evaluate(()=>LIVE_DB.shows.filter(s=>s.external).map(s=>s.id));
 let checks=0,tracks=0;
 for(const id of shows){
  await p.goto(site+'#live/show/'+id,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(id=>Live.snapshot().selected===id&&document.querySelector('#ls-find'),id);
  const report=await p.evaluate(id=>{
   const api=Live.network,s=LIVE_DB.shows.find(s=>s.id===id),issues=[],field=document.querySelector('#ls-find');
   let tracks=0,checks=0;
   for(const [j,r] of s.tracks.entries()){
    if(!s.external[r[0]]||r[5]||!r[2].length)continue;
    tracks++;
    const other=idols.find(p=>!r[2].includes(p.i));
    const q=other.cn+' '+r[1];
    if(NaviShows.tracks(q).get(s)?.includes(j))issues.push([q,r[0],'uncredited']);
    for(const i of r[2]){
     const q=people.get(i).cn+' '+r[1],doc=api.music.get(r.key);
     const title=NaviTitles.search(q),h=title.out.get(doc);
     if(!h?.stage?.({s,r,j})||!NaviShows.tracks(q,title).get(s)?.includes(j))issues.push([q,r[0],'stage']);
     const local=api.filterMusic(q,'live').find(hit=>hit.d===doc);
     if(!local?.stage||!h?.stage?.(local.stage))issues.push([q,r[0],'song']);
     field.value=q;field.dispatchEvent(new Event('input',{bubbles:true}));
     if(document.querySelector('#lv-set [data-track="'+j+'"]')?.hidden!==false)issues.push([q,r[0],'set']);
     checks++
    }
   }
   return {tracks,checks,issues}
  },id);
  assert.deepEqual(report.issues,[],id+' '+JSON.stringify(report.issues.slice(0,5)));
  checks+=report.checks;tracks+=report.tracks
 }
 console.log({shows:shows.length,tracks,checks});assert.ok(shows.length>=7&&tracks>=38&&checks>=297)
}
async function run(browser,width,full){
 const mobile=width<760,p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(90000);
 if(site.startsWith('file:'))await p.context().setOffline(true);
 const go=async(h,selector)=>{await p.goto(site+'#'+h,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForSelector(selector)};
 const click=async s=>mobile?p.locator(s).first().tap():p.locator(s).first().click();
 const layout=async()=>{
  assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#list,.mu-tile,.mu-hero,.mu-source,.mu-compare,.lv-stage,.lv-track')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.clientWidth,x.scrollWidth])),[]);
  assert.equal(await p.locator('#list .ng-direct,#list [data-l=stage]').count(),0);
  assert.deepEqual(errors,[])
 };
 try{
  await go('songs/filter?q=COCX-41738&kind=solo','.lv-empty');
  assert.match(await p.innerText('.lv-count'),/· 0/);
  assert.equal(await p.locator('.mu-grid .mu-tile').count(),0);
  await click('.mu-related summary');await layout();
  const outside='.mu-related [data-l=song]:has-text("KAWAII ウォーズ"):has-text("SACX-1098"):has-text("曲序 9")';
  await click(outside);await p.waitForSelector('.mu-primary');
  assert.match(await p.innerText('.mu-primary'),/SACX-1098.*曲序 9/);
  await p.goBack();await p.waitForSelector('.lv-empty');
  await click('[data-l=genre][data-val=record]');
  const press='.mu-tile:has-text("ダンス・ダンス・ダンス")';
  await click(press);await p.waitForSelector('.mu-primary');
  assert.match(await p.innerText('.mu-primary'),/COCX-41738.*曲序 5/);
  assert.match(await p.innerText('[data-lsel=reference] option:checked'),/COCX-41738/);await layout();
  await p.goBack();await p.waitForSelector(press);
  await click('.mu-grid .mu-tile:has-text("KAWAII ウォーズ")');await p.waitForSelector('.mu-primary');
  assert.match(await p.innerText('.mu-primary'),/COCX-41738.*曲序 4/);
  assert.equal(await p.locator('.mu-primary .mu-members [data-id]').count(),12);
  await go('find/COCX-41738','.sf-song');assert.equal(await p.locator('.sf-show').count(),0);
  await go('songs/filter?q=COCX-42278&kind=solo','.mu-tile:has-text("星街すいせい")');
  const guest='.mu-grid .mu-tile:has-text("ジュビリー")';
  assert.equal(await p.locator(guest+' .small').count(),0);
  await click(guest);await p.waitForSelector('.mu-primary');
  assert.match(await p.innerText('.mu-primary'),/COCX-42278.*曲序 7/);
  assert.equal(await p.locator('.mu-primary [data-id]').count(),0);await layout();
  await go('songs/filter?kind=solo&q='+encodeURIComponent('COCX-42278 高垣楓'),'.mu-grid .mu-tile');
  await click('.mu-grid .mu-tile');await p.waitForSelector('.mu-primary [data-id="20098"]');
  assert.match(await p.innerText('.mu-primary'),/COCX-42278.*曲序 8/);
  await go('songs','.mu-hero');
  for(const b of ['as','cg','ml','sc','sm','gk','ds','st','rival','va','mix','ot']){
   await click('[data-l=brand][data-val="'+b+'"]');
   assert.equal(await p.locator('.mu-art .small:not(.b-'+b+')').count(),0,b);
   if(!['mix','ot'].includes(b))assert.ok(await p.locator('.mu-art .small').count(),b)
  }
  await layout();
  for(const [h,selector] of [['find/'+encodeURIComponent(mio),'.sf-song'],['songs/filter?q='+encodeURIComponent(mio),'.mu-grid'],['live/filter?q='+encodeURIComponent(mio),'.mu-search']]){
   const link=selector+' [data-stage-ref="'+event+':41"]';
   await go(h,link);assert.match(await p.innerText(link),/Liella!/);
   await click(link);await p.waitForSelector('.mu-source');
   assert.match(await p.innerText('.mu-source'),/本田未央/);assert.match(await p.innerText('.mu-source'),/Liella!/);await layout();
   await click('.mu-source [data-l=show]');await p.waitForSelector('.lv-track[open]');assert.match(await p.innerText('.lv-track[open]'),/私のSymphony/)
  }
  await p.fill('#ls-find',mio);
  assert.equal(await p.locator('.lv-track:not([hidden])').count(),1);await layout();
  await click('[data-l=mode][data-val=solo]');assert.equal(await p.locator('.lv-track:not([hidden])').count(),0);
  await go('live/filter?year=2019&q='+encodeURIComponent('希水しお'),'.lv-empty');assert.match(await p.innerText('.lv-count'),/0 个场次/);
  await go('live/filter?year=2019&q='+encodeURIComponent('成海瑠奈'),'.lv-grid');assert.match(await p.innerText('.lv-count'),/6 个场次/);
  await go('live/show/shinycolors1st0309~0','#ls-find');
  await p.fill('#ls-find','希水しお');assert.equal(await p.locator('.lv-track:not([hidden])').count(),0);
  await p.fill('#ls-find','成海瑠奈');assert.equal(await p.locator('.lv-track:not([hidden])').count(),8);
  await p.fill('#ls-find','三峰结华');assert.equal(await p.locator('.lv-track:not([hidden])').count(),8);
  const pair=await p.evaluate(()=>LIVE_DB.shows.find(s=>s.id==='ijigenfes_utagassen_day2~0').tracks.find(r=>r[0]==='18')[2]);
  await go('live/joint/'+pair.join(',')+'/sing/all','.lv-track');
  const duet='.lv-track:has-text("Mix shake!!")';
  assert.ok(await p.locator(duet).count());await click('[data-l=pair-only]');assert.equal(await p.locator(duet).count(),0);
  await go('live/stage/'+event+'/0','.lv-stage');await click('[data-l=next]');assert.match(p.url(),/\/1$/);await layout();
  if(full)await sweep(p);
  assert.deepEqual(errors,[]);console.log(width,'music265 OK')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 const widths=process.argv.length>2?process.argv.slice(2).map(Number):[390,768,1440];
 try{for(const [i,width] of widths.entries())await run(browser,width,i===0)}finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
