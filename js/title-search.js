'use strict';
// Titles are search evidence only. Never use an alias to change the recording,
// performance, credit or URL key. A single spelling may identify several works.
window.NaviTitles=(()=>{
 const labels={code:'品番',intl:'国际发行名',zhOfficial:'官方中文名',zh:'中文常用名',zhAlt:'社区译名',fan:'社区通称',en:'英文别名',loan:'外来语写法',romaji:'罗马音',kana:'假名',edition:'版本曲名',stage:'舞台曲名',original:'原名'};
 const weights={original:0,edition:10,stage:12,intl:14,zhOfficial:14,zh:16,zhAlt:18,en:17,loan:18,fan:19,kana:20,romaji:22};
 const literal=s=>String(s??'').normalize('NFKC').replace(/[\u200b\ufe0e\ufe0f]/gu,'').trim().replace(/\s+/gu,' ');
 const lower=s=>literal(s).toLowerCase();
 const han=new Map();
 function fold(s){
  return lower(s).replace(/@/g,'a').replace(/[ァ-ヶ]/gu,k=>String.fromCodePoint(k.codePointAt(0)-96))
   .normalize('NFD').replace(/[\u0300-\u036f]/gu,'').normalize('NFC').replace(/\p{Script=Han}/gu,k=>han.get(k)||k)
   .replace(/[\s\p{P}\p{S}]/gu,'');
 }
 const add=(map,k,v)=>{if(!k)return;const a=map.get(k);if(a)a.push(v);else map.set(k,[v])};
 const uniq=v=>[...new Set(v)];
 let api,fields,terms,exact,forms,peopleNames,teams,series,writers,sources,last,codes,guests;
 function build(){
  if(api===Live.network)return;
  api=Live.network;
  fields=new Map();terms=[];exact=new Map();forms=new Map();last=null;codes=new Map();guests=new Map();
  const chunks=window.NAVI_TITLES,header=chunks[0];
  if(header.count!==api.docs.length)throw Error('歌曲条目数量与检索表不一致');
  han.clear();for(const p of header.han.split(' ')){const [a,b]=Array.from(p);han.set(a,b)}
  sources=chunks.flatMap(c=>c.sources||[]);
  const table=new Map(chunks.filter(Array.isArray).flat());
  function insert(d,type,name,ref=-1,t=null){
   // Keep the documented spelling (e.g. ⑨) while also indexing its NFKC form.
   const text=type==='fan'||type==='zhAlt'?String(name??'').trim():literal(name);if(!text)return;
   const plain=lower(text),key=fold(text);
   const f={d,type,text,plain,key,ref,t};
   add(exact,plain,f);add(forms,key,f);
   if(key&&type!=='edition'&&type!=='stage')terms.push(f);
   // A reader can copy the displayed traditional spelling back into search.
   // Keep phrase-level conversions out of names, source records and work IDs.
   if(['zh','zhAlt','zhOfficial','fan'].includes(type)){
    const variant=AtlasLocale.asTraditional(text),vkey=fold(variant);
    if(vkey&&vkey!==key){
     f.variant=variant;
     const alt={...f,key:vkey};
     add(forms,vkey,alt);terms.push(alt)
    }
   }
   return f
  }
  for(const d of api.docs){
   const names=table.get(d.key)||[],list=[],seen=new Set([lower(d.name)]);
   insert(d,'original',d.name);
   for(const [type,text,ref] of names){
    const key=lower(text);
    if(!key||seen.has(key))continue;
    seen.add(key);list.push(insert(d,type,text,ref))
   }
   fields.set(d,list);
   for(const t of [...d.records,...d.games]){
    if(t.code){
     const key=fold(t.code);
     if(!codes.has(key))codes.set(key,{code:t.code,docs:new Set(),rows:new Set()});
     const entry=codes.get(key);
     entry.docs.add(d);entry.rows.add(t)
    }
    for(const name of t.guests)guests.set(fold(name),name);
    if(t.title&&!seen.has(lower(t.title))){seen.add(lower(t.title));insert(d,'edition',t.title,-1,t)}
   }
   for(const {r} of d.live)if(r[1]&&!seen.has(lower(r[1]))){
    seen.add(lower(r[1]));insert(d,'stage',r[1])
   }
  }
  peopleNames=new Map();teams=new Map();series=new Map();writers=new Map();
  const suffixes=new Map();
  for(const p of idols){
   for(const n of AtlasLookup.names(p)){
    const k=fold(n);if(k.length>=2)add(peopleNames,k,p.i)
   }
   for(const n of [p.cn,p.jp]){
    const k=fold(n);
    for(let i=1;i<k.length-1;i++)add(suffixes,k.slice(i),p.i)
   }
  }
  for(const [k,ids] of suffixes)if(!peopleNames.has(k)&&uniq(ids).length===1)add(peopleNames,k,ids[0]);
  for(const g of units)for(const n of [g.name,g.cn,tag(g),...groupAliases(g)]){
   const k=fold(n);if(k.length>=2)add(teams,k,g)
  }
  const ids={as:'本家|765AS|765|765PRO ALLSTARS',cg:'灰姑娘|灰姑娘女孩|灰灰|シンデレラガールズ|デレマス|デレステ|Cinderella Girls|346',ml:'百万|百万现场|ミリシタ|ミリオンライブ|MLTD|Million Live',sc:'闪彩|闪耀色彩|シャニマス|Shiny Colors|283|シャイニーカラーズ',sm:'SideM|315|男团',gk:'学偶|学园|学园偶像大师|学マス|学園アイドルマスター|Gakumas|初星学园',ds:'876|Dearly Stars',va:'vα-liv|valiv|ヴイアラ',rival:'961',st:'星耀季节|Starlit Season|スタマス',mix:'跨企划'};
  for(const [b,words] of Object.entries(ids))for(const s of [b,...words.split('|')])series.set(fold(s),b);
  for(const p of Credits.visible)for(const n of [p.name,...p.keys,...p.aliases]){
   const k=fold(n);if(k.length>=2)add(writers,k,p)
  }
 }
 const alternateTeams=new Map(Object.entries({
  'L’Antica':['暗组','安提卡','アンティーカ'],'illumination STARS':['灯组','星组','イルミネーションスターズ','イルミネ'],'Houkago Climax Girls':['放课后高潮女孩','放課後クライマックスガールズ','放クラ'],
  'ALSTROEMERIA':['アルストロメリア','アルスト'],'noctchill':['ノクチル'],
  Straylight:['迷光组','ストレイライト','ストレイ'],SHHis:['嘘组','シーズ'],CoMETIK:['コメティック'],'#UNICUS':['ユニクス','组合名募集中'],'灼熱少女':['burning girl']
 }));
 function groupAliases(g){
  return alternateTeams.get(g.name)||(g.cn==='TSV'?['tri star vision']:g.cn==='百万信号灯'?['strawberry pop moon']:[])
 }
 const roles={作词:0,填词:0,作诗:0,作曲:1,编曲:2,remix:3};
 const known=s=>exact.has(lower(s))||forms.has(fold(s));
 function qualifier(text){
  let k=fold(text);
  if(k.length<2)return;
  if(codes.has(k))return {album:codes.get(k)};
  if(series.has(k))return {brand:series.get(k)};
  if(teams.has(k))return {groups:teams.get(k)};
  const ids=peopleNames.get(k);
  if(ids&&uniq(ids).length===1)return {id:ids[0]};
  const cast=api.actorIds?.(text);
  if(cast?.length)return {actor:text,cast};
  if(guests.has(k))return {guest:guests.get(k)};
  const m=k.match(/^(作词|作曲|编曲|填词|作诗|remix)|(?:作词|作曲|编曲|填词|作诗|remix)$/u);
  if(m)k=k.replace(m[0],'');
  const authors=writers.get(k);
  if(authors)return {authors,role:m?roles[m[0]]:-1};
 }
 // Only infer a missing space if one side is a known CJK name and
 // the remainder is a complete title. Ambiguous parses stay unresolved.
 function compact(s){
  const a=fold(s);if(a.length<4||a.length>64||!/\p{Script=Han}/u.test(a))return;
  const candidates=[];
  for(let n=2;n<=Math.min(16,a.length-2);n++){
   for(const end of [false,true]){
    const side=end?a.slice(-n):a.slice(0,n),title=end?a.slice(0,-n):a.slice(n);
    if(!/\p{Script=Han}/u.test(side)||!forms.has(title))continue;
    const f=qualifier(side);
    if(f&&(f.id||f.groups||f.brand))candidates.push({filter:f,term:title})
   }
  }
  return candidates.length===1?candidates[0]:null
 }
 function pair(raw){
  build();
  const s=literal(raw);if(!s.includes(' ')||known(s)||qualifier(s))return [];
  const parts=s.split(' ');if(parts.length>6)return [];
  const ids=parts.map(t=>qualifier(t)?.id);
  return ids.every(Boolean)&&uniq(ids).length===ids.length?ids:[]
 }
 // Keep multi-word titles together. Read complete, unambiguous filters from
 // either edge only; never split an exact song title such as "First Step".
 function parts(raw){
  let tokens=literal(raw).split(' '),filters=[];
  if(tokens.some(v=>codes.has(fold(v))))tokens=tokens.filter(v=>{
   const track=v.match(/^(?:#|曲序|第)([A-Z]?\d+(?:-\d+)?)(?:首|轨|軌)?$/i);
   if(!track)return true;
   filters.push({no:track[1]});return false
  });
  while(tokens.length>=2&&tokens.length<=24&&filters.length<5){
   const joined=tokens.join(' ');
   if(known(joined))break;
   let found;
   for(let n=Math.min(5,tokens.length-1);n>0&&!found;n--){
    for(const end of [false,true]){
     const term=(end?tokens.slice(-n):tokens.slice(0,n)).join(' ');
     const f=qualifier(term);if(!f)continue;
     const rest=end?tokens.slice(0,-n):tokens.slice(n);
     if(!fold(rest.join(' ')))continue;
     filters.push(f);found=rest;break
    }
   }
   if(!found)break;tokens=found
  }
  const author=filters.filter(f=>f.authors&&f.role===-1);
  if(author.length===1&&tokens.length>1&&!known(tokens.join(' '))){
   const positions=[0,tokens.length-1].filter(i=>Object.hasOwn(roles,fold(tokens[i])));
   if(positions.length===1){
    const i=positions[0],rest=tokens.filter((_,j)=>i!==j);
    if(known(rest.join(' '))){author[0].role=roles[fold(tokens[i])];tokens=rest}
   }
  }
  const term=tokens.join(' ');
  // With no song title, a catalog number can stand alone or alongside
  // another qualifier. Keep all matching tracks until the edition is chosen.
  const album=codes.get(fold(term));
  if(album)return {filters:[...filters,{album}],term:'',album};
  const selected=filters.find(f=>f.album)?.album;
  if(selected&&!known(term)){
   const tail=qualifier(term);
   if(tail)return {filters:[...filters,tail],term:'',album:selected}
  }
  if(!known(term)&&!filters.length){
   const combined=compact(term);
   if(combined)return {filters:[combined.filter],term:combined.term,inferred:true}
  }
  return {filters,term}
 }
 function conditions(d,filters){
  const authors=filters.filter(f=>f.authors);
  const credits=authors.length?Credits.byDoc.get(d)?.filter(e=>authors.every(f=>{
   const a=f.role<0?e.participants:e.credits[f.role]||[];
   return f.authors.some(p=>a.includes(p))
  })):null;
  if(authors.length&&!credits?.length)return;
  // A named singer can appear alongside outside performers. A group
  // line-up is exact, so additional or unresolved members still exclude it.
  const test=(ids,b,partial,extra,t,s)=>filters.every(f=>{
   if(f.brand)return f.brand===b;
   if(f.album)return !t||f.album.rows.has(t);
   if(f.no)return t&&lower(t.no).replace(/^0+(?=\d)/,'')===lower(f.no).replace(/^0+(?=\d)/,'');
   if(f.id)return !partial&&ids.includes(f.id);
   if(f.actor)return !partial&&f.cast.some(i=>ids.includes(i)&&(t?api.recordActorMatches(t,i,f.actor):api.actorMatches(i,s,f.actor)));
   if(f.guest)return t&&!partial&&t.guests.includes(f.guest);
   if(f.groups)return !partial&&!extra&&f.groups.some(g=>g.members.length===ids.length&&g.members.every(i=>ids.includes(i)));
   return true
  });
  const accept=t=>test(t.ids,t.b,t.partial,t.guests.length,t)&&(!credits||credits.some(e=>e.tracks.includes(t)));
  const singers=filters.some(f=>f.id||f.groups||f.actor||f.guest);
  const stage=({s,r})=>(!singers||api.confirmed(r))&&test(r[2],s.b,r[5],r.external,null,s);
  const t=[...d.records,...d.games].find(accept);
  if(!t&&(authors.length||filters.some(f=>f.album)||!d.live.some(stage)))return;
  return {accept,stage,t}
 }
 function search(raw){
  build();
  if(last?.raw===raw)return last;
  let {term,filters,inferred,album}=parts(raw);
  if(album){
   const out=new Map();
   for(const d of album.docs){
    const c=conditions(d,filters);
    if(!c)continue;
    out.set(d,{d,type:'code',text:album.code,score:0,t:c.t,accept:c.accept,album:album.code,stage:null})
   }
   return last={raw,term,filters,out,best:[...out.values()],full:out.size>0,minimal:false}
  }
  // Allow copied platform titles with a version suffix. Prefer the actual
  // matching game row; a missing game recording must never be fabricated.
  const gameSuffix=/\s*[(（]\s*game\s*(?:size|ver\.?|version)\s*[)）]$/i;
  const game=gameSuffix.test(term)&&!exact.has(lower(term));
  if(game)term=term.replace(gameSuffix,'');
  const text=literal(term),simple=lower(text),key=fold(text),out=new Map();
  const accepted=new Map();
  function offer(f,score){
   const d=f.d,old=out.get(d);
   if(old&&old.score<=score)return;
   if(filters.length&&!accepted.has(d))accepted.set(d,conditions(d,filters));
   const c=accepted.get(d);
   if(filters.length&&!c)return;
   let edition=f.t;
   if(edition&&c&&!c.accept(edition)){
    edition=[...d.records,...d.games].find(t=>lower(t.title)===f.plain&&c.accept(t));
    // A printed edition title can also label a performance with a
    // different singer. Do not relay the original recording in that case.
    if(!edition){
     if(filters.some(v=>v.album)||!d.live.some(v=>fold(v.r[1])===f.key&&c.stage(v)))return;
     f={...f,type:'stage',t:null}
    }
   }
   const gameRow=game?d.games.find(t=>!c||c.accept(t)):null;
   if(game&&!gameRow)return;
   const stage=f.type==='stage'?v=>fold(v.r[1])===f.key&&(!c||c.stage(v)):c?.stage;
   if(f.type==='stage'&&!d.live.some(stage))return;
   const accept=game?(t=>t===gameRow):edition?(t=>lower(t.title)===f.plain&&(!c||c.accept(t))):c?.accept;
   const code=filters.find(v=>v.album)?.album.code;
   if(code&&f.type==='stage')return;
   out.set(d,{...f,score,t:gameRow||edition||(f.type==='stage'?null:c?.t),accept,album:code,stage:code?null:stage})
  }
  for(const f of exact.get(simple)||[])offer(f,weights[f.type]+(literal(f.text)===text?0:1));
  for(const f of forms.get(key)||[])offer(f,weights[f.type]+3);
  const full=out.size>0;
  const minimal=key.length<2||/^[a-z0-9]{1,2}$/.test(key);
  if(!minimal&&!inferred){
   for(const f of terms){
    if(f.key===key||!f.key.includes(key))continue;
    if(f.type!=='original'&&key.length<3&&/^[\x00-\x7f]+$/.test(key))continue;
    const starts=f.key.startsWith(key);
    offer(f,(starts?40:70)+weights[f.type]+Math.min(0.95,f.key.length/200))
   }
  }
  const best=[...out.values()].sort((x,y)=>x.score-y.score);
  return last={raw,term,filters,out,best,full,minimal}
 }
 // A title is a work; its evidence can be a specific recording or
 // only one performance. Keep those two kinds of evidence separate.
 function context(hit){
  if(!hit?.stage||hit.album)return null;
  const stages=hit.d.live.filter(hit.stage),first=stages[0],track=hit.t;
  const ids=track&&!track.partial?track.ids:first?.r[2]||[];
  return {stages,first,track,ids,stageOnly:!!first&&!track}
 }
 function byCredits(q,hits=search(q)){
  const c=Credits.lookup(q);
  // "Step" is a title, not a request for Stephanie Topalian's credits.
  if(c.a?.partial&&(hits.out.size||hits.minimal))return {authors:[],rows:[]};
  return c
 }
 function reason(hit){
  if(hit?.album)return '匹配品番「'+hit.album+'」';
  if(!hit||hit.type==='original')return '';
  return '匹配'+labels[hit.type]+'「'+hit.text+'」'
 }
 function details(d){
  build();const seen=new Set(),names=fields.get(d)?.filter(f=>{
   const k=f.key||f.plain;
   if(seen.has(k))return false;
   seen.add(k);return true
  });
  if(!names?.length)return '';
  return '<details class="mt-names"><summary>其他检索名 · '+names.length+' '+icon('down',15)+'</summary><dl>'+names.map(f=>{
   const url=sources[f.ref],link=url&&/^https?:\/\//.test(url)?'<a class="mt-proof" target="_blank" rel="noopener noreferrer" href="'+safe(url)+'">出处 '+icon('out',13)+'</a>':'';
   return '<div><dt>'+labels[f.type]+'</dt><dd>'+safe(f.text)+link+'</dd></div>'
  }).join('')+'</dl><p>社区译名和通称来自歌迷整理，方便查找。曲名、版本与演唱者请以发行及演出资料为准。</p></details>'
 }
 return {search,byCredits,reason,details,fold,build,labels,context,pair,groupAliases,
  entries:()=>{build();return fields},qualifier}
})();
