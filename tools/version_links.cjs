'use strict';
// Browser-side checks use the actual recording / game / stage objects and rendered link tokens.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const home=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,proxy:process.env.TEST_PROXY?{server:process.env.HTTPS_PROXY}:undefined,args:['--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({ignoreHTTPSErrors:!!process.env.TEST_PROXY}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(home+'#songs',{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForSelector('.mu-grid',{timeout:100000});
  const result=await page.evaluate(()=>{
   const a=Live.network,records=new Set(),cues=new Set(),pins=new Set(),checked=new Set(),bad=[],raw=DISCS.tracks;
   const expected=new Map(NAVI_ORIGINS.map(r=>[r[0],r]));
   function check(ok,...detail){if(!ok&&bad.length<15)bad.push(detail)}
   const node=document.createElement('template');
   for(const d of a.docs){
    check(d.key&&a.music.get(d.key)===d,'doc',d.name);
    const evidence=d.records.filter(t=>expected.has(t.row));
    check(evidence.length<=1&&d.known===!!evidence.length,'evidence',d.name);
    if(d.known){
     check(d.main===evidence[0]&&expected.get(d.main.row)?.[5]===d.evidence?.url,'original',d.key);
     checked.add(d.main.row)
    }
    for(const t of [...d.records,...d.games]){
     const r=raw[t.row];
     check(r&&!records.has(t.row)&&t.key===d.key&&r[6]===t.ids&&r[7]===t.guests&&t.artist===r[8]&&t.code===DISCS.albums[r[2]][2],'version',t.row);
     node.innerHTML=a.songButton(d.key,'到本版','',t);
     check(node.content.querySelector('[data-record]')?.dataset.record===String(t.row),'route',t.row);
     records.add(t.row)
    }
    for(const entry of d.live){
     const {s,j,r}=entry,token=a.rowToken(entry),pin=JSON.stringify(NaviLibrary.track(s,j));
     check(r===s.tracks[j]&&d.key===r.key&&!cues.has(token)&&!pins.has(pin),'stage',s.id,j,token);
     node.innerHTML=a.songButton(d.key,'到本场','',null,entry);
     check(node.content.querySelector('[data-stage-ref]')?.dataset.stageRef===token,'stage URL',s.id,j);
     pins.add(pin);cues.add(token)
    }
   }
   const backgrounds=new Set();
   for(const title of Object.keys(LIVE_DB.recordings)){
    const key=a.songKey(title),d=a.music.get(key);
    check(d&&!backgrounds.has(key)&&[...d.records,...d.games,...d.refs].some(t=>t.name===title),'background',title);
    backgrounds.add(key)
   }
   let notes=0;
   for(const s of LIVE_DB.shows)for(const number of Object.keys(s.trackNotes||{})){
    const rows=s.tracks.filter(r=>String(r[0])===number);
    check(rows.length===1&&a.music.get(rows[0].key)?.live.some(e=>e.s===s&&e.r===rows[0]),'stage note',s.id,number);
    notes++
   }
   check(checked.size===expected.size,'omitted evidence');
   check(records.size===raw.length&&cues.size===LIVE_DB.shows.reduce((n,x)=>n+x.tracks.length,0),'totals');
   return {version:NAVI_RELEASE.version,works:a.docs.length,verifiedOriginals:checked.size,versions:records.size,performances:cues.size,pins:pins.size,backgrounds:backgrounds.size,notes,bad}
  });
  console.log(JSON.stringify(result));assert.deepEqual(errors,[]);assert.deepEqual(result.bad,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,310));process.exitCode=1})
