'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),version=require('../UPDATE-STATUS.json').version;
const widths=[320,375,390,430,565,566,700,701,768,844,900,901,1024,1150,1151,1440];
const grid='.wk-grid .wk-card', groups=['游戏','动画','漫画','小说与故事','广播与音声','影视与舞台','其他出版物'];
const output=process.argv[3];
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 const type={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml'}[file.split('.').pop()];
 res.setHeader('Content-Type',type||'application/octet-stream');fs.createReadStream(file).pipe(res)
});
async function run(b,base,offline){
 const label=offline?'offline':'site',errors=[],heap=[];
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline,reducedMotion:'reduce'});
 const cdp=await p.context().newCDPSession(p);
 const sample=async()=>heap.push((await cdp.send('Runtime.getHeapUsage')).usedSize);
 const shot=async id=>{if(output)await p.screenshot({path:path.join(output,label+'-'+id+'.png')})};
 const l=s=>p.locator(s).first(),wait=s=>l(s).waitFor({state:'visible',timeout:12000});
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(offline&&/^https?:/.test(r.url()))errors.push('external request')});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,120))});
 const start=Date.now();
 await p.goto(base+'#works?group=游戏&limit=480',{waitUntil:'domcontentloaded',timeout:120000});
 await wait(grid);await p.evaluate(()=>document.fonts.ready);
 const cold=Date.now()-start;await sample();
 try{
  await p.evaluate(async offline=>{
   const {items,episodes}=ATLAS_WORKS;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const find=q=>AtlasWorks.query(q);
   const both=sep=>find('天海春香'+sep+'如月千早').hits.map(e=>e.id).sort().join(',');
   check(both(' ')&&['×','+',' & ','、',',','，'].every(sep=>both(sep)===both(' ')),'joint episodes');
   check(!find('偶像大师 2').hits.length&&[...find('偶像大师 2').found.keys()].some(w=>w.id==='G008'),'numbered game');
   for(const [q,key] of Object.entries({'本家剧场版':'V016','走向光辉的未来':'V016','MLTD':'G025','剧场时光':'G025','学マス':'G037','学偶':'G037','Stella Stage':'G027','星光舞台':'G020','VOY@GER':'V020','U149':'V057'})){
    check([...find(q).found.keys()].some(x=>x.id===key),q)
   }
   for(const [q,key] of Object.entries({'百万现场 第9集':'V069/9','百萬現場 第 ９ 集':'V069/9','本家动画 13':'V004/13','偶像大师 2011 第13集':'V004/13','灰姑娘第二季第1集':'V018/14','灰姑娘女孩 第14集':'V018/14','灰姑娘 第二季 第12集':'V018/25','闪耀色彩 第二季 第1集':'V073/1','Shiny Colors season 2 ep.1':'V073/1','アイドルマスター シャイニーカラーズ 2nd season 第1話':'V073/1','アイドルマスター シンデレラガールズ 2nd SEASON 第1話':'V018/14','灰姑娘第二季 1':'V018/14','灰姑娘第一季第1集':'V017/1','SideM 第13集':'V061/13'})){
    const hits=find(q).hits;check(hits.length===1&&hits[0].id===key,q+JSON.stringify(hits.map(x=>x.id)));
    check(renderSearch(q).includes('data-work="'+key+'"'),'global '+q)
   }
   for(const q of ['灰姑娘 —1集','灰姑娘 -1','灰姑娘女孩 第–1集','灰姑娘女孩 第-1集','灰姑娘女孩 第−1集','灰姑娘女孩 第1.5集','本家动画 99','灰姑娘第一季第14集','灰姑娘第二季第0集','闪耀色彩第二季第13集','百万现场 第13集']){
    const r=find(q);check(!r.hits.length&&!r.found.size,q)
   }
   for(const [q,id] of Object.entries({'星组':0,'illumination STARS':0,'安提卡':1,'放课后':2,'花组':3,'ALSTROEMERIA':3,'迷光':4,'水组':5,'ノクチル':5})){
    const r=find(q);check(r.hits.length>0&&r.hits.every(x=>episodes.find(e=>e.work+'/'+e.no===x.id).groups?.includes(id)),q);
    check(r.hits.every(x=>AtlasWorks.forGroup(id).includes('data-work="'+x.id+'"')),'reverse '+q)
   }
   check(['R060','R146','B077'].every(k=>[...find('初星学园放送部').found.keys()].some(w=>w.id===k)),'cross-media');
   for(const k of ['B077','R060','R146']){
    const w=items.find(w=>w.id===k);check(['B077','R060','R146'].every(x=>x===k||w.related.includes(x)),k)
   }
   check(AtlasWorks.iconFor('G030')&&!AtlasWorks.iconFor('G029'),'distinct archived regions');
   for(const w of items)for(const n of [w.title,w.cn,...w.aliases||[]].filter(Boolean))
    check(find(n).found.has(w),'title lost '+w.id+' '+n);
   const ids=new Set(items.map(w=>w.id));
   for(const w of items){
    for(const id of w.groups||[])check(AtlasWorks.forGroup(id).includes('data-work="'+w.id+'"'),w.id);
    for(const id of w.related||[])check(ids.has(id),w.id);
    for(const key of [w.art,w.archiveIcon,...Object.values(w.icons||{})].filter(Boolean)){
     const img=new Image();img.src=window.WORK_ART?.[key]||'assets/works/'+key+'.webp';
     if(offline)check(img.src.startsWith('data:image/webp;base64,'),'offline '+key);
     await img.decode();check(img.naturalWidth&&img.naturalHeight,key)
    }
   }
   check(AtlasWorks.forSong(Live.network.songKey('VOY@GER')).includes('data-work="V020"'),'VOY@GER');
  },offline);
  for(const script of ['hans','hant']){
   if(script==='hant'){await l('[data-script=hant]:visible').tap();await wait('html[lang=zh-Hant]')}
   for(const width of widths){
    const height=width===768?1024:width===844?390:width>=900?800:844;
    await p.setViewportSize({width,height});
    const count=await p.evaluate(async names=>{
     AtlasWorks.read('#works?limit=480');AtlasWorks.render();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const rect=x=>x.getBoundingClientRect(),seen=new Set(),types=new Set(),edges=new Map(),lines=new Map();
     for(const card of document.querySelectorAll('.wk-grid .wk-card')){
      const id=card.dataset.work.slice(7,11),a=card.firstElementChild,m=card.lastElementChild;
      const box=rect(card),x=rect(a),y=rect(m),size=Math.round(box.width);
      if(box.width<100||x.width<.27*(box.width-2)||x.width>.36*box.width||Math.abs(x.right-y.left)>1||card.scrollWidth>card.clientWidth+1||m.scrollWidth>m.clientWidth+1||m.scrollHeight>m.clientHeight+1)throw Error(id+' overflow '+[innerWidth,box.width,x.width,m.scrollWidth,m.clientWidth]);
      for(const item of m.children)if(rect(item).right>box.right+1||rect(item).bottom>box.bottom+1||item.scrollWidth>item.clientWidth+1)throw Error(id+' cut off '+item.tagName);
      if(edges.has(size)&&Math.abs(edges.get(size)-(y.left-box.left))>1)throw Error(id+' misaligned');
      if(lines.has(box.top)&&Math.abs(lines.get(box.top)-box.height)>1)throw Error(id+' row');
      lines.set(box.top,box.height);edges.set(size,y.left-box.left);seen.add(id);types.add(a.dataset.medium)
     }
     if(seen.size!==ATLAS_WORKS.items.length||names.some(x=>!types.has(x))||document.documentElement.scrollWidth>innerWidth+1)throw Error('catalogue coverage '+seen.size);
     const locate=id=>document.querySelector('.wk-grid [data-work^="#works/'+id+'"]');
     const reference=locate('G037'),control=locate('G048'),offset=n=>rect(n.lastElementChild).left-rect(n).left;
     const before=offset(control),image=control.querySelector('.wk-art img');
     if(image)image.dispatchEvent(new Event('error'));
     if(control.querySelector('.wk-art img')||Math.abs(offset(reference)-offset(control))>1||Math.abs(offset(control)-before)>1)throw Error('missing-art shift');
     return seen.size
    },groups);
    if([320,390,768,844,1024,1440].includes(width)){
     const cases=['G037','V018','B027','B039','R060','V080','B124'];
     for(const [i,k] of cases.entries()){
      await p.evaluate(async ({k,g})=>{
       AtlasWorks.read('#works?group='+g);AtlasWorks.render();
       if(!document.querySelector('.wk-grid .wk-card')||document.documentElement.scrollWidth>innerWidth+1)throw Error(g);
       AtlasWorks.read('#works/'+k);AtlasWorks.render();
       const head=document.querySelector('.wk-head');if(!head||head.scrollWidth>head.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1||head.querySelector('details[open]'))throw Error(k+' detail');
       for(const img of head.querySelectorAll('img'))await img.decode()
      },{k,g:groups[i]});
      if((width===390||width===1440)&&script==='hans')await shot(width+'-'+k)
     }
     await p.evaluate(()=>{AtlasWorks.read('#works?group=游戏');AtlasWorks.render();scrollTo(0,0)});
     await wait(grid);await p.evaluate(()=>Promise.all([...document.querySelectorAll('.wk-grid img')].slice(0,8).map(i=>i.decode())));
     await shot(width+'-'+script)
    }
    await sample();console.log(label,script,width,count,'cards OK')
   }
  }
  await l('[data-script=hans]:visible').click();
  await p.evaluate(()=>AtlasWorks.open(''));
  await wait('#wk-q');
  await l('#wk-q').focus();await cdp.send('Input.imeSetComposition',{text:'灰姑娘第二季第1集',selectionStart:9,selectionEnd:9});
  assert.equal(await p.locator('.wk-matches').count(),0);
  await cdp.send('Input.insertText',{text:'灰姑娘第二季第1集'});
  await wait('.wk-matches [data-work^="#works/V018/14"]');
  await l('.wk-matches button').tap();await wait('.wk-episode');
  assert.equal(await p.locator('.wk-scene[open]').count(),0);
  await l('#nav [data-page=guide]').click();const search=l('#sky-search input');
  await search.fill('MLTD');await wait('#suggestions [data-work=G025] img.wk-icon');
  await search.fill('闪耀色彩第二季第1集');await wait('#suggestions [data-work="V073/1"]');
  await search.press('ArrowDown');await search.press('Enter');await wait('.wk-episode');
  assert((await p.url()).endsWith('#works/V073/1'));
  await l('.wk-episode [data-unit="4"]').click();await wait('.chosen .wk-linked');
  await l('.chosen .wk-linked summary').click();await l('.chosen [data-work="V073/1"]').click();await wait('.wk-episode');
  const perf=await p.evaluate(async()=>{
   const t=performance.now(),frames=[],moves=[];
   for(let i=0;i<10;i++){
    const a=performance.now();AtlasWorks.read(i%2?'#works/G037':'#works?group=游戏');AtlasWorks.render();await new Promise(r=>requestAnimationFrame(r));moves.push(performance.now()-a)
   }
   AtlasWorks.read('#works?limit=480');AtlasWorks.render();
   for(let i=0;i<30;i++){const then=performance.now();scrollBy(0,240);await new Promise(r=>requestAnimationFrame(r));frames.push(performance.now()-then)}
   return {elapsed:Math.round(performance.now()-t),switchMs:moves.map(Math.round),scrollMs:frames.map(Math.round)}
  });
  await sample();assert.deepEqual(errors,[]);console.log(label,'performance',JSON.stringify({coldMs:cold,sampledPeakHeap:Math.max(...heap),...perf}));
 }finally{await p.close()}
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let b;
 try{
  b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
  if(output)fs.mkdirSync(output,{recursive:true});
  await run(b,'http://127.0.0.1:'+server.address().port+'/index.html',false);
  if(process.argv[2])await run(b,pathToFileURL(path.resolve(process.argv[2],'package/extracted/iMAS-Atlas-V'+version+'.html')).href,true)
 }finally{if(b)await b.close();server.close()}
})().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1});
