'use strict';
// Read only the local site. --snapshot emits the observable facts, never human decisions.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { isDeepStrictEqual } = require('node:util');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const sections = {
  idols: ['noSongs'],
  groups: ['noRepresentative'],
  songs: ['undivided', 'choices', 'noCredits'],
  live: ['noFormat', 'nonVocal']
};

function extract() {
  const api = Live.network;
  const unique = items => [...new Set(items.filter(Boolean))];
  const sourcesFor = s => unique([s.site, s.source || (s.f && 'https://imas-db.jp/song/event/' + s.f)]);
  const noSongs = [], noRepresentative = [], choices = [], undivided = [], noCredits = [];
  const noFormat = [], nonVocal = [];
  for (const p of idols) {
    const info = ProfileLinks.scope(p.i);
    if (!info.songs) {
      const events = info.shows.map(s => [s.id, api.roleName(s, p.i)]);
      const upcoming = (p.upcoming || []).map(a => [a.dates, a.url]);
      const notices = unique((p.notes || []).filter(n => n[0] === '音乐企划').map(n => n[3]));
      noSongs.push({ id: p.i, name: p.cn, jp: p.jp, brand: p.b, voiced: !!p.cv,
        ...(events.length && { events }), ...(upcoming.length && { upcoming }), ...(notices.length && { notices }) });
    }
    // Same risk group as tools/profile23.cjs. Not every song with multiple releases is a conflict.
    for (const song of songIndex.get(p.i)) {
      const hit = ProfileLinks.pick(song, p.i);
      const d = hit.d, t = d?.main;
      const credited = r => !r.partial && r.ids.includes(p.i);
      if (!t || credited(t) || (t.ids.includes(-1) && [10009, 10010].includes(p.i)) ||
          !d.records.some(credited) || hit.row) continue;
      choices.push({ id: p.i + '/' + hit.key, name: p.cn, title: song.name, lead: t.row,
        versions: hit.choices.map(r => r.row), stages: hit.live.map(e => [e.s.id, e.r[0]]),
        sources: unique(hit.choices.map(r => r.url)) });
    }
  }
  const assigned = {};
  for (const g of units) {
    if (g.songs.length) {
      assigned[g.uid] = g.songs;
      continue;
    }
    const m = g.musicLinks;
    noRepresentative.push({ id: g.uid, name: g.name, brand: g.brand, members: g.members,
      unvoiced: g.members.filter(i => !people.get(i).cv),
      ...(m && { context: m.note }), ...(m?.versions && { versions: m.versions }), ...(m?.stages && { stages: m.stages }) });
  }
  DISCS.tracks.forEach(([name, version, album, no, brand, type, ids, guests, printed], id) => {
    if (ids.length || guests.length) return;
    const [release, , code, url, second] = DISCS.albums[album];
    undivided.push({ id, title: version || name, album, release, code, no, brand, type, printed,
      sources: unique([url, second]) });
  });
  for (const d of api.docs) {
    if (IMAS_CREDITS[d.key]?.length) continue;
    // One starting point per song, not a claim that the first available version is the original.
    const t = d.records[0] || d.games[0], live = d.live[0];
    const ref = t ? { version: t.row, sources: unique([t.url, t.second]) } :
      live ? { stage: [live.s.id, live.r[0], live.j], sources: sourcesFor(live.s) } :
      { sources: unique(d.refs.map(r => r.url)) };
    noCredits.push({ id: d.key, title: d.name, ...ref });
  }
  for (const s of LIVE_DB.shows) {
    const show = { id: s.id, date: s.d, name: api.fullName(s), ...(s.day && { day: s.day }), sources: sourcesFor(s) };
    if (!s.format) noFormat.push({ ...show, ...(s.pre?.length && { pre: s.pre }) });
    if (!s.roles && !s.parts && !s.visual) continue;
    const numbers = unique([...Object.keys(s.parts || {}), ...Object.values(s.visual || {})]);
    const cues = numbers.map(n => {
      const found = s.tracks.filter(r => r[0] === n);
      if (found.length !== 1) throw Error('非演唱曲序无法唯一定位 ' + s.id + '/' + n);
      const [number, title, singers] = found[0];
      const roles = s.parts?.[number] || {};
      const visual = Object.keys(s.visual || {}).filter(i => s.visual[i] === number).map(Number);
      if ([...Object.values(roles).flat(), ...visual].some(i => singers.includes(i)))
        throw Error('同曲演唱身份冲突 ' + s.id + '/' + n);
      return { number, title, singers, ...(visual.length && { visual }), ...(Object.keys(roles).length && { roles }) };
    });
    nonVocal.push({ ...show, ...(s.roles && { roles: s.roles }), cues });
  }
  return { noSongs, noRepresentative, undivided, choices, noCredits, noFormat, nonVocal, assigned };
}

async function snapshot() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined,
    args: ['--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, route => route.abort());
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href + '#songs',
      { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForSelector('.mu-grid', { timeout: 120000 });
    const data = await page.evaluate(extract);
    if (errors.length) throw Error(errors.join('\n'));
    return data;
  } finally { await browser.close(); }
}

function check(condition, message) {
  if (!condition) throw Error(message);
}
function checkSources(list, key) {
  check(Array.isArray(list) && list.length && new Set(list).size === list.length, key + ' 缺少来源或重复来源');
  for (const url of list) {
    const u = new URL(url);
    check(u.protocol === 'https:' && !u.username && !u.password && !['localhost', '127.0.0.1'].includes(u.hostname),
      key + ' 请使用公开 HTTPS 来源');
  }
}
function readOld(base, file) {
  const git = (...args) => require('node:child_process').execFileSync('git', args, { cwd: root, encoding: 'utf8' });
  const revision = git('rev-parse', '--verify', '--end-of-options', base + '^{commit}').trim();
  const name = 'reviews/' + file + '.json';
  check(git('ls-tree', '--name-only', revision, '--', name).trim() === name, name + ' 在基准提交中不存在，请选用含维护规范的提交');
  return JSON.parse(git('show', revision + ':' + name));
}
function checkQueue(file, data, actual, old, query) {
  const queues = sections[file], counts = [];
  const seen = new Map(), closed = new Map();
  const matches = row => JSON.stringify(row).normalize().toLowerCase().includes(query);
  const report = (queue, row) => {
    if (query && matches(row)) console.log(file + '/' + queue, JSON.stringify(row));
  };
  const iso = value => /^\d{4}-\d\d-\d\d$/.test(value) &&
    new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
  check(iso(data.asOf), file + ' 缺少核查截止日');
  for (const queue of queues) {
    const expected = new Map(actual[queue].map(r => [r.id, r]));
    check(expected.size === actual[queue].length, queue + ' 站内键重复');
    check(Array.isArray(data[queue]), file + ' 缺少队列 ' + queue);
    for (const row of data[queue]) {
      const { review, evidence, memo, mv, checked, ...fact } = row;
      const key = queue + '/' + row.id;
      check(!seen.has(key), key + ' 重复');
      seen.set(key, row);
      const observed = expected.get(row.id);
      check(observed, key + ' 不再命中站内条件，请复核变动并登记去向');
      const changed = [...new Set([...Object.keys(fact), ...Object.keys(observed)])]
        .filter(k => !isDeepStrictEqual(fact[k], observed[k]));
      check(!changed.length, key + ' 与站内资料不符 ' + changed.join(', ') + '。用 --snapshot 查看');
      expected.delete(row.id);
      check(Object.hasOwn(data.policies[queue], review) && data.policies[queue][review]?.trim(), key + ' 核验分类或下一步缺失');
      checkSources(fact.sources ?? evidence, key);
      if (fact.sources && evidence) checkSources(evidence, key);
      if (checked !== undefined) check(iso(checked), key + ' 日期不正确');
      if (memo !== undefined) check(memo.trim(), key + ' 说明为空');
      if (mv !== undefined) check(queue === 'noRepresentative' && mv.trim(), key + ' MV 标注不正确');
      report(queue, row);
    }
    check(!expected.size, queue + ' 漏记 ' + [...expected.keys()].slice(0, 10).join(', '));
    counts.push(queue + '=' + data[queue].length);
  }
  for (const row of data.resolved) {
    const key = row.queue + '/' + row.id;
    check(queues.includes(row.queue) && row.id !== undefined && !seen.has(key) && !closed.has(key), key + ' 结案键不存在或重复');
    closed.set(key, row);
    check(/^\d+\.\d+\.\d+$/.test(row.version) && iso(row.checked) && row.memo.trim(), key + ' 结案记录不完整');
    checkSources(row.evidence, key);
    if (row.queue === 'noRepresentative') {
      check(row.song && actual.assigned[row.id]?.includes(row.song), key + ' 结案代表曲未保留');
    }
    report('resolved', row);
  }
  if (old) {
    check(old.asOf === data.asOf, file + ' 请保留初始核查日期，在复核条目中另填 checked');
    const previous = new Map();
    for (const q of queues) for (const row of old[q]) {
      const key = q + '/' + row.id;
      previous.set(key, row);
      check(seen.has(key) || closed.has(key), key + ' 相对基准消失，须追查原始资料并登记结案');
    }
    for (const [key, row] of seen) {
      const before = previous.get(key);
      if (isDeepStrictEqual(before, row)) continue;
      check(row.checked, key + ' 新增或复审后请填写 checked');
      if (before) {
        const lost = (before.evidence || []).filter(url => !row.evidence?.includes(url));
        check(!lost.length || (row.memo && row.memo !== before.memo), key + ' 请保留核查来源，或解释更换原因');
      }
    }
    for (const row of old.resolved) {
      const key = row.queue + '/' + row.id;
      const now = closed.get(key);
      check(now, key + ' 历史结案记录丢失');
      check(now.version === row.version && now.checked === row.checked, key + ' 初次结案版本或日期丢失');
    }
  }
  if (!query) console.log(file, counts.join(' '), 'resolved=' + closed.size);
}

async function main(args) {
  let query = '', base = '', dump = false;
  while (args.length) {
    const flag = args.shift();
    if (flag === '--snapshot') dump = true;
    else if (flag === '--find' && args[0]?.trim()) query = args.shift().normalize().toLowerCase();
    else if (flag === '--base' && args[0]?.trim()) base = args.shift();
    else throw Error('用法 node tools/review_queue.cjs [--snapshot | [--find 关键词] [--base 基准提交]]');
  }
  check(!dump || (!base && !query), '--snapshot 仅输出站内事实，不能与校验参数合用');
  const actual = await snapshot();
  if (dump) return console.log(JSON.stringify(actual, null, 2));
  for (const file of Object.keys(sections)) {
    const data = JSON.parse(fs.readFileSync(path.join(root, 'reviews', file + '.json'), 'utf8'));
    checkQueue(file, data, actual, base && readOld(base, file), query);
  }
}
main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
