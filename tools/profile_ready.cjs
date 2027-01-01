'use strict';
const assert = require('node:assert/strict');

// The modal may be visible before its URL has been committed. Check the
// requested address, history entry and rendered frame in the same browser task.
function profileReady(href) {
  const {hash} = new URL(href);
  const [route, params] = hash.split('?');
  const id = Number(route.split('/view/')[1]), q = new URLSearchParams(params);
  const frame = Number(q.get('look') || 0), pane = q.get('tab') || 'facts';
  const entry = history.state?.imas21, sheet = entry?.sheet;
  const stage = document.querySelector('#dialog[open] .sn-stage'), img = stage?.querySelector('img');
  const tab = document.querySelector('#dialog[open] .profile-tabs [aria-pressed=true]');
  const art = window.NAVI_ART?.[id]?.[frame];
  return location.href === href && entry?.hash === hash && sheet?.id === id &&
    sheet.pane === pane && sheet.look === frame && !sheet.art &&
    stage?.dataset.art === String(id) && stage.dataset.frame === String(frame) &&
    cur === id && activePane === pane && tab?.dataset.pane === pane &&
    !!art && !!img?.complete && img.naturalWidth > 0 &&
    img.currentSrc === new URL(src(art.key), document.baseURI).href;
}

async function waitProfile(page, href) {
  await page.waitForFunction(profileReady, href);
  assert.equal(page.url(), href);
}

// After an external click do not wait for a damaged profile to recover.
async function checkProfile(page, href) {
  assert.equal(page.url(), href);
  assert.ok(await page.evaluate(profileReady, href), '人物、立绘或历史记录已发生变化 ' + href);
}
module.exports = {waitProfile, checkProfile};
