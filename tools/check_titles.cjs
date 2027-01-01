'use strict';
// Reverse lookups use the live matcher; expected owners are reconstructed from
// the independent data chunks, not from the matcher's own inverted index.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const site=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{
  const page=await b.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site+'#songs',{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:90000});
  const stats=await page.evaluate(community=>{
   const {docs,music}=Live.network,mt=NaviTitles,expected=new Map(),issues=[],risks=[];
   const data=window.NAVI_TITLES.filter(Array.isArray).flat();
   const total=new Set(data.map(r=>r[0]));
   if(total.size!==docs.length||total.size!==data.length)throw Error('Catalog coverage');
   let queries=0,unique=0,originals=0,aliases=0,collisions=0;
   function issue(...a){if(issues.length<40)issues.push(a)}
   const owners=new Map(),key=x=>mt.fold(x)||x.toLowerCase();
   mt.build();
   function add(q,k){
    let id=key(q);if(!owners.has(id))owners.set(id,new Set());
    owners.get(id).add(k);
   }
   for(const [k,rows] of data){
    const d=music.get(k);if(!d)throw Error('Unknown key '+k);
    add(d.name,k);for(const [,n] of rows)add(n,k)
   }
   const start=performance.now();
   for(const [k,rows] of data){
    const d=music.get(k);
    for(const [type,name] of [['original',d.name],...rows]){
     const hits=mt.search(name),hit=hits.out.get(d),first=hits.best[0];
     const keys=owners.get(key(name));
     queries++;
     if(!hit||hit.score>=40)issue('not a complete hit',k,name,first?.d.name);
     if(type==='original'){
      originals++;
      if(!hit||hit.score!==0)issue('original not first tier',k,name)
     }else{
      aliases++;
      if(keys.size===1){
       unique++;if(first?.d!==d)issue('unique',k,name,first?.d.name,first?.type)
      }
     }
     if(keys.size>1&&!expected.has(key(name))){
      expected.set(key(name),true);collisions++;
      for(const id of keys)if(!(hits.out.get(music.get(id))?.score<40))issue('lost homonym',name,id);
      risks.push([name,...[...keys].map(id=>[id,music.get(id).name,music.get(id).main?.artist||'Live'])])
     }
    }
   }
   let traditional=0;
   for(const [k,rows] of data)for(const [type,name] of rows){
    if(!['zh','zhAlt','zhOfficial','fan'].includes(type))continue;
    const q=AtlasLocale.asTraditional(name);
    if(q===name)continue;
    traditional++;
    const hits=mt.search(q);
    if(!(hits.out.get(music.get(k))?.score<40))issue('traditional title',k,name,q);
    if(!AtlasSuggest.lookup(q).some(o=>o.item.action?.l==='song'&&o.item.action.key===k&&o.score<=2))issue('traditional suggestion',k,name,q);
    if(key(q)!==key(name)){
     const known=owners.get(key(q));
     if(known&&[...known].some(id=>id!==k))issue('new traditional homonym',k,name,q,...known);
     add(q,k)
    }
   }
   if(!traditional)issue('empty traditional spelling test');
   for(const {key:k,alias:q,kind,url} of community){
    const d=music.get(k),hit=mt.search(q).out.get(d);
    if(!hit||hit.type!==kind||hit.score>=40)issue('community',k,q,hit?.type);
    if(!AtlasSuggest.lookup(q).slice(0,4).some(o=>o.item.action?.l==='song'&&o.item.action.key===k&&o.score<=2))issue('home',k,q);
    const el=document.createElement('div');
    el.innerHTML=mt.details(d);
    if(![...el.querySelectorAll('dd')].some(cell=>{
     const a=cell.querySelector('a');
     return cell.firstChild?.textContent===q&&cell.previousElementSibling?.textContent===mt.labels[kind]&&
      a?.getAttribute('href')===url&&a.target==='_blank'&&['noopener','noreferrer'].every(rel=>a.relList.contains(rel))
    }))issue('community detail',k,q);
   }
   return {traditional,community:community.length,works:docs.length,queries,originals,aliases,unique,collisions,ms:Math.round(performance.now()-start),risks,issues}
  },require('./zh_titles/community.json'));
  if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify(stats,null,2)+'\n');
  console.log(JSON.stringify({...stats,risks:undefined}));
  assert.deepEqual(errors,[]);assert.deepEqual(stats.issues,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,520));process.exitCode=1})
