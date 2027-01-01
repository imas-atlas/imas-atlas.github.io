// Exercise a single local HTML file with all network requests blocked.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.resolve(process.argv[2])).href;
async function exercise(browser,width,height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:width<1300,isMobile:width<1300,
    offline:true, reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(!r.url().startsWith('data:') && !r.url().startsWith('blob:null/') && r.url().split('#')[0]!==url) errors.push(r.url().slice(0,150));
  });
  try {
    await page.goto(url,{timeout:120000,waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:90000});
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
      const state=await page.evaluate(async()=>{
        await document.fonts.ready;
        const d=document.documentElement;
        return [d.scrollWidth<=d.clientWidth+2,d.lang,document.querySelectorAll('script[src],link[rel=stylesheet]').length];
      });
      assert.deepEqual(state,[true,'zh-Hant',0],route);
      assert.deepEqual(errors,[],route+' '+errors.join(' '));
    }
    console.log(width,height,'offline, traditional Chinese, suggestions, offices, gallery, roster, relations, songs, setlist, history and calendar OK');
  } finally { await page.close(); }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
  try { for(const size of [[390,844],[768,1024],[1440,900]])await exercise(browser,...size); }
  finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
