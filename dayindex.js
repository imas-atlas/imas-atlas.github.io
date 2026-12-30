'use strict';
// Keep the displayed profile text separate from the reviewed Gregorian date.
const birthOverrides=new Map(window.NAVI_CALENDAR.birthdays.map(row=>[row.id,row.md]));
function naviBirthMD(p){
  const d=birthOverrides.get(p.i??p.id);
  if(d)return d;
  const m=/^(\d{1,2})月(\d{1,2})日$/.exec(p.bd||'');
  return m?m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0'):null
}
function createDayIndex(){
  const people = new Map(window.IMAS.idols.map(p=>[p.i,p]));
  const calendar = new Map(), groups = new Map(), casts = new Map(), tracks = [], solos = new Map();
  const brands = new Set(['as','cg','ml','sm','sc','gk']);
  const brand = b => brands.has(b)?b:'other';
  const role = i => i===-1?'as':people.has(i)?brand(people.get(i).b):null;
  const roleAtShow = (s,i) => {
    if(i===40004&&(s.id==='live20170128~0'||s.id.startsWith('idolmaster_876pro_fes_')))return 'other';
    if(i===-36&&['9th_tokyo1005~0','live20170129~0'].includes(s.id))return 'other';
    return role(i);
  };
  const key = text => text.normalize('NFKC').toLowerCase().replace(/[\s!！?？・,，、。─〜～~]/gu,'');
  const valid = d => /^\d{4}-\d\d-\d\d$/.test(d)&& +d.slice(5,7)>0 && +d.slice(5,7)<13 && +d.slice(8)>0 && +d.slice(8)<=new Date(Date.UTC(+d.slice(0,4), +d.slice(5,7), 0)).getUTCDate();
  const bucket = md => {
    if(!calendar.has(md)) calendar.set(md,{births:[],live:[],events:[],music:[]});
    return calendar.get(md);
  };
  const cutoff = (iso,today) => today&&today<iso?today:iso;
  const index = (m,k,v) => {if(!m.has(k))m.set(k,[]);m.get(k).push(v)};
  const filterBy = (xs,filter) => filter==='all'||xs.some(b=>b!=='all' && brand(b)===filter);
  for (const p of [...people.values(),...window.NAVI_PEOPLE.staff,...window.NAVI_PEOPLE.other]){
    const md=naviBirthMD(p);
    if(md&&valid('2000-'+md))bucket(md).births.push(p);
  }
  const name = s => {
    if(s.id.startsWith('ijigenfes_utagassen_day'))return '异次元歌合战 · 偶像大师 × Love Live!';
    const n=s.n.replace(/^THE IDOLM@STER\s+/i,'').replace(/\s*(?:\[DAY\s*\d+\]|DAY\s*\d+|\d+日目)\s*$/i,'').trim();
    return n||s.n;
  };
  // Use the dated performance, never the festival span or the song's home brand.
  for(const s of window.LIVE_DB.shows){
    if(!valid(s.d))continue;
    const g=s.d+'|'+(s.g||s.id);
    if(!groups.has(g)){
      const group={date:s.d,title:name(s),shows:[]};
      groups.set(g,group);
      bucket(s.d.slice(5)).live.push(group);
    }
    groups.get(g).shows.push(s);
    // In 876 FES, Ryo performs with Dearly Stars. Other SideM guests keep their project.
    const lineup=new Set(s.cast.map(i=>roleAtShow(s,i)).filter(Boolean));
    if(brands.has(s.b))lineup.add(s.b);
    if(s.b==='ot')lineup.add('other');
    casts.set(s.id,lineup);
  }
  for(const group of groups.values())
    group.shows.sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}));
  for(const e of window.NAVI.events){
    if(valid(e.date))bucket(e.date.slice(5)).events.push(e);
  }
  function forDay(iso,filter='all',today){
    const day=calendar.get(iso.slice(5));
    if(!day)return {births:[],live:[],events:[]};
    const end=cutoff(iso,today);
    const births=day.births.filter(p=>filter==='all'||(p.i?brand(p.b)===filter:filterBy(p.brands,filter)));
    const events=day.events.filter(e=>e.date<=end&&filterBy(e.brands,filter));
    const live=[];
    for(const group of day.live){
      if(group.date>end)continue;
      const shows=group.shows.filter(s=>filter==='all'||casts.get(s.id).has(filter));
      if(!shows.length)continue;
      // A project's announcement at another project's show remains a history event
      // under the announced project. The announcement alone never implies a performance.
      const i=events.findIndex(e=>e.date===group.date&&shows.some(s=>s.id===e.show||e.showLinks?.includes(s.id)));
      const event=i===-1?null:events.splice(i,1)[0];
      live.push({date:group.date,title:group.title,shows,event});
    }
    return {births,live:live.sort((a,b)=>b.date.localeCompare(a.date)),events:events.sort((a,b)=>b.date.localeCompare(a.date))};
  }

  // Record and row are zero-based stable positions in DISCS and the individual show.
  const disc=window.DISCS;
  disc.tracks.forEach(([name,variant,a,no,b,type,ids,guests,artist,partial],record)=>{
    if(!['cd','digital','gamecast'].includes(type)||partial||guests.length||!ids.length||!ids.every(i=>people.has(i)))return;
    if(/[亜亞亚]美[・/／＆&／]真美|双海姉妹/.test(artist||''))return;
    const [album,date,code,url]=disc.albums[a];
    if(!valid(date)||!url)return;
    const r={name,record,ids,date,b,type,album,match:new Set(ids.map(role))};
    if(brands.has(b))r.match.add(b);
    if(b==='ot')r.match.add('other');
    bucket(date.slice(5)).music.push(r);
    if(type==='gamecast')return;
    tracks.push(r);
    if(ids.length===1){
      const p=people.get(ids[0]);
      if(p.solo?.some(n=>key(n)===key(name)||variant&&key(n)===key(variant)))index(solos,p.i,r);
    }
  });
  const seedOf=iso=>Array.from(iso).reduce((a,b)=>Math.imul(a^b.charCodeAt(0),0x01000193)>>>0,2166136261);
  const rec=(r,reason)=>({name:r.name,ids:r.ids.slice(),record:r.record,show:'',row:null,reason});
  const dateText=d=>d.slice(0,4)+' 年';
  function song(iso,filter='all',today){
    const {births,live,events}=forDay(iso,filter,today);
    const end=cutoff(iso,today),seed=seedOf(iso),pick=xs=>xs[seed%xs.length];
    const matches=r=>r.date<=end&&(filter==='all'||r.match.has(filter));
    // Give each birthday equal weight, then select an indexed personal song.
    const pools=births.map(p=>[p,(solos.get(p.i)||[]).filter(matches)]).filter(pair=>pair[1].length);
    if(pools.length){
      const [p,rows]=pick(pools);
      const names=[...new Set(rows.map(r=>r.name))];
      const chosen=rows.find(r=>r.name===names[(seed>>>8)%names.length]);
      return rec(chosen,p.cn+'的生日 · 个人曲');
    }
    const dated=(calendar.get(iso.slice(5))?.music||[]).filter(matches);
    if(dated.length){
      const tied=dated.filter(r=>events.some(e=>e.date===r.date&&e.song&&key(e.song)===key(r.name)));
      const issued=dated.filter(r=>r.type!=='gamecast');
      const r=pick(tied.length?tied:issued.length?issued:dated);
      if(r.type==='gamecast')return rec(r,dateText(r.date)+'同日 · '+(r.b==='ml'?'《剧场时光》':r.b==='cg'?'《星光舞台》':'游戏')+'收录');
      return rec(r,dateText(r.date)+'同日 · '+(r.type==='digital'?'数字发行':'CD 发行'));
    }
    const onstage=[];
    for(const group of live)for(const s of group.shows)s.tracks.forEach((r,row)=>{
      if(r[5]||s.external?.[r[0]]||!r[2]?.length||!r[2].every(i=>people.has(i)))return;
      if(filter!=='all'&&!r[2].some(i=>roleAtShow(s,i)===filter))return;
      onstage.push({name:r[1],reason:dateText(s.d)+'同日 · Live 曲目',ids:r[2].slice(),record:null,show:s.id,row});
    });
    if(onstage.length)return pick(onstage);
    const available=tracks.filter(matches);
    return available.length?rec(pick(available),'曲库精选 · 每日轮换'):null;
  }
  // Do not show six indistinguishable DAY1 buttons for simultaneous EXPO stages.
  function slot(s,shows){
    const label = s.sub || s.day;
    if(label && shows.filter(t=>(t.sub||t.day)===label).length===1)return label;
    return [label,'场次 '+(shows.indexOf(s)+1)].filter(Boolean).join(' · ');
  }
  return {forDay,song,slot};
}
