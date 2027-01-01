'use strict';
// Regressions must include temporary history writes, even if the final page
// looks correct. Run on a loopback server by default or SITE=file:///...html.
const assert = require('node:assert/strict');
const http = require('node:http');
const {chromium} = require('playwright');
const {serve} = require('./check_atlas.cjs');
const {waitProfile, checkProfile} = require('./profile_ready.cjs');

const map = '#guide/map/offices';
const profile = '#idols/gk/view/60003?look=2';
const other = '#idols/sm/view/40042';
const historyPane = '#idols/gk/view/60003?tab=history&look=1';
const favorite = '#favs/view/60003';
const canonical = 'https://imas-atlas.github.io/';
const official = 'https://idollist.idolmaster-official.jp/search/detail/60003';
const rounds = 30;
const load = {waitUntil:'domcontentloaded',timeout:120000};

// Install before any site scripts. Inspect actual writes, including two
// replaceState calls in one task, rather than sampling the URL once per frame.
function recordHistory() {
  const trace = window.routeTrace = [];
  const record = method => {
    const entry = history.state?.imas21, sheet = entry?.sheet;
    trace.push({method,href:location.href,hash:entry?.hash,id:sheet?.id,look:sheet?.look,tab:sheet?.pane});
  };
  record('load');
  for (const name of ['pushState','replaceState']) {
    const original = history[name];
    history[name] = function(...args) {
      const result = original.apply(this,args);
      record(name);
      return result;
    };
  }
  for (const type of ['popstate','hashchange']) addEventListener(type,()=>record(type),true);
  // Exercise the real copy control without changing the system clipboard.
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined});
}

// Allow writes to the outgoing route only until the first incoming event.
// A stale write after that point, a list URL or a missing tab/frame must fail.
async function audit(page, site, hashes, pushes=0) {
  const trace = await page.evaluate(()=>window.routeTrace.splice(0));
  const expected = hashes.map(h=>site+h);
  const reason = JSON.stringify({hashes,trace});
  let index = 0;
  for (const e of trace) {
    index = expected.indexOf(e.href,index);
    assert.ok(index>=0,reason);
    if (e.method!=='replaceState') continue;
    const hash = new URL(e.href).hash;
    assert.equal(e.hash,hash,reason);
    if (!hash.includes('/view/')) continue;
    const [path,query] = hash.split('?'), params = new URLSearchParams(query);
    assert.equal(e.id,Number(path.split('/view/')[1]),reason);
    assert.equal(e.look,Number(params.get('look')||0),reason);
    assert.equal(e.tab,params.get('tab')||'facts',reason);
  }
  assert.equal(trace.filter(e=>e.method==='pushState').length,pushes,reason);
  assert.equal(index,expected.length-1,reason);
  assert.equal(page.url(),expected.at(-1),reason);
}

async function openLink(page,site,tap) {
  const link = page.locator('#dialog[open] .atlas-reading a[data-reading=official]');
  assert.equal(await link.getAttribute('href'),official);
  const [tab] = await Promise.all([page.waitForEvent('popup'),tap(link)]);
  try {
    await tab.waitForLoadState();
    assert.equal(tab.url(),official);
    assert.deepEqual(await tab.evaluate(()=>[document.title,!!window.opener,document.referrer]),
      ['isolated',false,'']);
    await checkProfile(page,site+profile);
  } finally { await tab.close(); }
  await checkProfile(page,site+profile);
  assert.ok(await link.isVisible());
}

async function share(page,tap,hash) {
  await tap(page.locator('#dialog[open] [data-sky=share]:visible').first());
  const input = page.locator('#dialog[open] .sn-copylink');
  const value = await input.inputValue();
  assert.equal(value,canonical+hash);
  // The copy field covers nearby controls until focus leaves it.
  await input.blur();
  return new URL(value).hash;
}

async function exercise(browser,site,width) {
  const touch = width<1000, file = site.startsWith('file:');
  const ctx = await browser.newContext({viewport:{width,height:width===768?1024:touch?844:900},
    isMobile:touch,hasTouch:touch,offline:file,reducedMotion:'reduce'});
  const page = await ctx.newPage(), errors = [];
  const tap = item=>touch?item.tap():item.click();
  const click = sel=>tap(page.locator(sel).first());
  const go = hash=>page.evaluate(h=>{location.hash=h},hash);
  const waitList = (hash,selector)=>page.waitForFunction(({hash,selector})=>
    location.hash===hash && history.state?.imas21?.hash===hash &&
    !document.querySelector('#dialog[open]') && !!document.querySelector(selector), {hash,selector});
  const expect = hash=>waitProfile(page,site+hash);
  const cpu = await ctx.newCDPSession(page);
  const throttle = rate=>cpu.send('Emulation.setCPUThrottlingRate',{rate});
  let round = 0;
  ctx.on('weberror',error=>errors.push(error.error().message));
  await ctx.addInitScript(recordHistory);
  await ctx.route(/^https?:/,route=>{
    const url = route.request().url();
    if (url===official && route.request().isNavigationRequest())
      return route.fulfill({contentType:'text/html',body:'<title>isolated</title>'});
    if (!file && new URL(url).origin===new URL(site).origin) return route.continue();
    errors.push('Unexpected network request '+url);
    return route.abort();
  });
  try {
    await page.goto(site+profile,load);
    await expect(profile);
    await audit(page,site,[profile]);
    const mode = await page.evaluate(()=>window.EMBED?'offline':'site');
    assert.ok(file || mode==='site');
    await page.reload(load);
    await expect(profile);
    await audit(page,site,[profile]);

    if (!file) {
      // Pause a real bundle during refresh and change the requested profile
      // before it arrives. Do not let the saved entry win over the new link.
      const gate = Promise.withResolvers();
      const part = /\/data\/discs2\.js\?/;
      await page.route(part,async route=>{await gate.promise;await route.continue()},{times:1});
      try {
        await Promise.all([page.waitForRequest(part),page.reload({waitUntil:'commit'})]);
        assert.equal(await page.evaluate(()=>ready),false);
        // Even a queued action on this loading page must yield to a newer URL.
        const pending = page.locator('.sn-actions [data-page=favs]:visible, footer [data-sky=news]:visible').first();
        await tap(pending);
        assert.ok(await page.evaluate(()=>!ready && typeof waitingAction==='function'));
        await go(other);
      } finally { gate.resolve(); }
      await expect(other);
      await audit(page,site,[profile,other]);
    }

    let previous = file?profile:other;
    for (round=1;round<=rounds;round++) {
      if (round===1) await throttle(4);
      await go(map);
      await waitList(map,'.pd-map-org');
      await audit(page,site,[previous,map]);
      // The original failure was visible before any click.
      await go(profile);
      await expect(profile);
      await audit(page,site,[map,profile]);
      if (round===1) await throttle(1);
      const traditional = round%2===1;
      await click('.sn-top [data-script='+(traditional?'hant':'hans')+']');
      assert.equal(await page.getAttribute('html','lang'),traditional?'zh-Hant':'zh-Hans');
      assert.equal(await page.locator('#dialog .atlas-reading h3').innerText(),traditional?'延伸閱讀':'延伸阅读');
      await checkProfile(page,site+profile);
      await openLink(page,site,tap);
      const copied = await share(page,tap,profile);
      await checkProfile(page,site+profile);
      await audit(page,site,[profile]);
      if (round===1) {
        const fresh = await ctx.newPage();
        try {
          await fresh.goto(site+copied,load);
          await waitProfile(fresh,site+profile);
          await audit(fresh,site,[profile]);
        } finally { await fresh.close(); }
        await click('#dialog .sn-heart[data-like="60003"]:visible');
      }
      await page.goBack();
      await waitList(map,'.pd-map-org');
      await audit(page,site,[profile,map]);
      await page.goForward();
      await expect(profile);
      await audit(page,site,[map,profile]);

      // A delayed scroll save and two same-task navigations must leave the
      // final tab and frame intact. Back must still open the intervening idol.
      await page.evaluate(([first,last])=>{
        document.querySelector('#dialog').dispatchEvent(new Event('scroll'));
        location.hash=first;
        location.hash=last;
      },[other,historyPane]);
      await expect(historyPane);
      await audit(page,site,[profile,other,historyPane]);
      await page.goBack();
      await expect(other);
      await audit(page,site,[historyPane,other]);
      await page.goForward();
      await expect(historyPane);
      await audit(page,site,[other,historyPane]);
      previous = historyPane;

      if (round%5===0) {
        await click('#dialog .sn-top [data-page=favs]');
        await waitList('#favs','.grid [data-id="60003"]');
        await audit(page,site,[historyPane,'#favs'],1);
        await click('.grid [data-id="60003"]');
        await expect(favorite);
        await audit(page,site,['#favs',favorite],1);
        await share(page,tap,'#idols/gk/view/60003');
        await checkProfile(page,site+favorite);
        await audit(page,site,[favorite]);
        await page.goBack();
        await waitList('#favs','.grid [data-id="60003"]');
        await audit(page,site,[favorite,'#favs']);
        previous = '#favs';
      }
      assert.deepEqual(errors,[]);
      console.log(width,mode,'round',round,'OK');
    }
    // Capture the very first frame that shows the calendar, even if the test
    // process is busy. A debounced history save will be too late on refresh.
    const calendar = '#guide/calendar';
    await page.evaluate(hash=>{
      window.firstCalendarView = null;
      {
        const sample = () => {
          const top = document.querySelector('#navi-cal')?.getBoundingClientRect().top;
          if(location.hash===hash && top>=0 && top<innerHeight && scrollY>0 &&
              (top<40 || scrollY+innerHeight>=document.documentElement.scrollHeight-1)){
            const entry=history.state?.imas21;
            window.firstCalendarView={saved:entry?.y,hash:entry?.hash,scroll:scrollY};
          } else requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }
      location.hash=hash;
    },calendar);
    const view=await (await page.waitForFunction(()=>window.firstCalendarView)).jsonValue();
    assert.equal(view.hash,calendar);
    assert.equal(view.saved,view.scroll,'first visible calendar frame must already be saved');
    await page.reload(load);
    await page.waitForFunction(hash=>{
      const top=document.querySelector('#navi-cal')?.getBoundingClientRect().top;
      const entry=history.state?.imas21;
      return location.hash===hash && entry?.hash===hash && scrollY===entry.y &&
        scrollY>0 && top>=0 && top<innerHeight &&
        (top<40 || scrollY+innerHeight>=document.documentElement.scrollHeight-1);
    },calendar);
    assert.deepEqual(errors,[]);
    console.log(width,mode,'immediate calendar refresh OK');
  } catch (error) {
    console.error(width,'round',round,page.url(),errors,await page.evaluate(()=>window.routeTrace).catch(()=>null));
    throw error;
  } finally { await ctx.close(); }
}

(async()=>{
  let server,browser;
  try {
    let site = process.env.SITE;
    if (!site) {
      server = http.createServer(serve);
      await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
      site = 'http://127.0.0.1:'+server.address().port+'/';
    }
    const url = new URL(site);
    assert.ok(['file:','http:','https:'].includes(url.protocol) && !url.hash);
    const widths = process.argv.length>2?process.argv.slice(2).map(Number):[390,768,1440];
    assert.ok(widths.every(w=>Number.isSafeInteger(w)&&w>0)&&new Set(widths).size===widths.length);
    browser = await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
    for (const width of widths) await exercise(browser,url.href,width);
  } finally {
    if (browser) await browser.close();
    if (server) server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
