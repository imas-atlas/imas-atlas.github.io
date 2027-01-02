'use strict';
// Write fresh captures only outside the checkout. No network service is needed.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { parseArgs } = require('node:util');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { values } = parseArgs({ options: {
  output: { type: 'string' }, check: { type: 'boolean' }, quick: { type: 'boolean' }
} });
const root = fs.realpathSync(path.resolve(__dirname, '..'));
const baseline = path.join(root, 'docs/visual-baseline');
const home = pathToFileURL(path.join(root, 'index.html')).href;
const fixed = '2027-01-01T03:00:00Z';
const locale = 'zh-CN';
const timezoneId = 'Asia/Tokyo';
const devices = [
  ['desktop', 1440, 900], ['mobile', 390, 844], ['wide', 1920, 1080],
  ['tablet', 768, 1024], ['landscape', 844, 390], ['compact', 320, 720]
];
// Public references exercise representative layouts, independent of favorites and history.
const primary = [
  ['home', '', '#sky-search input'],
  ['map', '#guide/map/main', '.ng-ask'],
  ['relations', '#relations/10002', '.rn-ranking'],
  ['song', '#songs/song/crystloud', '.mu-primary'],
  ['live', '#live/show/cinderella10th_okinawa_day2~0', '.lv-set'],
  ['calendar', '', '#navi-cal .nc-day[aria-current=date]', async page => {
    await page.locator('[data-calendar-jump]').first().click();
  }],
  ['profile', '#idols/sm/view/40042', '#dialog[open] .sn-stage img'],
  ['search', '', '#suggestions:not([hidden]) .suggest-rows button', async page => {
    await page.fill('#sky-search input', 'MOIW');
  }],
  ['works', '#works', '.wk-grid .wk-card'],
  ['episode', '#works/V017/1', '.wk-episode'],
  ['starlit', '#idols/st', '.st-roles'],
  ['links', 'links/index.html', '#cards .ld-card']
];
const secondary = [
  ['offices', '#guide/map/offices', '.pd-map-org'],
  ['schools', '#guide/map/offices/1', '.pd-map-org[data-person=hatsu]'],
  ['intro', '#guide/start/intro', '.ng-line'],
  ['history', '#guide/history', '.chronicle .ch-tabs'],
  ['terms', '#guide/terms', '#ng-term-input'],
  ['staff', '#people/staff', '.pd-card'],
  ['other', '#people/other', '.pd-card'],
  ['org', '#people/org', '.pd-card'],
  ['real', '#people/real', '.pd-card'],
  ['creators', '#songs/creators', '#cr-query'],
  ['gallery', '#idols/gk/view/60003?look=2', '#dialog[open] .sn-stage[data-frame="2"] img'],
  ['author', '', '.atlas-declaration[open]', async page => {
    await page.locator('footer [data-author]').first().click();
  }]
];

async function capture(browser, out, [device, width, height], [key, target, selector, interact]) {
  const viewport = { width, height };
  const mobile = width < 1000;
  const filename = key + '-' + device + '.png';
  const page = await browser.newPage({
    viewport, screen: viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1,
    locale, timezoneId, reducedMotion: 'reduce', colorScheme: 'light'
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  try {
    await page.clock.setFixedTime(new Date(fixed));
    await page.goto(new URL(target, home).href, {waitUntil: 'domcontentloaded'});
    if (interact) await interact(page);
    await page.locator(selector).first().waitFor();
    if (target.startsWith('#')) {
      await page.waitForFunction(() => typeof ready !== 'undefined' && ready);
    }
    if (key === 'calendar') {
      await page.locator('#navi-cal').evaluate(el => el.scrollIntoView({behavior:'instant'}));
    }
    await page.waitForTimeout(350);
    // Element rectangles alone include images clipped by a scroll container.
    // Chromium may never load those lazy images, even after an explicit decode().
    // IntersectionObserver takes ancestor clipping into account. Bound the entire
    // operation outside the page, including font loading and animation frames.
    let deadline;
    const timeout = new Promise((_, reject) => {
      deadline = setTimeout(() => reject(new Error('visible assets did not settle within 20s')), 20000);
    });
    const readyForCapture = page.evaluate(async () => {
      await document.fonts.ready;
      const main = getComputedStyle(document.documentElement).fontFamily;
      if (!main.startsWith('Poppins') || !main.includes('Noto Sans CJK SC')) throw Error('Unexpected font stack '+main);
      const faces = [...document.fonts];
      if (faces.some(f=>f.status==='error')) throw Error('Font load error');
      for (const s of ['#sky-search input','.sn-stats b','.sn-stats span','.sn-nav button','.script-choice button']) {
        const rows=[...document.querySelectorAll(s)].filter(n=>n.getClientRects().length);
        const styles=rows.map(n=>getComputedStyle(n));
        if(styles.some(t=>t.fontFamily!==main))throw Error('Unexpected font on '+s);
        if(s.startsWith('.sn-stats') && new Set(styles.map(t=>t.fontSize+' '+t.fontWeight)).size>1)
          throw Error('Uneven profile fields '+s);
      }
      if(document.querySelector('.s-brands')){
        const tiles=[...document.querySelectorAll('.s-brands .s-tile')];
        if(tiles.length!==6 || new Set(tiles.map(t=>t.dataset.guide)).size!==6 ||
           new Set(tiles.map(t=>Math.round(t.getBoundingClientRect().height))).size!==1 ||
           document.querySelectorAll('.s-cast img').length!==6)throw Error('Unbalanced home layout');
      }
      const candidates = [...document.images].filter(img => {
        const box = img.getBoundingClientRect();
        return box.width && box.height && box.bottom > 0 && box.right > 0 &&
          box.top < innerHeight && box.left < innerWidth && getComputedStyle(img).visibility === 'visible';
      });
      const visible = await new Promise(resolve => {
        if (!candidates.length) return resolve([]);
        const pending = new Set(candidates);
        const images = new Set();
        const observer = new IntersectionObserver(entries => {
          for (const entry of entries) {
            pending.delete(entry.target);
            if (entry.intersectionRect.width > 0 && entry.intersectionRect.height > 0) {
              images.add(entry.target);
            } else {
              images.delete(entry.target);
            }
          }
          if (!pending.size) {
            observer.disconnect();
            resolve([...images]);
          }
        });
        candidates.forEach(image => observer.observe(image));
      });
      await Promise.all(visible.map(img => img.decode().catch(() => {
        throw Error('image did not decode ' + img.getAttribute('src'));
      })));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const el of document.querySelectorAll('html,dialog[open]')) {
        if (el.clientWidth && el.scrollWidth > el.clientWidth + 2) {
          throw Error(el.tagName + ' width ' + el.scrollWidth + ' > ' + el.clientWidth);
        }
      }
    });
    try {
      await Promise.race([readyForCapture, timeout]);
    } finally {
      clearTimeout(deadline);
    }
    const png = await page.screenshot({ path: path.join(out,filename), animations:'disabled', caret:'hide' });
    if (errors.length) throw Error(errors.join(', '));
    return { filename, width, height, target: target || '/', selector, sha256: createHash('sha256').update(png).digest('hex') };
  } finally {
    await page.close();
  }
}

async function main() {
  if (!values.output) throw Error('Specify --output <new directory outside checkout> [--quick] [--check]');
  const dest = path.resolve(values.output);
  if (dest === root || dest.startsWith(root + path.sep)) throw Error('Use a directory outside the checkout');
  fs.mkdirSync(dest, { recursive: true });
  const out = fs.realpathSync(dest);
  if (out === root || out.startsWith(root + path.sep) || fs.readdirSync(out).length) {
    throw Error('Output directory must be empty and outside the checkout');
  }
  if (values.check) {
    const refs = JSON.parse(fs.readFileSync(path.join(baseline,'index.json'), 'utf8'));
    const names = devices.slice(0,2).flatMap(([device]) => primary.map(([key]) => key + '-' + device + '.png'));
    assert.deepEqual(refs.captures.map(row => row.filename).sort(), names.sort(), 'Public reference set differs from primary routes');
  }
  // PNG references use grayscale antialiasing. Host RGB subpixel order is a
  // property of a physical display and must not change our screenshot pixels.
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args:['--disable-dev-shm-usage','--disable-lcd-text'] });
  const manifest = {
    site: require('../UPDATE-STATUS.json').version,
    browser: browser.version(), playwright: require('playwright/package.json').version,
    fixed, locale, timezoneId, scale: 1, mode: values.quick ? 'quick' : 'full', captures: [], failures: []
  };
  try {
    const queue = (values.quick ? devices.slice(0,2) : devices).flatMap(d =>
      (values.quick || d[1] !== 1440 && d[1] !== 390 ? primary : primary.concat(secondary)).map(test => [d,test])
    );
    async function worker() {
      while (queue.length) {
        const [d,test] = queue.shift();
        const id = test[0]+'-'+d[0];
        console.log('START', id);
        try {
          manifest.captures.push(await capture(browser,out,d,test));
          console.log('OK',id);
        } catch (e) {
          console.error('FAIL',id,e.message);
          manifest.failures.push(id);
        }
      }
    }
    await Promise.all([worker(),worker()]);
  } finally {
    await browser.close();
    manifest.captures.sort((a,b) => a.filename.localeCompare(b.filename,'en'));
    fs.writeFileSync(path.join(out,'index.json'), JSON.stringify(manifest,null,2)+'\n');
  }
  if (manifest.failures.length) throw Error('Incomplete captures: ' + manifest.failures.join(', '));
  if (values.check) {
    execFileSync('python3',[path.join(__dirname,'compare_visual.py'), baseline, out], {stdio:'inherit'});
  }
  console.log(manifest.captures.length,'captures in',out);
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
