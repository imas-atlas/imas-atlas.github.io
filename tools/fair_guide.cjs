// Run from the repository with CHROMIUM=/path/to/chrome node tools/fair_guide.cjs.
// SITE can point at a served root. WIDTHS overrides the default mobile and desktop widths.
'use strict';
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');
const base = (process.env.SITE || pathToFileURL(resolve(__dirname, '../index.html')).href).split('#')[0];
const widths = (process.env.WIDTHS || '390,1440').split(',').map(Number);
const span = (first,count) => Array.from({length:count},(_,i)=>first+i);
const numeric = ids => [...ids].sort((a,b)=>a-b);

// Keep expected casts independent of the code that builds the search index and filters.
// Starlit Season official game roster, DLC page and DIAMANT, also compare COCC-17914 #1.
const casts = {
  initial: [...span(10001,13),20010,20044,20086,20140,20173,30004,30034,30001,30014,30009,50012,50009,50022,50005,50006,70009],
  extra: [20098,30017,50015],
  rival: [70006,70007,70008]
};
const allCast = Object.values(casts).flat();
const voyager = [10002,10004,10006,20081,20120,20132,30008,30014,30035,40030,40023,40024,50002,50020,50001];
const sc = [50011,50007,50017,50016,50015,50012,50021,50023,50009,50014,50010,50022,50002,
            50005,50006,50008,50013,50020,50003,50001,50018,50019,50004,50024,50025,50026,50027,50028];

async function inspect(browser,width) {
  const mobile = width <= 760;
  const p = await browser.newPage({
    viewport:{width,height:mobile?844:960},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'
  });
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  const click = async selector => {
    const button=p.locator(selector).first();
    if(mobile) await button.tap();
    else await button.click();
  };
  const ids = (selector,key='id') => p.locator(selector).evaluateAll((els,k)=>els.map(el=>+el.dataset[k]),key);
  const open = async (hash,selector) => {
    await p.goto(base+'#'+hash,{waitUntil:'domcontentloaded',timeout:90000});
    await p.locator(selector).first().waitFor({state:'visible',timeout:60000});
    await p.waitForFunction(()=>typeof ready!=='undefined'&&ready);
  };
  const check = async title => {
    const overflow=await p.evaluate(()=>[...document.querySelectorAll('html,.ng-panel,.st-roles,.sf,.ch-detail,.mu-primary')]
      .filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth]));
    assert.deepEqual(overflow,[],title+' at '+width+'px '+JSON.stringify(overflow));
    assert.deepEqual(errors,[],title+' '+errors.join(', '));
  };
  const verifyCast=async key=>{
    await p.waitForSelector('.st-roles [data-starlit="'+key+'"][aria-pressed=true]');
    const found=await ids('.grid .idol .entry');
    assert.deepEqual(numeric(found),numeric(casts[key]),'wrong roster '+key);
    await p.waitForFunction(k=>(new URLSearchParams(location.hash.split('?')[1]).get('cast')||'initial')===k,key);
    assert.equal(await p.locator('#dialog[open]').count(),0);
    await check('Starlit '+key);
    if(process.env.SHOTS){
      require('node:fs').mkdirSync(process.env.SHOTS,{recursive:true});
      await p.screenshot({path:resolve(process.env.SHOTS,width+'-starlit-'+key+'.png')})
    }
  };
  const verifyEdition=async (work,code,expected)=>{
    await open('guide/map/'+work,'#ng-info [data-record]');
    const entry=p.locator('#ng-info [data-record]');
    assert.equal(await entry.count(),1);
    const row=await entry.getAttribute('data-record');
    if(work==='voy'){
      assert.equal(await p.locator('#ng-info .ng-cast-grid').count(),5);
      assert.deepEqual(await p.locator('#ng-info .ng-cast-grid').evaluateAll(groups=>groups.map(g=>g.querySelectorAll('.ng-person').length)),[3,3,3,3,3]);
      assert.deepEqual(numeric(await ids('#ng-info .ng-person')),numeric(expected));
    } else {
      assert.deepEqual(numeric(await ids('#ng-info .ng-person')),numeric(allCast));
      assert.deepEqual(await p.locator('#ng-info .jr-large details').evaluateAll(a=>a.map(e=>e.querySelectorAll('.ng-person').length)),[13,6,6,6,1,3]);
      for(const id of casts.extra)assert.match(await p.locator('#ng-info [data-id="'+id+'"]').textContent(),/DLC/);
      for(const id of casts.rival)assert.match(await p.locator('#ng-info [data-id="'+id+'"]').textContent(),/对手/);
      assert.equal(await p.locator('#ng-info [data-starlit]').count(),3);
    }
    await click('#ng-info [data-record]');
    for(const phase of ['click','reload']){
      if(phase==='reload') await p.reload({waitUntil:'domcontentloaded'});
      await p.waitForSelector('#mu-primary .mu-members');
      const proof=await p.locator('#mu-primary .mu-proof').innerText();
      assert.ok(proof.includes(code)&&/曲序\s+0?1\b/u.test(proof),proof);
      assert.deepEqual(numeric(await ids('#mu-primary .mu-members [data-id]')),numeric(expected),work+' '+phase);
      await p.waitForFunction(id=>new URLSearchParams(location.hash.split('?')[1]).get('v')===id,row);
      await check(work+' '+phase);
    }
    await p.goBack();
    await p.waitForSelector('#ng-info [data-record="'+row+'"]');
  };
  try {
    // Exercise real page navigation before running the full in-browser search matrix.
    await open('idols/st','.st-roles');
    for(const key of Object.keys(casts)){
      if(key!=='initial')await click('.st-roles [data-starlit="'+key+'"]');
      await verifyCast(key);
      await click('.grid .idol .entry[data-id="'+casts[key][0]+'"]');
      await p.waitForSelector('#dialog[open] .sn-crumb');
      if(key==='extra')await p.goBack();
      else await click('#dialog .sn-crumb [data-act=close]');
      await p.waitForSelector('#dialog[open]',{state:'detached'});
      await verifyCast(key);
      await p.reload({waitUntil:'domcontentloaded'});
      await verifyCast(key);
    }
    await p.goBack();
    await verifyCast('extra');
    await p.goBack();
    await verifyCast('initial');
    console.log(width,'Starlit filters, profile return, refresh and browser back passed');

    await open('idols/sc','#unit');
    assert.deepEqual(await ids('.grid .idol .entry'),sc);
    assert.deepEqual(await p.locator('#unit option').evaluateAll(a=>a.slice(1,9).map(o=>+o.value)),span(0,8));
    await open('groups/sc','.group-card');
    assert.deepEqual((await ids('.group-card','unit')).slice(0,8),span(0,8));
    await check('SC unit order');

    for(const [route,brand,expected] of [['sc','sc',span(0,8)],['283','sc',span(0,8)],['315','sm',span(50,16)],['pj7','sc',span(66,7)]]){
      await open('guide/map/'+route,'#ng-info .ng-cast-grid');
      const routes=await p.locator('#ng-info .ng-cast-grid [data-guide]').evaluateAll(a=>a.map(el=>el.dataset.guide));
      assert.deepEqual(routes,expected.map(id=>'map/'+brand+'/u'+id),route);
      await check('map '+route);
    }
    await click('#ng-info [data-guide="map/sc/u67"]');
    await p.waitForSelector('#ng-info [data-unit="67"]');
    assert.equal(await p.locator('#ng-info .ng-person').count(),2);
    // Work rosters and playable cast are independent of the key visual.
    const theater=[...span(10001,13),...span(30001,39)];
    const routes=[
      ['anime/0',span(10001,13),10002],
      ['anime/1',[20084,20083,20146,20120,20009,20140,20161,20037,20044,20147,20103,20087,20005,20173],20084],
      ['anime/2',[40034,40026,40015,40030,40038,40046,40036,40041,40044,40010,40005,40040,40025,40045,40002,40001,40008,40043,40009],40034],
      ['anime/3',theater,30004],['anime/4',sc.slice(0,16),50011],
      ['anime/5',[20104,20075,20005,20154,20180,20076,20187,20020,20061],20104],
      ['game/0',span(60001,14),60001],['game/1',theater,30004],
      ['game/2',sc,50011],['game/3',sc,50011],['game/4',casts.initial,70009]
    ];
    const routeCast=()=>p.locator('.ng-stage .ng-person[data-guide]').evaluateAll(a=>a.map(el=>+el.dataset.guide.split('/').at(-1)));
    for(const [key,expected,previous] of routes){
      await open('guide/start/'+key+'/0','.ng-journey [data-guide="start/'+key+'/0"]');
      assert.deepEqual(numeric(await routeCast()),numeric(expected),key);
      assert.equal(await p.locator('.ng-pager .primary').count(),0);
      if(['game/2','game/3'].includes(key))assert.equal(await p.locator('.ng-stage details').count(),8);
      await check(key);
      await open('guide/start/'+key+'/1','.ng-stage .ng-profile [data-id="'+previous+'"]');
    }
    // No arbitrary lead for a multi-performer track or concert.
    for(const key of ['song/'+encodeURIComponent('GR@TITUDE'),'live/idolmaster_idolworld2023_day1~0']){
      await open('guide/start/'+key+'/0','.ng-stage');
      await p.waitForSelector('.ng-stage .ng-person[data-guide]',{state:'attached'});
      const roster=await routeCast();
      assert.ok(roster.length>1,key);
      assert.equal(await p.locator('.ng-pager .primary').count(),0);
      const next=roster.at(-1);
      const item=p.locator('.ng-stage .ng-person[data-guide$="/'+next+'"]').first();
      await item.evaluate(el=>{const block=el.closest('details');if(block)block.open=true});
      await item.click();
      await p.waitForSelector('.ng-profile [data-id="'+next+'"]');
      await p.reload({waitUntil:'domcontentloaded'});
      await p.waitForSelector('.ng-profile [data-id="'+next+'"]');
      await check(key);
    }
    await verifyEdition('stella','COCC-17914',casts.initial);
    await verifyEdition('voy','COCC-17911',voyager);
    console.log(width,'map, guide, SC ordering and exact recording links passed');

    await open('guide/history/all/any/any/h20260107','.ch-detail');
    const history=await p.evaluate(()=>{
      const missing=[],known=new Set();
      for(const e of NAVI.events){
        if(known.has(e.id)||!e.url.startsWith('https://')||!e.source)missing.push(e.id);
        known.add(e.id);
        if(e.group&&!IMAS.groups.some(g=>g.name===e.group))missing.push(e.id+' group');
        if(e.node&&!NAVI.nodes.some(n=>n.id===e.node))missing.push(e.id+' node');
        if(e.type!=='音乐')continue;
        for(const name of e.songs||[e.song]){
          const doc=Live.network.music.get(Live.network.songKey(name));
          if(!doc?.records.some(r=>r.date===e.date&&(!e.record||r.code===e.record)&&(!e.no||+r.no===e.no)))missing.push([e.id,name]);
        }
      }
      return {missing,events:known.size,terms:NAVI.terms.length,pj:NAVI.terms.filter(t=>IMAS.groups.some(g=>g.series==='PJ: REFRAC7IONS'&&t.group===g.name)).length};
    });
    assert.deepEqual(history.missing,[]);
    assert.ok(history.events>=262&&history.terms>=112);
    assert.equal(history.pj,7);
    assert.equal(await p.locator('.ch-row').count(),history.events);
    await p.locator('#ng-history-input').fill('星耀季节');
    assert.ok(await p.locator('.ch-row').count()>=6);
    await check('history');
    await open('find/'+encodeURIComponent('星耀季节'),'.sf-person');
    assert.equal(await p.locator('.sf [data-starlit]').count(),3);
    await click('.sf-types [data-cat=person]');
    await click('.sf-person [data-finder=more]');
    assert.deepEqual(numeric(await ids('.sf-person .sf-open[data-id]')),numeric(allCast));
    await check('search results');
    // Query the exact same synchronous finder used by full-site search. Do not rely
    // on the first six displayed hits or on ad hoc primary-brand/name matching.
    const result=await p.evaluate(known=>{
      let yes=0,no=0;
      const failures=[];
      const checkName=(text,expected)=>{
        const rows=searchIdolMatches(text).map(p=>p.i);
        if(rows.length!==expected.length||rows.some((id,i)=>id!==expected[i]))failures.push([text,expected,rows]);
      };
      for(const person of IMAS.idols){
        const member=known.includes(person.i);
        const expected=member?[person.i]:[];
        checkName('星耀季节 '+person.cn,expected);
        if(member){
          yes++;
          checkName(person.jp+' スタマス',expected);
          checkName('星耀季節 '+person.cn,expected);
        } else no++;
      }
      return {failures,yes,no};
    },allCast);
    assert.deepEqual(result.failures,[]);
    assert.equal(result.yes,35);
    assert.ok(result.no>=311);
    await check('search matrix');
    console.log(width,history.events+' events, '+history.terms+' terms, '+result.yes+' cast and '+result.no+' non-cast checks passed');
  } catch(e) {
    throw new Error(width+'px '+p.url()+' '+errors.join(', ')+'\n'+e.stack);
  } finally {
    await p.close();
  }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
  try{for(const width of widths)await inspect(browser,width)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
