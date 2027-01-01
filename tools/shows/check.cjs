'use strict';
// Check from the site root without downloading external content.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),src=path.join(root,'js/shows.js');
const read=file=>fs.readFileSync(file,'utf8');
const flags=process.argv.slice(2),write=flags.includes('--write'),approved=flags.includes('--reviewed');
assert(flags.every(s=>['--write','--reviewed'].includes(s)), 'Unknown option');
assert(!approved||write,'Review requires --write');
const table=JSON.parse(read(path.join(__dirname,'catalog.json')));
const marker=/^ const data=.*; \/\/ GENERATED SHOW ALIASES$/m;
const original=read(src);assert(marker.test(original),'Missing generated data marker');
const text=JSON.stringify(table);assert(!/<\/?script|[\x00-\x1f]/i.test(text),'Unsafe alias');
const next=original.replace(marker,()=> ' const data='+text+'; // GENERATED SHOW ALIASES');
const ctx={window:{}};vm.createContext(ctx);
for(const file of ['data/archive.js','data/titles00.js'])vm.runInContext(read(path.join(root,file)),ctx);
vm.runInContext(next,ctx);
const {LIVE_DB:{shows},NaviShows:{fold,lookup,columns}}=ctx.window;
const names=keys=>[...new Set(keys)].sort();
const count=new Map(),signatures={},owners=new Map(),issues=[];
let checks=0;
for(const [section,field] of [['groups','g'],['venues','v'],['brands','b'],['extra','id']]){
 const required=names(shows.map(s=>s[field])),have=Object.keys(table[section]).sort();
 const missing=section==='extra'?[]:required.filter(key=>!have.includes(key));
 const stale=have.filter(key=>!required.includes(key));
 if(missing.length||stale.length)issues.push({section,missing,stale});
 for(const [k,v] of Object.entries(table[section])){
  const terms=v.split('|');
  assert.equal(terms.length,new Set(terms).size,'Duplicate spelling '+section+' '+k);
  assert(terms.every(t=>fold(t)&&t.trim()===t&&!/[\x00-\x1f]/.test(t)),'Blank or invalid spelling '+section+' '+k);
 }
}
assert(!issues.length,'Review changed event groups, venues and IDs '+JSON.stringify(issues));
const digest=data=>crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0,20);
for(const s of shows){
 assert(s.id&&!signatures[s.id]&&s.n&&s.v&&s.day&&s.d&&(s.site||s.source||s.f),'Missing metadata '+s.id);
 const fields=columns(s);
 signatures[s.id]=digest([s.b,s.g,s.id,s.d,s.day,s.n,s.sub,s.v,s.f,s.site,s.source,fields]);
 count.set(s.b,(count.get(s.b)||0)+1);
 for(const [kind,labels] of fields){
  for(const name of labels.filter(Boolean)){
   const key=fold(name),result=lookup(name);
   assert(result.strong&&result.hits.has(s),[s.id,kind,name].join(' '));
   checks++;
   if(kind!=='公演'&&kind!=='会场')continue;
   if(!owners.has(key))owners.set(key,new Set());
   owners.get(key).add((kind==='公演'?'g:':'v:')+(kind==='公演'?s.g:s.v));
  }
 }
}
const shared=Object.fromEntries([...owners].filter(([,ids])=>ids.size>1).map(([k,ids])=>[k,names(ids)]).sort(([a],[b])=>a<b?-1:a>b?1:0));
const snapshots=Object.fromEntries(Object.entries(shared).map(([key,ids])=>[key,[ids.length,digest(ids)]]));
const snapshot={shows:signatures,shared:snapshots};
const ledger=path.join(__dirname,'review.json');
const previous=fs.existsSync(ledger)?JSON.parse(read(ledger)):{shows:{},shared:{}};
let differences=0;
for(const [k,v] of Object.entries(snapshot)){
 const before=previous[k];
 const keys=names([...Object.keys(v),...Object.keys(before)]).filter(key=>JSON.stringify(before[key])!==JSON.stringify(v[key]));
 if(keys.length){
  console.log('Review '+k+' ('+keys.length+')',keys.join(', '));
  if(k==='shared')for(const key of keys)console.log(key,shared[key]||'no longer shared');
  differences+=keys.length
 }
}
function expected(q,select){
 const ids=names(shows.filter(select).map(s=>s.id));
 assert(ids.length,q+' has no reference shows');
 const result=lookup(q);
 assert(result.strong,q+' must be an exact or compound match');
 assert.deepEqual(names([...result.hits.keys()].map(s=>s.id)),ids,q);
}
expected('MOIW',s=>s.g.startsWith('moiw'));
expected('ＭＯＩＷ ２０２３ ＤＡＹ２',s=>s.g==='moiw2023'&&s.day==='DAY2');
for(const q of ['SSA','さいたまスーパーアリーナ','GMO Arena Saitama'])expected(q,s=>/さいたまスーパーアリーナ|GMOアリーナさいたま/.test(s.v));
for(const q of ['东京巨蛋','東京巨蛋','Tokyo Dome','東京ドーム'])expected(q,s=>s.v==='東京ドーム');
for(const q of ['百万10th','ML10th','ミリオン10th','MILLION LIVE! 10th'])expected(q,s=>s.g.startsWith('million_10th_act'));
expected('闪彩7th',s=>s.g.startsWith('shinycolors_7th'));
expected('ML10th Act4 D2',s=>s.g==='million_10th_act4_day2'&&s.day==='DAY2');
expected('2023年12月9日',s=>s.d==='2023-12-09');
expected('765AS 7th',s=>s.b==='as'&&s.n.includes('7th ANNIVERSARY'));
expected('灰姑娘5th',s=>s.g.startsWith('cinderella5th'));
expected('SideM 11th',s=>s.g.startsWith('sidem_11th'));
expected('学偶1st',s=>s.g.startsWith('gakuen_1stperiod'));
expected('上海 夜场',s=>s.v.includes('上海')&&s.day.includes('夜'));
expected('876 Fes',s=>s.g==='idolmaster_876pro_fes_day3');
for(const q of ['MOIW 2023 Day3','ML10th Act8','东京巨蛋 1999','不存在的演出'])assert.equal(lookup(q).hits.size,0,q);
console.log(JSON.stringify({shows:shows.length,groups:Object.keys(table.groups).length,venues:Object.keys(table.venues).length,
 byBrand:Object.fromEntries(count),checks,shared:Object.keys(shared).length,changes:differences}));
if(differences&&!approved)throw Error('Review changed metadata and shared spellings. Only then use --write --reviewed.');
if(write){
 if(next!==original)fs.writeFileSync(src,next);
 if(differences)fs.writeFileSync(ledger,JSON.stringify(snapshot,null,1)+'\n')
}else assert(next===original,'Regenerate public show data with --write');
