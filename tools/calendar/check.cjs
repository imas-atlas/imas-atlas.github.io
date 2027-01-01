// Run from the website root. Sources for the exceptions are in live-review.md.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
require('./audit-birthdays.cjs');
process.chdir(require('node:path').resolve(__dirname,'..','..'));
const ctx=vm.createContext({window:{}});
const discs=fs.readdirSync('data').filter(f=>/^discs[0-9]+[.]js$/.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(f=>f.slice(0,-3));
for(const file of ['catalog','people-data','archive','guide-data',...discs,'calendar-data','dayindex']){
  vm.runInContext(fs.readFileSync((file==='dayindex'?'js/':'data/')+file+'.js','utf8'),ctx,{filename:file+'.js'});
}
const cal=ctx.createDayIndex(), L=ctx.window.LIVE_DB.shows;
const ids=new Set(),dates=new Set(),groups=new Set();
const projects=['as','cg','ml','sm','sc','gk','other'];
const on=(date,project='all')=>cal.forDay(date,project,date).live.filter(g=>g.date===date);
const expected=new Map([
  ['9th_tokyo1005~0','as other'],['live20170128~0','as other'],['live20170129~0','as other'],
  ['ijigenfes_utagassen_eve~0','sc'],['ijigenfes_utagassen_day1~0','cg ml sc'],['ijigenfes_utagassen_day2~0','cg ml sc'],
  ['idolmaster_master_expo~4','ml'],['idolmaster_master_expo~5','sm'],['mnf2025~0','cg ml other'],
  ['gakuen_gkmas_undokai_day1~0','gk'],['gakuen_gkmas_undokai_day2~0','gk'],
  ['idolmaster_876pro_fes_day1~0','other'],['idolmaster_876pro_fes_day2~0','sm other'],
  ['idolmaster_876pro_fes_day3~0','other'],['idolmaster_876pro_fes_day3~1','other']
]);
for(const s of L){
  assert(!ids.has(s.id),'Repeated show ID '+s.id);
  ids.add(s.id); dates.add(s.d); groups.add(s.d+'|'+s.g);
  for(const row of s.tracks)assert(row[2].every(i=>s.cast.includes(i)),s.id+' #'+row[0]);
}
let total=0;
for(const d of dates){
  const same=on(d),covered=new Set();
  for(const p of projects)for(const g of on(d,p))for(const s of g.shows)covered.add(s.id);
  for(const g of same){
    total++;
    assert.equal(new Set(g.shows.map(s=>s.g)).size,1,'Merged unrelated shows '+d);
    assert.equal(new Set(g.shows.map(s=>cal.slot(s,g.shows))).size,g.shows.length,'Duplicate label '+d);
    for(const s of g.shows){
      assert.equal(s.d,d); assert(ids.delete(s.id),s.id); assert(covered.has(s.id),s.id);
    }
  }
}
assert.equal(total,groups.size);assert.equal(ids.size,0);
const mismatches=[];
for(const [id,brands] of expected){
  const s=L.find(s=>s.id===id);assert(s,'Missing fixture '+id);
  const got=projects.filter(p=>on(s.d,p).some(g=>g.shows.some(t=>t.id===id))).join(' ');
  if(got!==brands)mismatches.push({id,brands,got});
}
console.log(L.length+' performances, '+total+' day groups, '+dates.size+' dates, '+expected.size+' lineup cases');
assert.deepEqual(mismatches,[]);

// All anniversary cards must be reachable exactly once, including merged show cards.
const {NAVI,DISCS}=ctx.window;
const events=new Set(NAVI.events.map(e=>e.id));
const iso=d=>new Date(d+'T00:00Z').toISOString().slice(0,10);
assert.equal(events.size,NAVI.events.length);
for(const e of NAVI.events){
  assert.equal(iso(e.date),e.date);
  assert(e.source && /^https:\/\//.test(e.url) && e.brands.length,e.id);
  if(e.type==='音乐')assert(DISCS.tracks.some(t=>t[0]===e.song&&DISCS.albums[t[2]][1]===e.date),e.id+' 音乐事件缺少同名同日版本');
  const links=[e.show,...(e.showLinks||[])].filter(Boolean);
  if(links.length)assert(links.some(id=>L.some(s=>s.id===id&&s.d===e.date)),e.id+' 标记日期无对应场次');
}
for(const id of ['live20170128~0','live20170129~0']){
  const s=L.find(x=>x.id===id);
  assert(s.cast.includes(-33)&&!s.tracks.some(t=>t[2].includes(-33)),id+' 谈话嘉宾');
}
assert.equal(DISCS.albums.find(a=>a[2]==='COCX-37130')[1],'2011-11-23');
const horizon=[...dates,...NAVI.events.map(e=>e.date),...DISCS.albums.map(a=>a[1])].sort().pop();
let year=+horizon.slice(0,4);
while(new Date(Date.UTC(year,1,29)).getUTCMonth()!==1)year++;
let songs=0;
for(let t=Date.UTC(year,0,1);t<Date.UTC(year+1,0,1);t+=86400000){
  const date=new Date(t).toISOString().slice(0,10);
  for(const p of ['all',...projects]){
    const day=cal.forDay(date,p,horizon);
    const cards=day.events.concat(day.live.map(a=>a.event).filter(Boolean));
    if(p==='all')for(const e of cards){
      assert.equal(e.date.slice(5),date.slice(5));
      assert(events.delete(e.id),e.id+' 时间线条目重复');
    }
    const song=cal.song(date,p,horizon);
    assert(song&&song.reason&&song.name&&song.ids.length,p+' '+date+' 缺少推荐');
    if(song.show){
      const s=day.live.flatMap(g=>g.shows).find(s=>s.id===song.show);
      const r=s.tracks[song.row];
      assert.equal(s.d.slice(5),date.slice(5));assert.equal(song.name,r[1]);assert.deepEqual(song.ids,r[2]);
      assert(!r[5]&&!s.external?.[r[0]]);
    }else{
      const r=DISCS.tracks[song.record],a=DISCS.albums[r[2]];
      assert.equal(song.name,r[0]);assert.deepEqual(song.ids,r[6]);
      assert(!r[9]&&!r[7].length&&a[1]<=horizon);
      if(song.reason.includes('同日'))assert.equal(a[1].slice(5),date.slice(5));
      if(song.reason.includes('个人曲'))assert(song.ids.length===1&&day.births.some(b=>b.i===song.ids[0]));
    }
    songs++;
  }
}
assert.equal(events.size,0,'未展示的历史记录 '+[...events]);
for(const [selected,now] of [['2025-12-09','2022-12-31'],['2022-12-10','2026-12-30']]){
 const end=selected<now?selected:now, d=cal.forDay(selected,'all',now);
 assert([...d.live,...d.events].every(x=>x.date<=end));
}
console.log('已检查 '+NAVI.events.length+' 条历史事件、'+songs+' 组日期和筛选条件下的歌曲来源。');
