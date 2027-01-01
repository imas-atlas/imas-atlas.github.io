'use strict';
// Verify the site mounted at /, on a loopback server or a published Pages build.
// The regular acceptance suite separately tests the offline file:// distribution.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const {waitProfile, checkProfile} = require('./profile_ready.cjs');
const root = path.resolve(__dirname, '..');
const release = require('../UPDATE-STATUS.json');
const home = 'https://imas-atlas.github.io/';
const brand = 'iM@S Atlas';
const label = brand + ' · 偶像大师入坑指南与全企划图鉴';

function serve(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  // Only expose the static site. Never serve the source tree or Git metadata.
  if (!/^(?:index\.html|UPDATE-STATUS\.json|release\.js|(?:js|data)\/[\w-]+\.js|css\/[\w-]+\.css|assets\/[\w-]+\/[\w.-]+\.(?:webp|png|jpg|jpeg|svg|woff2))$/.test(file))
    return res.writeHead(404).end();
  const type = {js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',
    svg:'image/svg+xml',png:'image/png',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',woff2:'font/woff2'};
  res.setHeader('Content-Type',type[path.extname(file).slice(1)]);
  fs.createReadStream(path.join(root, file)).on('error',()=>res.writeHead(404).end()).pipe(res);
}

async function check(browser, site, width) {
  const mobile = width <= 844;
  const ctx = await browser.newContext({viewport:{width,height:width===844?390:mobile?844:960},
    isMobile:mobile, hasTouch:mobile, reducedMotion:'reduce'});
  const page = await ctx.newPage();
  const failures = [];
  page.on('pageerror', err => failures.push(err.message));
  page.on('response', res => { if (res.status()>=400) failures.push(res.status()+' '+res.url().slice(0,140)); });
  page.on('requestfailed', req => {
    if (!req.failure()?.errorText.includes('ABORTED')) failures.push(req.url().slice(0,140));
  });
  page.setDefaultTimeout(50000);
  const go = async (route, selector) => {
    await page.goto(site+route,{waitUntil:'domcontentloaded',timeout:100000});
    await page.locator(selector).first().waitFor({state:'visible'});
    assert.equal(await page.title(),label);
    assert.deepEqual(failures,[]);
  };
  const tap = async selector => {
    const item = page.locator(selector).first();
    await (mobile ? item.tap() : item.click());
  };
  const capture = async name => {
    const spill = await page.evaluate(()=>['html','.sn-header','dialog[open]'].filter(s=>{
      const el = document.querySelector(s);return el && el.scrollWidth>el.clientWidth+2;
    }));
    assert.deepEqual(spill,[],width+' '+name);
    if (!process.env.SHOTS) return;
    fs.mkdirSync(process.env.SHOTS,{recursive:true});
    await page.screenshot({path:path.join(process.env.SHOTS,width+'-'+name+'.png')});
  };
  try {
    await go('', '.sunrise');
    assert.equal(await page.locator('#logo').textContent().then(t=>t.trim()),brand);
    assert.equal(await page.locator('.s-brands button').count(),6);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),home);
    for (const [field,value] of Object.entries({'og:url':home,'og:site_name':brand,'og:title':label,
      'application-name':brand,'apple-mobile-web-app-title':brand,'twitter:title':label})) {
      assert.equal(await page.locator('meta[name="'+field+'"],meta[property="'+field+'"]').getAttribute('content'),value);
    }
    const state = await page.evaluate(async () => {
      const icons = [...document.querySelectorAll('link[rel*=icon]')];
      await Promise.all(icons.map(async link=>{
        const img = new Image(); img.src=link.href;await img.decode();
        if(img.naturalWidth+'x'+img.naturalHeight!==link.sizes.value) throw Error('icon size '+link.href);
      }));
      const snapshot = await fetch('UPDATE-STATUS.json',{cache:'no-store'}).then(r=>r.json());
      const assets=[...document.querySelectorAll('script[src],link[rel=stylesheet],link[rel*=icon]')];
      return {snapshot, version:NAVI_RELEASE.version, counts:NAVI_RELEASE.counts, icons:icons.length,
        mismatch:assets.map(a=>new URL(a.src||a.href)).filter(u=>u.origin!==location.origin||
          u.searchParams.get('v')!==NAVI_RELEASE.version).map(u=>u.pathname)};
    });
    assert.deepEqual(state.snapshot,release);
    assert.equal(state.version,release.version);
    assert.deepEqual(state.counts,release.snapshot.counts);
    assert.ok(state.icons>=3);
    assert.deepEqual(state.mismatch,[]);
    await capture('home');
    await tap('[data-calendar-jump]');
    await page.waitForSelector('#navi-cal .nc-day[aria-current=date]');
    await capture('calendar');
    await tap('footer [data-sky=news]');
    assert.match(await page.locator('dialog[open] h3').first().innerText(),new RegExp('^V'+release.version.replaceAll('.','\\.')+' · iM@S Atlas'));
    assert.equal(await page.locator('dialog[open] a[href*="CHANGELOG"]').getAttribute('href'),
      'https://github.com/imas-atlas/imas-atlas.github.io/blob/main/CHANGELOG.md');
    await tap('dialog[open] [data-act=close]');
    await go('#guide/history','.chronicle .ch-tabs');
    await capture('history');
    await go('#find/'+encodeURIComponent('未央 step'),'.sf-song [data-l=song]');
    await tap('.sf-song [data-l=song]');
    await page.waitForSelector('.mu-primary');
    assert.match(await page.locator('.mu-song h1').innerText(),/ステップ/);
    await capture('song');
    await go('#live/show/cinderella10th_okinawa_day2~0/23','.lv-set [data-track="23"][open]');
    const profileHash = '#idols/gk/view/60003?look=2';
    const profileURL = new URL(profileHash,site).href;
    await go(profileHash,'#dialog[open] .sn-stage');
    await waitProfile(page,profileURL);
    await page.locator('.sn-stage img').first().evaluate(img=>img.decode());
    await capture('profile');
    // Exercise the actual share control without writing into a user's clipboard.
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined}));
    await tap('dialog[open] [data-sky=share]:visible');
    const copied = new URL(await page.locator('.sn-copylink').inputValue());
    assert.equal(copied.origin+'/',home);
    assert.equal(copied.pathname,'/');
    assert.match(copied.hash,/^#idols\/gk\/view\/60003\?/);
    assert.equal(new URLSearchParams(copied.hash.split('?')[1]).get('look'),'2');
    await checkProfile(page,profileURL);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForSelector('#dialog[open] .sn-stage[data-frame="2"]');
    await waitProfile(page,profileURL);
    assert.deepEqual(failures,[]);
    console.log(width,brand,release.version,'root, metadata, release, icons, calendar, history, song, Live, profile share OK');
  } finally { await ctx.close(); }
}

module.exports = {serve};
if(require.main===module)(async()=>{
  let server,browser;
  try {
    let site = process.env.SITE;
    if (!site) {
      server=http.createServer(serve);
      await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
      site='http://127.0.0.1:'+server.address().port+'/';
    }
    assert.equal(new URL(site).pathname,'/');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
    if(server){
      const p=await browser.newPage({viewport:{width:768,height:1024},hasTouch:true});
      let interrupted=false;
      await p.route('**/data/discs2.js*',route=>{
        if(interrupted)return route.continue();
        interrupted=true;
        return route.abort('failed');
      });
      await p.goto(site+'#songs/song/crystloud');
      await p.locator('[data-retry]').tap({timeout:40000});
      await p.locator('.mu-primary').waitFor();
      const after=await p.evaluate(()=>[DISCS.tracks.length,Live.network.docs.length]);
      await p.reload();
      await p.locator('.mu-primary').waitFor();
      assert.deepEqual(after,await p.evaluate(()=>[DISCS.tracks.length,Live.network.docs.length]));
      assert.equal(after[1],release.snapshot.counts.songKeys);
      await p.close();
      console.log('768 interrupted disc bundle and clean reload match',after);
    }
    for (const w of [390,1440,320,844,768]) await check(browser,site,w);
  } finally {
    if (browser) await browser.close();
    if (server) server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
