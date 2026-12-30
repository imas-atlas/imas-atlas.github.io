'use strict';
// Export the actual website index, including stage-only works and disambiguation.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{
 const p=await b.newPage();p.on('pageerror',e=>console.error(e.message));
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href+'#idols/as',{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:90000});
 const rows=await p.evaluate(()=>Live.network.docs.map((d,i)=>{
  const main=d.main||d.games[0],ids=[...d.ids];
  return {i,key:d.key,name:d.name,brand:main?.b||d.live[0]?.s.b||[...d.brands][0]||'',brands:[...d.brands],artists:main?.artist||ids.slice(0,8).map(Live.network.name).join('、'),ids,artistNames:ids.map(id=>people.get(id)?.jp||Live.network.name(id)),album:main?.album||'',code:main?.code||'',url:main?.url||d.live[0]?.s.url||'',titles:[...new Set([...d.records,...d.games].map(t=>t.title).concat(d.live.map(l=>l.r[1])))],records:d.records.length,games:d.games.length,live:d.live.length}
 }));
 fs.writeFileSync(process.argv[2]||'catalog.json',JSON.stringify(rows,null,1)+'\n');console.log(rows.length,'works')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
