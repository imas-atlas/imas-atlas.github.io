'use strict';
// Exercise the rendered controls independently of check_titles.cjs's exhaustive index checks.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const community=require('./zh_titles/community.json');
const site=process.env.SITE||pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const shots=process.env.SHOTS;
const widths=process.argv.slice(2).map(Number);
if(shots)fs.mkdirSync(shots,{recursive:true});

// Fixed work keys guard against a mistaken reassignment in the source table.
// Case-sensitive exact hits rank first in search. Identical spellings can tie.
const projects=[
 ['购买Wii','gomyway'],['爱无命','love∞destiny'],['BNT','brandnewtheater'],
 ['歌パレ','cafeparade'],['打破锁链','breakchain'],['FMW','fightingmyway'],
 ['GNGK','guiltynightguiltykiss'],['超越自身命运','beyondmydestiny']
];
const collisions=[
 ['SSS','sweetsweetsoul','shootingstars'],['SSs','shootingstars','sweetsweetsoul'],
 ['TKMK','tokimekirunners','tokimekiエスカレート'],['GMW','gomyway','girlmeetswonder'],
 ['ＧｍＷ','girlmeetswonder','gomyway']
];
const traditional=[['愛無命','love∞destiny'],['愛無限','love∞destiny'],['打破鎖鏈','breakchain'],
 ['絕對９','absolutenine'],['絶対９','absolutenine'],
 ['想像的翅膀','想像のつばさ'],['想像之翼','想像のつばさ']];
const qualified=[['灰姑娘 TKMK','tokimekiエスカレート'],['本家 GmW','gomyway']];
function checkKeys(where,actual,[query,...expected]){
 const keys=actual.slice(0,expected.length);
 const message=where+' '+query+' → '+JSON.stringify(actual);
 assert.deepEqual([...keys].sort(),[...expected].sort(),message);
 if(query!=='TKMK')assert.equal(actual[0],expected[0],message);
 for(const k of expected)assert.equal(actual.filter(v=>v===k).length,1,message);
 if(expected.includes('love∞destiny'))assert(!actual.includes('love∞destinyshoutoutarrange'),message);
 if(query==='灰姑娘 TKMK')assert(!actual.includes('tokimekirunners'),message);
 if(query==='本家 GmW')assert(!actual.includes('girlmeetswonder'),message);
}
// Suggestions open the song with its selected stage. Its title and proof can
// already be visible while an older address is still in the browser history.
function songReady({site,key,title}){
 const state=history.state?.imas21,live=state?.live;
 if(live?.route!=='song'||live.selected!==key)return false;
 const stage=Live.network.music.get(key).live[live.stagePick];
 if(!stage)return false;
 const hash='#songs/song/'+encodeURIComponent(key)+'?'+new URLSearchParams({stage:Live.network.rowToken(stage)});
 return state.hash===hash&&location.href===new URL(hash,site).href&&
  document.querySelector('.lv-song-head h1')?.innerText===title&&!!document.querySelector('.mt-names[open]');
}
async function test(browser,width){
 const touch=width<1000;
 const ctx=await browser.newContext({viewport:{width,height:width===320?568:touch?844:910},
  isMobile:touch,hasTouch:touch,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(20000);
 page.on('pageerror',e=>errors.push(e.message));
 const hit=el=>touch?el.tap():el.click();
 const home=page.locator('#sky-search input'),input=page.locator('#search');
 const suggestions=page.locator('#suggestions [data-l=song]');
 const keys=items=>items.evaluateAll(els=>els.map(el=>el.dataset.key));
 const suggest=async row=>{
  await home.fill(row[0]);
  await page.waitForFunction(q=>document.querySelector('#suggestions:not([hidden]) .suggest-all')?.dataset.query===q,row[0]);
  checkKeys('suggest',await keys(suggestions),row);
 };
 const query=async (where,row)=>{
  await input.fill(row[0]);
  const items=page.locator(where==='global'?'.sf-song [data-l=song]':'.mu-grid .mu-tile');
  checkKeys(where,await keys(items),row);
  return items;
 };
 let target='';
 // Intercept the source link even in the site run. A popup verifies the URL
 // and tab isolation without requesting the publisher's actual page.
 const origin=new URL(site).origin;
 await ctx.route(/^https?:/,r=>{
  const url=r.request().url();
  if(target&&url===target)return r.fulfill({contentType:'text/html',body:'<title>Source</title>'});
  if(new URL(url).origin===origin)return r.continue();
  errors.push('Unexpected network request '+url);return r.abort()
 });
 try{
  await page.goto(site,{waitUntil:'domcontentloaded',timeout:120000});
  const offline=await page.evaluate(()=>!!window.EMBED);
  if(offline)await ctx.setOffline(true);
  const mode=offline?'offline':'site';
  const finish=async step=>{
   const wide=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
    '#suggestions,.mt-names[open],.mt-names dd,.sf-grid,.lv-song-head,.mu-grid,.mu-tile'
   )].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth]));
   assert.deepEqual(wide,[],step+' overflow '+JSON.stringify(wide));
   assert.deepEqual(errors,[]);
   if(shots)await page.screenshot({path:path.join(shots,width+'-'+step+'.png')});
   console.log(width,mode,step,'OK')
  };
  await home.focus();
  await page.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:90000});
  for(const row of [...collisions,...traditional]){
   await suggest(row);
   if(row[0]==='絶対９')assert.equal(await suggestions.first().locator('small mark').innerText(),'绝对⑨');
   if(row[0]==='想像的翅膀')assert.equal(await suggestions.first().locator('small mark').innerText(),row[0]);
  }
  const translation=width===320||width===768;
  const sample=translation?projects[4]:projects[1];
  const [alias,key]=sample;
  const source=community.find(x=>x.alias===alias&&x.key===key);
  assert.equal(source.kind,translation?'zhAlt':'fan');
  await suggest(sample);
  const button=suggestions.first();
  assert.equal(await button.locator('b').innerText(),source.title);
  assert.equal(await button.locator('small mark').innerText(),alias);
  await finish('suggest');

  await hit(button);
  const names=page.locator('.mt-names');
  await page.waitForURL(url=>decodeURIComponent(url.hash.split('?')[0])==='#songs/song/'+key);
  assert.equal(await page.innerText('.lv-song-head h1'),source.title);
  assert.equal(decodeURIComponent(new URL(page.url()).hash.split('?')[0]),'#songs/song/'+key);
  await hit(names.locator('summary'));
  const row=names.locator('dl > div').filter({hasText:alias});
  assert.equal(await row.locator('dt').innerText(),translation?'社区译名':'社区通称');
  const song={site,key,title:source.title};
  await page.waitForFunction(songReady,song);
  const proof=row.locator('a.mt-proof'),before=page.url();
  assert.equal(await proof.getAttribute('href'),source.url);
  assert.equal(await proof.getAttribute('target'),'_blank');
  assert.ok(await proof.evaluate(a=>a.protocol==='https:'&&a.relList.contains('noopener')&&a.relList.contains('noreferrer')));
  target=new URL(source.url).href;
  await proof.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}));
  const [tab]=await Promise.all([ctx.waitForEvent('page',{timeout:20000}),hit(proof)]);
  await tab.waitForLoadState();
  assert.equal(tab.url(),target);
  assert.deepEqual(await tab.evaluate(()=>[document.title,!!window.opener,document.referrer]),['Source',false,'']);
  await tab.close();target='';
  assert.equal(page.url(),before);
  assert.ok(await page.evaluate(songReady,song));
  assert.ok(await proof.isVisible());
  await finish('source');
  await page.goBack();await home.waitFor();

  await suggest(traditional[0]);
  await hit(page.locator('#suggestions .suggest-all'));
  await page.waitForSelector('.sf-song');
  assert.equal(await input.inputValue(),'愛無命');
  checkKeys('global',await keys(page.locator('.sf-song [data-l=song]')),traditional[0]);
  for(const sample of [...projects,...traditional.slice(1),...collisions,...qualified])await query('global',sample);
  const matches=await query('global',collisions[1]);
  assert.match(await matches.first().innerText(),/社区通称「SSs」/);
  await finish('global');
  await hit(matches.first());await names.waitFor();
  assert.equal(await page.innerText('.lv-song-head h1'),'Shooting Stars');
  await hit(page.locator('[data-l=up]').first());
  await page.waitForSelector('.sf-song');
  assert.equal(await input.inputValue(),'SSs');

  await page.goto(site+'#songs',{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForSelector('.mu-grid');
  await hit(page.locator('.sn-header [data-script=hant]').first());
  assert.equal(await page.getAttribute('html','lang'),'zh-Hant');
  await hit(page.locator('#local-find'));
  for(const sample of [...projects,...collisions,...traditional,...qualified])await query('songs',sample);
  const tiles=await query('songs',traditional[2]);
  assert.match(await tiles.first().innerText(),/社區譯名「打破鎖鏈」/);
  await hit(tiles.first());await names.waitFor();
  assert.equal(await page.innerText('.lv-song-head h1'),'Break Chain');
  await page.goBack();await page.waitForSelector('.mu-grid');
  assert.equal(await input.inputValue(),'打破鎖鏈');
  await finish('songs')
 }catch(e){
  console.error(width,page.url().split('#').pop(),errors.slice(0,3));throw e
 }finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 try{for(const width of widths.length?widths:[320,390,768,1440])await test(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
