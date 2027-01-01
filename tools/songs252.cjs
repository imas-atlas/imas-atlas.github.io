'use strict';
// Compare what the visitor can open with the review queues. Never expand a unit to a cast.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const site = process.env.SITE || pathToFileURL(path.join(root,'index.html')).href;
const queues = ['idols','groups','songs'].map(k=>require(path.join(root,'reviews',k+'.json')));
function inspect([person,group,song]) {
 const api = Live.network, {albums,tracks} = DISCS;
 const [authors,signs,sources,stats] = IMAS_CREATORS;
 const errors = [], check = (ok,id)=>{ if(!ok)errors.push(id) };
 const eq = (a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const equalSet = (a,b)=>eq([...a].sort(),[...b].sort());
 const names = xs=>xs.map(x=>x.id);
 const pending = idols.filter(p=>!ProfileLinks.scope(p.i).songs);
 check(equalSet(names(person.noSongs),pending.map(p=>p.i)),'人物队列');
 check(equalSet(names(group.noRepresentative),units.filter(g=>!g.songs.length).map(g=>g.uid)),'组合队列');
 const noSongs = new Set(names(person.noSongs));
 const byMembers = new Map(group.noRepresentative.map(g=>[[...g.members].sort().join(','),g.id]));
 const exact = new Set(), stage = new Set(), linked = new Set(), alternative = [], missing = [], unresolved = [];
 let matched = 0, assignments = 0, versionLinks = 0, stageLinks = 0, partial = 0;
 const groups = new Map(units.map(g=>[g.uid,g]));
 const edition = new Map();
 const norm = s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const stages = new Map(LIVE_DB.shows.map(s=>[s.id,s]));
 const recordKeys = new Map();
 for(const d of api.docs)for(const r of [...d.records,...d.games]) {
  check(!recordKeys.has(r.row),'录音重复 '+r.row);
  recordKeys.set(r.row,d.key);
  const k=norm(r.title);
  if(!edition.has(k))edition.set(k,[]);
  edition.get(k).push(r);
 }
 check(recordKeys.size===tracks.length,'录音索引');
 for(const [i,[name,label,album,no,brand,type,ids,guests,printed,flag]] of tracks.entries()) {
  check(printed && albums[album] && ids.every(x=>!noSongs.has(x)),'录音署名 '+i);
  if(!ids.length&&!guests.length)missing.push(i);
  if(flag)partial++;
  if(flag||guests.length||!ids.length)continue;
  const g=byMembers.get([...ids].sort().join(','));
  if(g!==undefined)exact.add(g);
 }
 check(equalSet(missing,names(song.undivided)),'整体署名');
 for(const s of stages.values())for(const [no,title,ids,other] of s.tracks) {
  check(ids.every(x=>!noSongs.has(x)),'公演署名 '+s.id+'/'+no);
  const g=byMembers.get([...ids].sort().join(','));
  if(g!==undefined)stage.add(g);
 }
 for(const g of groups.values()) {
  check(g.members.every(x=>people.has(x)),'成员 '+g.uid);
  for(const title of g.songs) {
   assignments++;
   const d=api.music.get(api.songKey(title,g.brand));
   const found=[...(d?[...d.records,...d.games]:[]),...(edition.get(norm(title))||[])];
   if(!found.length&&!d?.live.length)unresolved.push([g.uid,title]);
   if(found.some(r=>!r.partial&&!r.guests.length&&equalSet(r.ids,g.members)))matched++;
   else alternative.push([g.uid,title]);
  }
  if(!g.musicLinks)continue;
  linked.add(g.uid);
  for(const row of g.musicLinks.versions||[]){
   check(recordKeys.has(row),'相关录音 '+g.uid+'/'+row);
   versionLinks++;
  }
  for(const [id,no] of g.musicLinks.stages||[]){
   check(stages.get(id)?.tracks.filter(r=>r[0]===no).length===1,'相关公演 '+g.uid+'/'+id+'/'+no);
   stageLinks++;
  }
 }
 for(const [uid,title] of alternative)check(groups.get(uid).musicLinks?.versions.some(row=>tracks[row][0]===title),'例外阵容缺少说明 '+uid+'/'+title);
 const ready=tracks[1250],restart=tracks[1317];
 check(ready[8]==='765PRO ALLSTARS'&&ready[6].includes(-1)&&!ready[6].some(x=>[10009,10010].includes(x)),'双海姐妹合署');
 check(restart[6].length===9&&restart[6].includes(10010)&&!restart[6].includes(10009),'动画插曲九人版');
 check(!unresolved.length,'组合曲目无法定位 '+JSON.stringify(unresolved));
 for(const uid of [...exact,...stage])check(linked.has(uid),'同阵容待核 '+uid);
 const known = new Set();
 for(const [row,name,code,num,ids,url,note] of NAVI_ORIGINS) {
  const t=tracks[row], d=api.music.get(recordKeys.get(row));
  check(d?.known && d.main.row===row && !known.has(d.key) && d.evidence.url===url &&
   eq([t[0],albums[t[2]][2],t[3],t[6]],[name,code,num,ids]) && note && !t[7].length && !t[9],'原唱 '+row);
  known.add(d.key);
 }
 const byRole = 'lcars'.split('').map(()=>new Set()), credited = new Set();
 let versions=0;
 for(const [key,rows] of Object.entries(IMAS_CREDITS)) {
  check(api.music.has(key),'曲库键 '+key);
  for(const [label,indices,sigs,refs] of rows) {
   versions++;
   check(indices.every(i=>recordKeys.get(i)===key),'分版 '+key);
   check(refs.length && refs.every(([u,...xs])=>sources[u]?.startsWith('https://')&&xs.every(x=>x===-1||signs[x])),'署名出处 '+key);
   sigs.forEach((sig,j)=>{
    if(sig===-1)return;
    byRole[j].add(key);
    for(const id of signs[sig][1]){check(authors[id]?.[0],'创作者 '+key);credited.add(id)}
   });
  }
 }
 for(const key of 'lcars')check(stats[key]===byRole['lcars'.indexOf(key)].size,'分工 '+key);
 check(stats.people===credited.size&&stats.versions===versions&&stats.mapped===Object.keys(IMAS_CREDITS).length,'创作统计');
 check(equalSet(names(song.noCredits),api.docs.filter(x=>!IMAS_CREDITS[x.key]?.length).map(d=>d.key)),'创作队列');
 const resolved=song.resolved.filter(x=>x.version==='2.5.2'&&x.queue==='noCredits');
 for(const r of resolved) {
  const [id,no,pos]=r.stage, d=api.music.get(r.id);
  check(d?.live.some(item=>item.s.id===id&&item.r[0]===no&&item.j===pos),'现场定位 '+r.id);
  check(IMAS_CREDITS[r.id]?.some(rec=>rec[3].some(([u,...ss])=>r.evidence.includes(sources[u])&&eq(ss,rec[2]))),'结案证据 '+r.id);
 }
 return {errors,counts:{tracks:tracks.length,known:known.size,groups:groups.size,assignments,matched,alternative,versionLinks,stageLinks,unresolved,
  exact:[...exact],stage:[...stage],partial,pending:pending.length,undivided:missing.length,versions,resolved:resolved.length,noCredits:song.noCredits.length}};
}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site+'#songs',{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForSelector('.mu-grid');
  const result=await page.evaluate(inspect,queues);
  console.log(JSON.stringify(result.counts));
  assert.deepEqual([...errors,...result.errors].slice(0,24),[]);
  // A source must remain reachable from its actual song page, including file:// builds.
  for(const key of ['微熱sos','残酷よ希望となれ','smileingforrinrearrangedmix','twilightskyfor']){
   const item=queues[2].resolved.find(row=>row.id===key);
   await page.goto(site+'#songs/song/'+encodeURIComponent(key));
   const source=page.locator('.cr-sources a[href="'+item.evidence[0]+'"]').first();
   await source.waitFor({state:'attached',timeout:10000});
   const panel=source.locator('xpath=ancestor::details[1]');
   await panel.locator('summary').click();
   assert.ok(await source.isVisible(),key);
  }
  await page.goto(site+'#songs/song/fluorite');
  await page.locator('.mu-evidence').filter({hasText:'有村麻央'}).waitFor({timeout:10000});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
