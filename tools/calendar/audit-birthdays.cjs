'use strict';
// Pass the site root and optionally a different baseline path.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..','..'));
const baseline=JSON.parse(fs.readFileSync(process.argv[3]||path.join(__dirname,'baseline.json'),'utf8'));
const window={LIVE_DB:{shows:[]},NAVI:{events:[]},DISCS:{tracks:[],albums:[]}};
const ctx=vm.createContext({window});
for(const file of ['data/catalog.js','data/people-data.js','data/calendar-data.js','js/dayindex.js']){
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
}
const index=vm.runInContext('createDayIndex()',ctx);
const records={idol:window.IMAS.idols,staff:window.NAVI_PEOPLE.staff,other:window.NAVI_PEOPLE.other};
const all=new Map(), dated=new Map(), extra=new Set();
const id=p=>p.i??p.id;
for(const [group,rows] of Object.entries(records)) for (const p of rows){
  assert(!all.has(id(p)),'同一 ID 重复 '+id(p));
  all.set(id(p),group);
}
for(const [md,ids] of Object.entries(baseline.days)) for(const i of ids){
  assert.equal(new Date('2000-'+md+'T00:00Z').toISOString().slice(5,10),md);
  assert(all.has(i)&&!dated.has(i),'生日基准重复或 ID 不存在 '+i);
  dated.set(i,md);
}
for(const [group,ids] of Object.entries(baseline.unconfirmed)) for(const i of ids){
  assert(all.get(i)===group&&!dated.has(i),'待查 ID 或类型异常 '+i);
  dated.set(i,null);
}
for(const row of window.NAVI_CALENDAR.birthdays){
  assert(!extra.has(row.id),'生日补充项重复 '+row.id);
  assert.equal(dated.get(row.id),row.md,'生日补充项日期有变 '+row.id);
  assert(/^https:\/\//.test(row.source)&&row.note?.trim(),'缺少依据 '+row.id);
  extra.add(row.id);
}
for(const rows of Object.values(records)) for(const p of rows){
  assert(dated.has(id(p)),'请核对新增角色 '+id(p));
  assert.equal(ctx.naviBirthMD(p),dated.get(id(p)),'生日映射变动 '+id(p));
}
let matched=0;
for(let t=Date.UTC(2028,0,1); t<Date.UTC(2029,0,1); t+=86400000){
  const d=new Date(t).toISOString().slice(0,10);
  const day=index.forDay(d,'all',d);
  const expected=baseline.days[d.slice(5)]||[];
  const found=Array.from(day.births,id);
  assert.deepEqual(found.sort(),expected.slice().sort(),d+' 日历与基准不一致');
  matched+=found.length;
}
console.log('已核对 '+all.size+' 名角色和闰年 366 日，其中 '+matched+' 人有生日，分布于 '+Object.keys(baseline.days).length+' 个日期。');
