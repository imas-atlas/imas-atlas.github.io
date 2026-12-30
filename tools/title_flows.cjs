'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const home=process.env.SITE||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function test(browser,width){
 const mobile=width<760;
 const p=await browser.newPage({viewport:{width,height:mobile?width<360?568:844:width===844?390:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',deviceScaleFactor:mobile?1:.7,ignoreHTTPSErrors:!!process.env.TEST_PROXY});
 const errors=[];p.setDefaultTimeout(process.env.SITE?85000:25000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(-96))});
 const click=async s=>{const t=p.locator(s).first();if(mobile)await t.tap();else await t.click()};
 const wait=s=>p.waitForSelector(s);
 const go=async(h,s)=>{await p.goto(home+'#'+h,{waitUntil:'domcontentloaded',timeout:125000});await wait(s)};
 const check=async label=>{
  const wide=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#list,.mt-names[open],.mu-grid,.mu-tile,.sf-grid,.lv-song-head,.mu-search,.mu-copy')].filter(el=>el.scrollWidth>el.clientWidth+2).slice(0,6).map(el=>[el.className,el.clientWidth,el.scrollWidth]));
  assert.deepEqual(wide,[],label+' overflow '+JSON.stringify(wide));assert.deepEqual(errors,[]);
  if(process.env.SHOTS){
   fs.mkdirSync(process.env.SHOTS,{recursive:true});
   await p.screenshot({path:path.join(process.env.SHOTS,width+'-'+label+'.png')})
  }
  console.log(width,label,'OK')
 };
 const keys=sel=>p.locator(sel).evaluateAll(els=>els.map(el=>el.dataset.key));
 // Fixture numbers are mnemonic labels; durable keys work after reordering.
 const fixture={683:'ステップ',304:'firststep',1302:'sweetmemories',2006:'sweetmemories〔cg〕',1720:'メッセージ〔sc〕',466:'メッセージ',1029:'ラストアクトレス',299:'ミツボシ',1859:'初',1721:'loveletter',731:'ラブレター',1149:'star〔cover〕',545:'star',1829:'さんぶんのいち',1972:'13'};
 const query=async(q,n,local=false,others=[])=>{
  await p.fill('#search',q);
  const sel=local?'.mu-grid .mu-tile':'.sf-song [data-l=song]';
  const actual=await keys(sel),expected=[n,...others].map(i=>fixture[i].normalize('NFD'));
  assert.equal(actual[0],expected[0],q+' first match '+JSON.stringify(actual.slice(0,4)));
  for(const k of expected)assert.ok(actual.includes(k),q+' missing '+k);
  assert(!actual.includes('cosmetic')||n===-1,'unrelated partial creator: '+q);
 };
 try{
  await go('find/'+encodeURIComponent('step！'),'.sf-song [data-l=song]');
  await query('step！',683);assert.match(await p.innerText('.sf-song'),/未央/);
  assert.equal(await p.locator('.sf-creator,.cr-teaser').count(),0);
  await check('step');
  await click('.sf-song [data-l=song]');await wait('.mu-primary');
  assert.match(await p.innerText('.mu-primary'),/未央/);await click('.mt-names summary');
  const names=await p.innerText('.mt-names');assert.match(names,/suteppu/i);assert.match(names,/step!/i);
  assert.ok(await p.locator('.mt-names a[href^="https://"]').count()>0);
  assert.ok(await p.locator('.mt-names dl > div').evaluateAll(a=>a.every(r=>r.querySelector('dd').getBoundingClientRect().width>98)));
  await check('names');
  await click('[data-l=up]');await wait('.sf-song');assert.equal(await p.inputValue('#search'),'step！');
  for(const [q,i] of [['STEP!',683],['ＳＴＥＰ！',683],['すてっぷ',683],['ｽﾃｯﾌﾟ!',683],['suteppu',683],['雪步 step',304],['未央 step',683],['甘奈 sweet memories',1302],['佐藤心 sweet memories',2006],['閃彩 メッセージ',1720],['灰姑娘 メッセージ',466],['花组 Message',1720],['最后女演员',1029],['三顆星',299],['Mitsuboshi',299],['Manami 作词 step',683],['岡野裕次郎 編曲 step',683],['no_my 作曲 step',683],['初',1859]])await query(q,i);
  await query('闪彩 sanbunnoichi',1972);await query('百万 sanbunnoichi',1829);
  await query('花组 Message',1720);await query('Message',466,false,[1720]);
  await query('Love Letter',1721,false,[731]);await query('STAR',1149,false,[545]);await query('Star!!',545,false,[1149]);
  await query('Sweet Memories',1302,false,[2006]);await check('different');
  await query('Step! (Game Version)',683);await click('.sf-song [data-l=song]');await wait('.mu-primary');assert.match(await p.innerText('.mu-primary'),/游戏/);
  await go('songs','.mu-grid');await check('shelf');await click('#local-find');
  for(const [q,i] of [['step',683],['雪歩 step',304],['未央 step',683],['彩虹不存在的词',null],['田中琴叶 Last Actress',1029],['三颗星',299],['灰姑娘 love letter',731],['闪彩 Love Letter',1721],['未央 Message',466],['甘奈 Message',1720]]){
   if(i===null){await p.fill('#search',q);assert.equal(await p.locator('.mu-tile').count(),0);continue}
   await query(q,i,true)
  }
  await query('ステップ！',683,true);
  await query('step',683,true);await check('local');
  await click('.mu-grid .mu-tile');await wait('.mu-primary');await p.goBack();await wait('.mu-grid');assert.equal(await p.inputValue('#search'),'step');
  await p.fill('#search','Stephanie Topalian');assert.match(await p.innerText('.mu-grid'),/Cosmetic/);
  await go('live','.lv-grid');await click('#local-find');await p.fill('#search','未央 step');await wait('.mu-hit');
  assert.match(await p.innerText('.mu-hit'),/ステップ/);await check('live');
  await go('find/'+encodeURIComponent('未央 step'),'.sf-song [data-l=song]');
  await p.reload({waitUntil:'domcontentloaded',timeout:110000});await wait('.sf-song');
  assert.equal(await p.inputValue('#search'),'未央 step');assert.match(await p.innerText('.sf-song'),/ステップ/);await check('refresh')
 }catch(e){console.error(width,decodeURI(p.url()).slice(-160),errors.slice(0,5),e.message.slice(0,400));throw e}
 finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage'],proxy:process.env.TEST_PROXY?{server:process.env.HTTPS_PROXY}:undefined});
 try{for(const w of process.argv.length>2?process.argv.slice(2).map(Number):[390,1440])await test(browser,w)}
 finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
