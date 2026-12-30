'use strict';
// Each evidence row refers to one version. Role filters and collaborations
// intersect inside that row, and the final counts deduplicate song keys.
function createCredits(api){
 const [raw,signs,urls,stats]=window.IMAS_CREATORS,db=window.IMAS_CREDITS;
 const roles=['作词','作曲','编曲','Remix','弦乐编配'],roleKeys=['l','c','a','r','s'];
 const brandNames={...Object.fromEntries(Object.entries(brands).map(([k,b])=>[k,b[0]])),mix:'跨企划',ot:'其他企划'};
 const uniq=a=>[...new Set(a)],esc=safe;
 const fold=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/(.)々/g,'$1$1').normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'');
 const rolePattern=/(弦乐编配|弦楽編曲|弦编曲|弦編曲|strings?|作[词詞詩诗](?:人|家|者)?|填[词詞]|歌[词詞]|lyric(?:ist|s)?|words|作曲(?:家|者|人)?|composition|composer|compose|music|[编編]曲(?:师|師|家|者|人)?|arrangement|arranger|arrange|混音|remix(?:er)?)/gi;
 const roleFor=s=>/弦|string/i.test(s)?4:/混音|remix/i.test(s)?3:/[編编]曲|arrang/i.test(s)?2:/作曲|compos|music/i.test(s)?1:0;
 const peopleByKey=new Map(), needles=new Map(), creators=raw.map(([name,aliases,search,kana,roman,sources,org],id)=>{
  const keys=uniq([name,...aliases,...search,kana,roman].map(fold).filter(Boolean));
  const p={name,aliases,keys,kana,roman,sources,org,id,entries:[],works:new Set(),by:roles.map(()=>new Set())};
  peopleByKey.set(name,p);
  for(const key of keys){
   if(!needles.has(key))needles.set(key,[]);
   needles.get(key).push(p)
  }
  return p
 });
 for(const [signature,ids] of signs){
  const k=fold(signature);
  if(ids.length===1&&k&&!needles.has(k))needles.set(k,[creators[ids[0]]])
 }
 const roleNames=idx=>idx<0?[]:signs[idx][1].map(i=>creators[i]);
 const special=new Set(),byDoc=new Map(),allEntries=[];
 const secondary=url=>/fujiwarahaji|imas-db[.]jp|music765plus|kumagaya|mltd[.]miracle|qobuz|animatetimes|mynavi|uta-net|ohtsumiki/.test(url);
 const sourceName=url=>url.includes('fujiwarahaji')?'ふじわらはじめ':url.includes('imas-db.')?'アイマスDB':url.includes('columbia.jp')?'日本哥伦比亚':url.includes('lantis.jp')?'Lantis':url.includes('music765plus')?'765PRO楽曲事典':url.includes('idolmaster-official')?'企划官网':url.includes('youtube.com')?'发行方署名':url.includes('qobuz.com')?'Qobuz 发行资料':new URL(url).hostname;
 const link=u=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(sourceName(u))+icon('out',12)+'</a>';
 for(const d of api.docs){
  const ar=db[d.key]||[],all=d.records.concat(d.games);
  const variant=new Set(ar.flatMap(a=>a[1]));
  const entries=ar.map(([v,ids,sigs,evidence,disputes])=>{
   const tracks=all.filter(t=>v?ids.includes(t.row):!variant.has(t.row)&&t.type!=='arrange'&&!/brand new ver|new version|2nd-mix/i.test(t.title));
   for(const i of ids)special.add(i);
   const credits=sigs.map(roleNames),participants=uniq(credits.flat());
   const e={d,v,sigs,credits,participants,evidence,disputes,tracks,official:evidence.some(r=>!secondary(urls[r[0]])),date:tracks.find(t=>t.date)?.date||d.date||''};
   for(const p of participants){
    p.entries.push(e);p.works.add(d);
    credits.forEach((ps,i)=>{if(ps.includes(p))p.by[i].add(d)})
   }
   allEntries.push(e);return e
  });
  byDoc.set(d,entries)
 }
 const visible=creators.filter(p=>p.works.size).sort((x,y)=>y.works.size-x.works.size||x.name.localeCompare(y.name,'ja'));
 const lookupKeys=[...needles].filter(([s,ps])=>s.length>=2&&ps.some(p=>p.works.size)).sort((a,b)=>b[0].length-a[0].length);
 const tags={ds:'DearlyStars DS',va:'vα-liv va-liv ヴイアラ',rival:'961 961pro',st:'星耀季节 スタマス StarlitSeason',as:'765AS 本家 765本家 allstars',cg:'灰姑娘 灰姑娘女孩 シンデレラガールズ シンデレラ CG 346 deresute',ml:'百万 百万现场 百萬現場 ミリオンライブ ミリオン mltd ML',sm:'SideM 男团 315',sc:'闪彩 閃彩 闪耀色彩 閃耀色彩 シャニマス シャイニーカラーズ SC 283',gk:'学偶 學偶 学マス 学园 学园偶像大师 学園アイドルマスター 初星学园 初星学園 gakumas',mix:'跨企划 跨企劃',ot:'其他企划'};
 const tagIndex=new Map(Object.entries(tags).flatMap(([b,s])=>s.split(' ').map(t=>[fold(t),b])));
 const actorIndex=new Map(),groupIndex=new Map();
 for(const p of idols)for(const k of [p.cn,p.jp,p.yomi,p.roman,...(p.nickC||[]),...(p.nickJ||[])].map(fold).filter(x=>x.length>1))if(!actorIndex.has(k))actorIndex.set(k,p.i);
 for(const g of units)for(const k of [g.name,g.cn,tag(g)].map(fold).filter(x=>x.length>1))if(!groupIndex.has(k))groupIndex.set(k,g.members);
 const size=d=>d.works.size,print=n=>Number(n).toLocaleString('en-US');
 const companies=new Map([['monaca','monaca'],['もなか','monaca'],['bnsi','bnsi'],['nbgi','nbgi'],['arterefact','arterefact'],['trytonelabo','trytonelabo'],['elementsgarden','elementsgarden'],['dreammonster','dreammonster']]);
 const parse=text=>{
  text=text.normalize('NFKC').trim();
  // Preserve exact aliases, including those with spaces and punctuation.
  if(!peopleByKey.has(text)&&!needles.has(fold(text))){
   text=text.replace(/作[・与與和、\/&]?[编編]曲/g,'作曲 编曲')
    .replace(/(?:作)?[词詞][・与與和、\/&]?曲(?:创作|創作)?/g,'作词 作曲')
    .replace(/(?:所?(?:担任|擔任|负责|負責)|所|的|が|の)(?=作[词詞曲诗詩]|[编編]曲|填[词詞])/g,' ')
    .replace(/(?:的(?:全部|所有)?(?:歌曲|曲目|作品|歌)|の(?:楽曲|曲|作品))$/,'')
  }
  const exact=peopleByKey.get(text),q=fold(text),out={clauses:[],actors:[],groups:[],brands:[],years:[],rest:[],globalRoles:[],exact:false};
  const company=text.match(/(?:^|\s)(MONACA|モナカ|もなか|BNSI|NBGI|Arte\s*Refact|TRYTONELABO|Elements\s*Garden|Dream\s*Monster)(?=\s|$)/i);
  if(company&&!needles.get(fold(company[1]))?.some(p=>p.works.size&&p.org)){
   out.company=companies.get(fold(company[1]));text=text.replace(company[0],' ').trim()
  }
  if(!out.company&&(exact||needles.has(q))){
   const ps=exact?[exact]:needles.get(q);
   if(ps.some(p=>p.works.size)){out.clauses=[{ps,rs:[]}];out.exact=true;return out}
  }
  const tokens=[];let buf='';
  function flush(){
   if(!buf)return;
   let s=fold(buf);buf='';
   if(!s)return;
   let loops=0;
   while(s&&loops++<16){
    let hit=needles.has(s)?[s,needles.get(s)]:lookupKeys.find(([name])=>s.startsWith(name)&&(!/^[a-z0-9]+$/.test(name)||name.length>=4||s===name)&&(!/^[a-z]/.test(s.slice(name.length))||!/[a-z]$/.test(name)));
    if(!hit)break;
    tokens.push({ps:hit[1],rs:[]});s=s.slice(hit[0].length)
   }
   if(tagIndex.has(s))out.brands.push(tagIndex.get(s));else if(actorIndex.has(s))out.actors.push(actorIndex.get(s));else if(s)out.rest.push(s)
  }
  const pieces=exact?[text]:text.split(new RegExp(rolePattern.source.slice(0,-1)+'|[+＋&＆,，、;；/：:\\s]+)','gi'));
  for(const part of pieces){
   if(!part)continue;
   rolePattern.lastIndex=0;
   if(rolePattern.test(part)){flush();tokens.push(roleFor(part));continue}
   if(/^\s+$/.test(part)){
    if(needles.has(fold(buf)))flush();
    else buf+=' ';
    continue
   }
   const s=fold(part.replace(/^(?:的歌曲|的歌|的作品)$/,''));
   if(!s){flush();continue}
   if(tagIndex.has(s)||actorIndex.has(s)||groupIndex.has(s)||/^(19|20)\d\d年?$/.test(s)){
    flush();
    if(tagIndex.has(s))out.brands.push(tagIndex.get(s));
    else if(actorIndex.has(s))out.actors.push(actorIndex.get(s));
    else if(groupIndex.has(s))out.groups.push(groupIndex.get(s));
    else out.years.push(s.slice(0,4));
    continue
   }
   if(['的','与','和','及','负责','合作','歌曲','的歌曲'].includes(s)){flush();continue}
   buf+=part
  }
  flush();
  const prefix=typeof tokens[0]==='number';let pending=[];
  for(const t of tokens){
   if(typeof t==='number'){if(prefix||!out.clauses.length)pending.push(t);else out.clauses.at(-1).rs.push(t)}
   else{if(pending.length)t.rs=pending.splice(0);out.clauses.push(t)}
  }
  out.globalRoles=pending;
  if(!out.clauses.length&&out.rest.length===1){
   const s=out.rest[0];
   const found=visible.filter(p=>p.keys.some(k=>k.includes(s)));
   if(found.length&&s.length>=2){out.clauses=[{ps:found,rs:pending}];out.rest=[];out.globalRoles=[];out.partial=true}
  }
  return out
 };
 function unpack(raw){
  let [q,extra]=raw.split('?');try{q=decodeURIComponent(q)}catch{q=''}
  return {...Object.fromEntries(new URLSearchParams(extra)),q}
 }
 function pack(o){
  const p=new URLSearchParams();
  for(const k of ['role','brand','year','format','sort','status','take'])if(o[k])p.set(k,o[k]);
  return encodeURIComponent(o.q||'')+(p.size?'?'+p:'')
 }
 function recMatch(e,t,a,o){
  if(a.actors.length&&(!t||t.partial||!a.actors.every(id=>t.ids.includes(id))))return false;
  if(a.groups.length&&(!t||t.partial||!a.groups.every(g=>g.length===t.ids.length&&g.every(id=>t.ids.includes(id)))))return false;
  const brand=t?.b;
  if((o.brand||a.brands.length)&&![o.brand,...a.brands].filter(Boolean).every(b=>t?b===brand||Directory.more.includes(b)&&t.ids.some(i=>people.get(i)?.b===b):e.d.brands.has(b)))return false;
  if(o.format==='live'&&!e.d.live.length)return false;
  if(o.format==='solo'&&!(t&&t.ids.length===1&&!t.partial&&!t.guests.length))return false;
  if(o.format==='group'&&!(t&&t.ids.length>1&&!t.partial))return false;
  if(o.format==='cover'&&t?.type!=='cover')return false;
  if(o.format==='version'&&!e.v)return false;
  if(o.format==='record'&&!e.d.records.includes(t))return false;
  if(o.format==='game'&&!e.d.games.includes(t))return false;
  return true
 }
 function find(o){
  const a=parse(o.q||''),role=roleKeys.indexOf(o.role);
  const picked=uniq(a.clauses.flatMap(c=>c.ps)).filter(p=>p.works.size).sort((x,y)=>size(y)-size(x));
  const entries=picked.length?uniq(picked.flatMap(p=>p.entries)):allEntries;
  const matches=new Map(),ps=new Map(),et=[];
  for(const e of entries){
   if(o.status==='official'&&!e.official||o.status==='supplement'&&e.official)continue;
   if(o.year&&!e.date.startsWith(o.year)||a.years.some(y=>!e.date.startsWith(y)))continue;
   if(!a.globalRoles.every(j=>e.credits[j].length)||role>=0&&!e.credits[role].length)continue;
   const lists=a.clauses.map(c=>c.ps.filter(p=>e.participants.includes(p)&&c.rs.every(j=>e.credits[j].includes(p))));
   if(lists.some(p=>!p.length))continue;
   const hit=lists.length?uniq(lists.flat()):e.participants;
   const inCompany=(p,j)=>!a.company||e.evidence.some(row=>{
    const sig=signs[row[j+1]];
    return sig&&sig[1].includes(p.id)&&fold(sig[0]).includes(a.company)
   });
   const active=hit.filter(p=>(!a.company||e.credits.some((ps,i)=>ps.includes(p)&&inCompany(p,i)&&(role<0||role===i)&&(!a.globalRoles.length||a.globalRoles.includes(i))))&&(role<0||e.credits[role].includes(p))&&a.globalRoles.every(j=>e.credits[j].includes(p)));
   if(!active.length&&(!e.disputes.length||picked.length||role>=0||a.company))continue;
   if(a.rest.length&&!a.rest.every(s=>fold(e.v||e.d.name).includes(s)))continue;
   const t=e.tracks.find(t=>recMatch(e,t,a,o));if(!t&&(e.tracks.length||!recMatch(e,null,a,o)))continue;
   for(const p of active){if(!ps.has(p))ps.set(p,new Set());ps.get(p).add(e.d)}
   et.push(e);if(!matches.has(e.d))matches.set(e.d,{d:e.d,entries:[],t,active});
   matches.get(e.d).entries.push(e)
  }
  const rows=[...matches.values()].sort((x,y)=>o.sort==='name'?x.d.name.localeCompare(y.d.name,'ja'):o.sort==='live'?y.d.live.length-x.d.live.length:(o.sort==='old'?1:-1)*x.entries[0].date.localeCompare(y.entries[0].date));
  const authors=[...ps.keys()].sort((x,y)=>ps.get(y).size-ps.get(x).size||x.name.localeCompare(y.name,'ja'));
  return {a,o,rows,authors,ps,picked,entries:et,person:picked.length===1&&!a.partial?picked[0]:null}
 }
 let last;
 function lookup(q){
  if(last?.query===q)return last;
  if(!q||fold(q).length<2&&!peopleByKey.has(q))return {authors:[],rows:[]};
  const test=parse(q),meaning=test.company||test.clauses.length||test.globalRoles.length&&!test.rest.length;
  if(!meaning)return {authors:[],rows:[]};
  const result=find({q});
  if(test.partial&&fold(q).length<3)result.rows=[];
  return last={...result,query:q}
 }
 const button=(q,content,cls='cr-chip')=>'<button type="button" class="'+cls+'" data-l="creator" data-q="'+esc(q)+'">'+content+'</button>';
 const authorLink=p=>button(p.name,esc(p.name),'cr-name');
 const roleLine=e=>e.credits.map((ps,j)=>{
  if(!ps.length)return '';
  return '<div class="cr-line"><b>'+roles[j]+'</b><div>'+ps.map(authorLink).join('<i> / </i>')+(signs[e.sigs[j]][0]!==ps.map(p=>p.name).join('、')?'<small>原署名　'+esc(signs[e.sigs[j]][0])+'</small>':'')+'</div></div>'
 }).join('');
 const attr=(v)=>esc(v).replace(/\x00/g,'');
 function sourcePanel(e){
  return '<details class="cr-sources"><summary>核对署名与出处 · '+e.evidence.length+'</summary>'+e.evidence.map(([u,...ss])=>'<div>'+link(urls[u])+'<p>'+ss.map((s,j)=>s===-1?'':roles[j]+'　'+esc(signs[s][0])).filter(Boolean).join('<br>')+'</p></div>').join('')+'</details>'
 }
 function creditBody(e){
  const raw=e.sigs.map((s,j)=>s===-1&&j<3&&!e.v&&!e.disputes.includes(j)?roles[j]:'').filter(Boolean);
  return '<div class="cr-detail">'+roleLine(e)+(raw.length?'<p class="cr-muted">'+raw.join('、')+'暂缺</p>':'')+(e.disputes.length?'<p class="cr-review">'+e.disputes.map(j=>roles[j]).join('、')+'资料有分歧，暂不计入作品数。</p>':'')+sourcePanel(e)+'</div>'
 }
 function detail(d,t){
  const ar=byDoc.get(d)||[],main=ar.find(e=>!e.v),versions=ar.filter(e=>e.v);
  const missing=uniq(d.records.filter(t=>!special.has(t.row)&&(t.type==='arrange'||/brand new ver|new version|2nd-mix/i.test(t.title))).map(t=>t.title));
  return '<section class="cr-credits"><div class="cr-flex"><h2>创作署名</h2>'+button('','创作者图鉴 '+icon('next',14),'cr-clear')+'</div>'+
   (main?'<div class="cr-flag">'+(main.official?'含官方资料':'曲目资料库')+' · 曲目署名</div>'+creditBody(main):'<p class="cr-muted">暂缺这首歌的创作署名。</p>')+
   versions.map(e=>'<details class="cr-edition"'+(t&&e.tracks.includes(t)?' open':'')+'><summary>'+esc(e.v)+'</summary>'+creditBody(e)+'</details>').join('')+
   (missing.length?'<details class="cr-edition"><summary>另有 '+missing.length+' 个版本待核对</summary><p>'+missing.map(esc).join('<br>')+'</p></details>':'')+
   '<p class="cr-muted">'+(!d.records.length&&!d.games.length&&d.live.length?'这里列出原曲署名，现场改编与伴奏需另行核实。':'改编、混音和现场版本单独核对。未列出的版本不沿用上方编曲署名。')+'</p></section>'
 }
 const examples=['中村彼方 作词','田中秀和 编曲 灰姑娘','井上拓','泷泽俊辅'];
 function teaser(q=''){
  const a=lookup(q);
  return '<section class="cr-teaser"><div><strong>'+icon('music',18)+(q?'按创作署名检索':'音乐创作者图鉴')+'</strong><p>'+(q?esc(q)+' · '+a.authors.length+' 位创作者 · '+a.rows.length+' 首作品':'从作词、作曲、编曲找到更多喜欢的歌')+'</p></div>'+button(q,(q?'查看结果':'浏览图鉴')+icon('next',15),'cr-go')+'</section>'
 }
 function profile(p,matched){
  const bio=Directory.real.find(m=>m.credit===p.name);
  const labels=uniq(p.aliases.filter((n,i,ar)=>ar.findIndex(x=>fold(x)===fold(n))===i&&fold(p.name)!==fold(n)));
  return '<section class="cr-bio"><div class="cr-flex"><div><div class="cr-eyebrow">'+(p.org?'团队署名':'创作者')+'　/　'+(matched!==p.works.size?'命中 '+matched+' 首 · ':'')+'共 '+p.works.size+' 首作品</div><h2>'+esc(p.name)+'</h2><p>'+esc(uniq([p.kana,p.roman].filter(Boolean)).join('　·　'))+'</p></div><div class="cr-metrics">'+p.by.map((s,j)=>!s.size?'':'<span>'+roles[j]+'<b>'+s.size+'</b></span>').join('')+'</div></div>'+
   (bio?'<button class="pd-link" data-person="'+bio.id+'">幕后制作团队 · '+esc(bio.cn)+icon('next',15)+'</button>':'')+(labels.length?'<p class="cr-alias">其他署名与写法　'+labels.map(esc).join('　/　')+'</p>':'')+(p.sources.length?'<div class="cr-proof">姓名资料　'+uniq(p.sources).map(link).join(' ')+'</div>':'')+'</section>'
 }
 const counts=(entries,fn)=>{
  const m=new Map();for(const e of entries)for(const k of fn(e)){if(!m.has(k))m.set(k,new Set());m.get(k).add(e.d)}
  return [...m].sort((a,b)=>b[1].size-a[1].size)
 };
 function related(r){
  const {entries,person:p}=r;
  if(!p||!entries.length)return '';
  const co=counts(entries,e=>e.participants.filter(x=>x!==p)),singers=counts(entries,e=>uniq(e.tracks.filter(t=>!t.partial&&t.ids.length<=8).flatMap(t=>t.ids.filter(id=>people.has(id)))));
  const groups=counts(entries,e=>uniq(e.tracks.filter(t=>t.ids.length>=2&&!t.partial).map(t=>units.find(g=>!g.extra&&g.members.length===t.ids.length&&g.members.every(i=>t.ids.includes(i)))).filter(Boolean)));
  const yr=counts(entries,e=>e.date?[e.date.slice(0,4)]:[]).sort(([a],[b])=>a.localeCompare(b));
  const bs=counts(entries,e=>uniq(e.tracks.map(t=>t.b)));
  return '<details class="cr-related"><summary>合作创作者、演唱阵容与年份</summary>'+
    [['共同署名',co,(x,n)=>button(p.name+' + '+x.name,esc(x.name)+' <b>'+n+'</b>')],['演唱偶像 · 8 人以内',singers,(id,n)=>button(p.name+' '+people.get(id).cn,esc(people.get(id).cn)+' <b>'+n+'</b>')],['组合阵容',groups,(g,n)=>button(p.name+' '+tag(g),esc(tag(g))+' <b>'+n+'</b>')],['企划',bs,(b,n)=>button(p.name+' '+brandNames[b],esc(brandNames[b])+' <b>'+n+'</b>')],['收录年份',yr,(y,n)=>button(p.name+' '+y,y+' <b>'+n+'</b>')]].map(([title,list,draw])=>list.length?'<h4>'+title+'</h4><div class="cr-tags">'+list.slice(0,24).map(([k,s])=>draw(k,s.size)).join('')+'</div>':'').join('')+'</details>'
 }
 function select(k,label,items,o){
  return '<label><span>'+label+'</span><select data-cr="'+k+'" aria-label="'+label+'"><option value="">全部'+label+'</option>'+items.map(([v,t])=>'<option value="'+attr(v)+'" '+(o[k]===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
 }
 const years=uniq(allEntries.map(e=>e.date.slice(0,4)).filter(Boolean)).sort().reverse().map(v=>[v,v]);
 function filters(o){
  return '<div class="cr-filters"><div class="cr-tags">'+['全部分工',...roles].map((name,i)=>'<button data-l="cr-role" data-val="'+(roleKeys[i-1]||'')+'" aria-pressed="'+((o.role||'')===(roleKeys[i-1]||''))+'">'+name+'</button>').join('')+'</div><div class="cr-selects">'+
   select('brand','企划',Object.entries(brandNames),o)+select('year','年份',years,o)+select('format','类型',[['solo','个人演唱'],['group','多人演唱'],['cover','翻唱记录'],['version','另有版本署名'],['record','有发行记录'],['game','有游戏记录'],['live','有 Live 记录']],o)+select('status','来源',[['official','含官方资料'],['supplement','仅补充来源']],o)+
   '<select data-cr="sort" aria-label="作品排序">'+[['','最新收录优先'],['old','最早收录优先'],['name','按曲名'],['live','Live 记录最多']].map(([v,t])=>'<option value="'+v+'" '+(o.sort===v?'selected':'')+'>'+t+'</option>').join('')+'</select></div></div>'
 }
 function tile(p,n,o={}){
  // A search result represents the filtered works, not the author's entire catalogue.
  const r=o.q?lookup(o.q):null;
  n??=r?.ps?.get(p)?.size??p.works.size;
  const a=r?.a,queryMatches=a?.clauses.find(c=>c.ps.includes(p)),rolesInQuery=queryMatches?.rs||[];
  const extra=a&&(a.actors.length||a.groups.length||a.years.length||a.brands.length||a.rest.length||a.clauses.length>1||a.company);
  const pinned=!!queryMatches&&(extra||rolesInQuery.length>1||(o.role&&rolesInQuery.length));
  const selection={...o,q:pinned?o.q:p.name,role:o.role||(!pinned?roleKeys[rolesInQuery[0]]:''),take:''};
  const label=n===p.works.size?n+' 首':'命中 '+n+' 首 / 共 '+p.works.size+' 首';
  return '<button type="button" class="cr-tile" data-l="creator" data-state-creator="'+esc(pack(selection))+'"><span><strong>'+esc(p.name)+'</strong><small>'+p.by.map((set,i)=>set.size?roles[i]:'').filter(Boolean).join(' / ')+'</small></span><b>'+label+'</b>'+icon('next',14)+'</button>'
 }
 function work({d,entries,t,active}){
  const e=entries[0],desc=uniq(entries.flatMap(x=>x.credits.map((ps,j)=>ps.some(p=>active.includes(p))?roles[j]+' '+ps.filter(p=>active.includes(p)).map(p=>p.name).join('、'):'').filter(Boolean)));
  const artist=t?.artist||'';
  return api.songButton(d.key,'<div class="cr-meta"><span>'+esc(brandNames[t?.b]||'曲目资料')+'</span>'+esc(e.date.slice(0,4))+(d.live.length?'　Live '+d.live.length:'')+'</div><h3>'+esc(d.name)+'</h3>'+(e.v?'<small>'+esc(e.v)+'</small>':'')+'<p>'+esc(desc.join('　·　')||'署名待核对')+'</p>'+(artist?'<small>'+esc(artist)+'</small>':'')+icon('next',16),'cr-work',t)
 }
 function results(o){
  const r=find(o),{rows,person,authors,ps}=r,limit=Math.max(24,Math.min(9999,+o.take||24)),browse=!r.picked.length&&!r.a.rest.length&&!o.q;
  const artistMode=browse&&!o.status||!person&&r.a.partial;
  const list=artistMode?authors:rows;
  const heading=artistMode?'创作者':'歌曲';
  return (person?profile(person,rows.length)+((o.q!==person.name||Object.keys(o).some(k=>!['q','take','sort'].includes(k)&&o[k]))?button(person.name,'查看全部作品 · '+person.works.size+' 首','cr-clear cr-all'):'' ):'')+(r.a.company?'<p class="cr-muted">仅匹配来源中带此团队名的署名，作品仍归入实际署名者。</p>':'')+filters(o)+related(r)+
    '<div class="cr-flex cr-heading"><strong>'+heading+' · '+print(list.length)+'</strong><span>'+(artistMode?print(rows.length)+' 首作品':print(authors.length)+' 位创作者')+'</span></div>'+
    (!list.length?'<div class="cr-empty"><h3>没有符合全部条件的记录</h3><p>试试单独搜索姓名，或取消分工和企划筛选。</p>'+button('','清除全部条件')+'</div>':
    '<div class="cr-grid '+(artistMode?'cr-authors':'')+'">'+list.slice(0,limit).map(x=>artistMode?tile(x,ps.get(x).size,o):work(x)).join('')+'</div>'+
    (list.length>limit?'<button class="lv-more" data-l="cr-more">加载更多 · 还有 '+(list.length-limit)+' 条</button>':''))
 }
 function page(state,back){
  const o=unpack(state);
  return back+'<div class="cr-root"><section class="cr-hero"><div class="cr-eyebrow">'+icon('music',16)+' MUSIC CREDITS</div><div class="cr-flex"><h1>音乐创作者图鉴</h1>'+button('','全部创作者','cr-clear')+'</div>'+
   '<label class="cr-find">'+icon('search',20)+'<input type="search" id="cr-query" maxlength="160" autocomplete="off" placeholder="姓名、别名或分工，可加企划或偶像" aria-label="搜索创作者和分工" value="'+attr(o.q)+'"></label>'+
   '<div class="cr-tags">'+examples.map(s=>button(s,esc(s))).join('')+'</div></section>'+
   '<div id="cr-results">'+results(o)+'</div><details class="cr-about"><summary>收录范围、署名和计数规则</summary><p>目前有 '+stats.mapped+' 个曲目条目可查署名，'+stats.official+' 个含官方资料。作词 '+stats.l+' 首，作曲 '+stats.c+' 首，编曲 '+stats.a+' 首。资料来自唱片公司、企划官网、アイマスDB、ふじわらはじめ等，歌曲页可逐条核对。</p><p>同名异曲按企划和发行资料分列。同一首作品多次发行只计一次。多人共同创作分别计入。多位创作者一起搜索时，要求出现在同一版署名中。年份取站内该版本最早收录年份。Live 数按曲目统计，不代表该创作者参与演出。</p><p>优先采用正式发行页。仅有二手资料的署名保留出处，来源分歧未解决的分工不计数。别名按可核实的资料关联，字形、读音和罗马字只用于搜索。团体署名不自动拆成成员。</p></details></div>'
 }
 return {lookup,pack,unpack,page,detail,teaser,results,stats,visible,byDoc,find,tile,button}
}
