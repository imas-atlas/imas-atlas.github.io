// Exercise a single local HTML file with all network requests blocked.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { version, checkedThrough } = require('../UPDATE-STATUS.json');
const { waitProfile, checkProfile } = require('./profile_ready.cjs');
const url = pathToFileURL(path.resolve(process.argv[2])).href;

async function checkReading(page) {
  const href = url + '#idols/gk/view/60003?look=2';
  const panel = page.locator('#dialog[open] .atlas-reading');
  const notice = panel.locator('.read-note');
  await notice.waitFor({state:'visible'});
  assert.match(await notice.innerText(), /需要聯網.*新標籤頁/);
  const link = panel.locator('a[data-reading=official]');
  const target = 'https://idollist.idolmaster-official.jp/search/detail/60003';
  assert.equal(await link.getAttribute('href'), target);
  assert.equal(await link.getAttribute('target'), '_blank');
  assert.ok(await link.evaluate(a=>['noopener','noreferrer'].every(x=>a.relList.contains(x))));
  await waitProfile(page, href);
  const before = page.url(), context = page.context();
  // A synthetic document checks the click without an Internet connection.
  await context.route(target, r=>r.fulfill({contentType:'text/html', body:'<title>offline probe</title>'}));
  try {
    const [tab] = await Promise.all([page.waitForEvent('popup'), link.click()]);
    try {
      await tab.waitForLoadState();
      assert.equal(tab.url(), target);
      assert.deepEqual(await tab.evaluate(()=>[document.title,!!window.opener,document.referrer]),
        ['offline probe',false,'']);
    } finally { await tab.close(); }
  } finally { await context.unroute(target); }
  assert.equal(page.url(), before);
  await checkProfile(page, href);
  assert.ok(await panel.isVisible());
  await page.locator('.sn-top [data-script=hans]').first().click();
  assert.equal(await page.getAttribute('html','lang'),'zh-Hans');
  assert.match(await notice.innerText(), /需要联网.*新标签页/);
  assert.equal(await link.getAttribute('href'), target);
  await page.locator('.sn-top [data-script=hant]').first().click();
  assert.match(await notice.innerText(), /需要聯網.*新標籤頁/);
  await checkProfile(page, href);
}

async function checkCollection(page) {
  await page.locator('.sn-header [data-script=hans]').first().click();
  await page.locator('.sn-header .sn-actions [data-page=favs]').first().click();
  const backup = page.locator('[data-nx=backup]').first();
  await backup.click();
  // Exercise both supported formats, merge overlap and reject unknown IDs.
  const restore = async (data, added, ignored) => {
    const report = page.locator('#nx-report'), before = await report.innerText();
    await page.setInputFiles('#nx-file', {name:'backup.json',mimeType:'application/json',
      buffer:Buffer.from(JSON.stringify(data))});
    await page.waitForFunction(old=>document.querySelector('#nx-report')?.innerText!==old,before);
    assert.equal(await report.innerText(),
      '已合并 '+added+' 项。重复项自动跳过，无法识别 '+ignored+' 项。');
  };
  await restore({format:'imas-navi/pins/1',idols:[40042],pins:[['song','crystloud']]},2,0);
  const saved = {format:'imas-atlas/pins/1',idols:[40042,10002],
    pins:[['song','crystloud'],['show','cinderella10th_okinawa_day2~0']],sites:['0162bf9506298b47']};
  await restore({...saved,idols:[...saved.idols,-1]},3,1);
  await restore(saved,0,0);
  await page.locator('dialog[open] [data-act=close]').first().click();
  await page.reload({waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForSelector('.grid .idol',{timeout:90000});
  assert.equal(await page.getAttribute('html','lang'),'zh-Hans');
  assert.equal(await page.locator('.grid .idol').count(),saved.idols.length);
  await backup.click();
  const [file] = await Promise.all([page.waitForEvent('download'),page.locator('[data-nx=export]').click()]);
  assert.equal(file.suggestedFilename(),'iMAS-Atlas-收藏.json');
  assert.deepEqual(JSON.parse(await fs.readFile(await file.path(),'utf8')),saved);
}

async function exercise(browser,width,height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:width<1300,isMobile:width<1300,
    offline:true, reducedMotion:'reduce'});
  const errors = [];
  // file: pages may report navigator.onLine even in offline contexts. Block
  // every network route and fail unexpected attempts, including popup requests.
  await page.context().route(/^https?:/, route=>{
    errors.push(route.request().url().slice(0,150));
    return route.abort();
  });
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(!r.url().startsWith('data:') && !r.url().startsWith('blob:null/') && r.url().split('#')[0]!==url) errors.push(r.url().slice(0,150));
  });
  try {
    await page.goto(url,{timeout:120000,waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:90000});
    assert.deepEqual(await page.evaluate(()=>[NAVI_RELEASE.version,NAVI_RELEASE.checkedThrough]),
      [version,checkedThrough]);
    const media = await page.evaluate(()=>[Object.keys(EMBED).length,Object.values(EMBED).every(url=>url.startsWith('blob:')),document.querySelectorAll('script[type="application/json"]').length]);
    assert.deepEqual(media,[Object.keys(require('../data/art-sources.json')).length,true,0]);
    await page.locator('#sky-search input').fill('MOIW');
    await page.waitForSelector('#suggestions:not([hidden]) .suggest-rows button');
    await page.locator('#sky-search input').press('Escape');
    await page.locator('.sn-header [data-script=hant]').first().click();
    assert.equal(await page.getAttribute('html','lang'),'zh-Hant');
    const links=await page.locator('a[href*="links/"]').evaluateAll(a=>a.map(el=>el.href));
    assert(links.length && links.every(s=>s.startsWith('https://imas-atlas.github.io/links/')),JSON.stringify(links));
    for(const [route,sel] of [
      ['guide/map/offices','.pd-map-org'],['idols/gk/view/60003?look=2','#dialog[open] .sn-stage[data-frame="2"] img'],
      ['idols/st','.st-roles'],['relations/10002','.rn-ranking'],['songs/song/crystloud','.mu-primary'],
      ['live/show/cinderella10th_okinawa_day2~0/23','.lv-set [data-track="23"][open]'],
      ['guide/history','.ch-tabs'],['guide/calendar','#navi-cal .nc-day']
    ]){
      await page.evaluate(r=>location.hash=r,route);
      await page.locator(sel).first().waitFor({timeout:35000});
      if(sel.endsWith('img'))await page.locator(sel).first().evaluate(i=>i.decode());
      if(route.startsWith('idols/gk/view/'))await checkReading(page);
      const state=await page.evaluate(async()=>{
        await document.fonts.ready;
        const d=document.documentElement;
        return [d.scrollWidth<=d.clientWidth+2,d.lang,document.querySelectorAll('script[src],link[rel=stylesheet]').length];
      });
      assert.deepEqual(state,[true,'zh-Hant',0],route);
      assert.deepEqual(errors,[],route+' '+errors.join(' '));
    }
    await checkCollection(page);
    assert.deepEqual(errors,[]);
    console.log(width,height,'offline, traditional Chinese, suggestions, offices, gallery, roster, relations, songs, setlist, history, calendar, network notice, new tab and collection round-trip OK');
  } finally { await page.close(); }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
  try { for(const size of [[390,844],[768,1024],[1440,900]])await exercise(browser,...size); }
  finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
