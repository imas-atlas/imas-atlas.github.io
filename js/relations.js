'use strict';
// Each event is a single piece of evidence. Intersections never join different performances of the same title.
function createRelations(api,stories){
 const {name,filterIds,docs,fullName,trigger,songButton,isFull}=api;
 const labels={all:'全部',notes:'人物手记',official:'官方设定',story:'剧情',fan:'社区与梗',cv:'声优互动',unit:'组合',disc:'共同录音',live:'Live 合唱',game:'游戏曲目',other:'其他分组'};
 const hues={official:'#1977d9',story:'#7752c6',fan:'#b54378',cv:'#977022',unit:'#088777',disc:'#d05066',game:'#4166b9',live:'#9344c2',other:'#536982'};
 // Notes and their underlying events are separate. An article may discuss a subset
 // of a cast, but the recording itself always comes from its complete, credited row.
 const records=new Map(),refKey=(code,no)=>JSON.stringify([code,no]);
 for(const d of docs)for(const t of d.records){
  if(t.partial||!t.ids.length)continue;
  const k=refKey(t.code||t.url,t.no);
  if(!records.has(k))records.set(k,[]);
  records.get(k).push({d,t})
 }
 const creditedRows=v=>(v.recordings||[]).map(pair=>records.get(refKey(...pair))?.find(({t})=>v.ids.every(i=>t.ids.includes(i)))).filter(Boolean);
 const annotation=v=>v.recordings?'同版录音':v.evidence||(v.unit!=null?'组合资料':'');
 const indexes=new Map(),manual=new Map(),uniq=a=>[...new Set(a)];
 const esc=safe, known=i=>people.has(i),valid=a=>uniq(a.filter(known)).slice(0,6);
 const type=t=>t==='game'?'游戏可选':'游戏署名';
 const links=(url,s)=>/^https?:\/\//.test(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(s)} ${icon('out',12)}</a>`:esc(s);
 function add(m,e){
  if(e.ids.length<2)return;
  for(const i of e.ids){
   if(!m.has(i))m.set(i,[]);
   m.get(i).push(e)
  }
 }
 stories.forEach((v,n)=>{
  const rows=creditedRows(v);
  add(manual,{kind:v.kind,ids:v.ids,v,n,size:rows.length?Math.max(...rows.map(({t})=>t.ids.length+t.guests.length)):v.ids.length})
 });
 function index(){
  if(indexes.size)return;
  for(const [i,a] of manual)indexes.set(i,a.slice());
  for(const g of units){
   const kind=['组合','衍生组合','过往组合'].includes(g.kind)?'unit':'other';
   add(indexes,{kind,ids:uniq(g.members.filter(known)),size:groupSize(g),g});
  }
  const performed=new Set();
  for(const d of docs){
   const seen=new Set();
   for(const t of [...d.records,...d.games]){
    if(t.partial||t.ids.length<2)continue;
    const kind=['game','gamecast'].includes(t.type)?'game':'disc';
    const key=JSON.stringify([t.code||t.url||t.album,t.no,t.type,t.title,[...t.ids].sort(),[...t.guests].sort()]);
    if(seen.has(key))continue;
    seen.add(key);
    add(indexes,{kind,ids:uniq(t.ids.filter(known)),size:t.ids.length+t.guests.length,d,t,day:t.date});
   }
   for(const {r,s,j} of d.live){
    const token=s.id+'#'+j;
    if(r[5]||r[2].length<2||performed.has(token))continue;
    performed.add(token);
    const external=r.external?(s.externalCount?.[r[0]]??Infinity):0;
    add(indexes,{kind:'live',ids:uniq(r[2].filter(known)),size:r[2].length+external,d,r,s,j,day:s.d,full:isFull(r,s)});
   }
  }
 }
 const fresh=()=>({ids:[],filter:'all',small:false,cross:false,metric:'mix',offset:0,limit:6});
 let state=fresh(),past=[],qz=null,observer;
 const twins=[10009,10010];
 const topics=Object.keys(labels);
 const matchesKind=(e,k)=>k==='all'||(k==='notes'?!!e.v:k===e.kind);
 const tagColor=k=>`style="--rtype:${hues[k]}"`;
 const stamp=(k,t=labels[k])=>`<span class="rn-tag" ${tagColor(k)}>${esc(t)}</span>`;
 const btn=(act,s,x='',cls='',a='')=>`<button type="button" data-rel="${act}" data-v="${esc(x)}" class="${cls}" ${a}>${s}</button>`;
 const face=i=>picture(people.get(i),'small',people.get(i).art,1,false);
 const portrait=i=>`<button data-id="${i}" class="rn-person">${face(i)}${esc(name(i))}</button>`;
 const dots=ids=>`<div class="rn-members">${ids.map(portrait).join('')}</div>`;
 const hint=(s,c='')=>`<p class="rn-hint ${c}">${s}</p>`;
 const sits=(e,x)=>!x.small||!e.size||(!e.full&&e.size<=10);
 const linkable=e=>!(e.v&&annotation(e.v))&&e.kind!=='fan'&&e.kind!=='cv'&&e.kind!=='other'&&e.t?.type!=='game';
 const grade=e=>e.v?.kin?-2:e.g&&coreEnsemble(e.g)?-1:e.v&&annotation(e.v)?9:['official','story','unit','disc','live','game','other','fan','cv'].indexOf(e.kind);
 const cost=e=>grade(e)*6+Math.min(100,e.size||e.ids.length)+(e.full?45:0)+(e.t?.type==='game'?40:0);
 const byEvidence=(a,b)=>cost(a)-cost(b)||(b.day||'').localeCompare(a.day||'');
 const byNewest=(a,b)=>(b.day||'').localeCompare(a.day||'')||byEvidence(a,b);
 function shared(ids,x=state){
  index();
  if(!ids.length)return [];
  const shortest=ids.map(i=>indexes.get(i)||[]).sort((a,b)=>a.length-b.length)[0];
  return shortest.filter(e=>sits(e,x)&&ids.every(i=>e.ids.includes(i)));
 }
 // Depth-first ranking would favour long detours. Expand all vertices at the same depth together.
 function route(a,b,x=state){
  if(a===b)return [];
  const paths=new Map([[a,[]]]),used=new Set();
  let level=[a];
  while(level.length){
   const next=new Map();
   for(const u of level){
    for(const e of indexes.get(u)||[]){
     if(used.has(e)||!linkable(e)||!sits(e,x))continue;
     used.add(e);
     for(const v of e.ids){
      if(paths.has(v))continue;
      const score=cost(e)+paths.get(u).reduce((s,h)=>s+cost(h.e),0);
      if(!next.has(v)||score<next.get(v).score)next.set(v,{u,e,score});
     }
    }
   }
   level=[...next.keys()].sort((i,j)=>next.get(i).score-next.get(j).score);
   for(const v of level){
    const {u,e}=next.get(v);
    paths.set(v,[...paths.get(u),{a:u,b:v,e}]);
    if(v===b)return paths.get(v);
   }
  }
  return null
 }
 const countTitle=rows=>new Set(rows.map(e=>e.d.key)).size;
 // A write-up about a unit, a concert, a recording or a selectable game cast
 // never adds a second edge. Neither fandom commentary nor cast interviews
 // are evidence about a fictional relationship. All remain filterable.
 function evidence(e){
  if(e.v){
   if(annotation(e.v)||['fan','cv'].includes(e.kind))return null;
   const key=e.v.fact||JSON.stringify([e.v.url,e.v.title]);
   return [key,e.v.kin?40:(e.kind==='official'?12:8)/Math.max(1,e.ids.length-1)]
  }
  if(e.g)return ['group:'+e.g.uid,coreEnsemble(e.g)?32:e.kind==='unit'?8:1];
  if(e.t?.type==='game')return null;
  const key=e.r?['live',e.s.id,e.j]:[e.kind,e.d.key,e.t.title,e.t.type,[...e.t.ids].sort(),[...e.t.guests].sort()];
  return [JSON.stringify(key),e.full||!Number.isFinite(e.size) ? .02 : 1/(e.size-1)]
 }
 function partners(id,events,x=state){
  const set=new Map();
  for(const e of events){
   const fact=evidence(e);
   for(const i of e.ids)if(i!==id){
    if(!set.has(i))set.set(i,{i,items:[],weights:new Map()});
    const p=set.get(i);
    p.items.push(e);
    if(fact)p.weights.set(fact[0],Math.max(fact[1],p.weights.get(fact[0])||0))
   }
  }
  for(const p of set.values()){
   const {items}=p;
   p.top=items.reduce((a,b)=>byEvidence(a,b)<=0?a:b);
   p.unit=items.filter(e=>e.kind==='unit').length;
   p.disc=countTitle(items.filter(e=>e.kind==='disc'));
   p.live=items.filter(e=>e.kind==='live').length;
   p.facts=items.filter(e=>e.v).length;
   p.days=items.filter(e=>e.day&&['disc','live'].includes(e.kind)).map(e=>e.day).sort();
   p.cross=people.get(p.i).b!==people.get(id).b;
   p.weight=[...p.weights.values()].reduce((a,b)=>a+b,0);
   p.mix=p.weight;
   delete p.weights
  }
  return [...set.values()].filter(p=>p[x.metric]>0||x.metric==='mix'&&x.filter!=='all').sort((a,b)=>(x.cross?+b.cross-+a.cross:0)||b[x.metric]-a[x.metric]||b.mix-a.mix||a.i-b.i)
 }
 function snapshot(){
  return {state:{...state},past:past.slice(-40),view:$('.rn-window')?.view?.()}
 }
 let view=null;
 // A previous link to the Kohaku/Shika note carried three other performers.
 // Only that pinned article changes focus. A five-person query still searches
 // all five people and the evidence index retains the full recording.
 function restoreNote(s){
  const v=stories[s.note];
  if(!v||v.spoiler)return;
  if(s.ids.join()==='30017,50005,50006,70009,70007'&&v.ids.join()==='70009,70007'&&
     v.recordings?.some(([code,no])=>code==='COCX-41738'&&+no===4))s.ids=v.ids.slice();
  if(v.ids.join()!==s.ids.join())delete s.note
 }
 function restoreSnapshot(s){
  if(!s?.state)return;
  state={...fresh(),...s.state};restoreNote(state);past=s.past.map(item=>({...item}));past.forEach(restoreNote);view=s.view||null;
 }
 function hash(){
  const flags=[state.small&&'small',state.cross&&'cross',state.metric!=='mix'&&'by-'+state.metric,state.offset&&'at-'+state.offset,state.note!=null&&'note-'+state.note,state.empty&&'empty'].filter(Boolean);
  return '#relations/'+state.ids.join(',')+(state.filter!=='all'||flags.length?'/'+[state.filter,...flags].join('+'):'')
 }
 function restore(s){
  const [,list='',opts='']=s.split('/'),[f,...flags]=opts.split('+');
  state={...fresh(),ids:valid(list.split(',').map(Number)),filter:topics.includes(f)?f:'all',small:flags.includes('small'),cross:flags.includes('cross')};past=[];
  const m=flags.find(f=>/^by-(unit|disc|live)$/.test(f))?.slice(3);
  if(m&&['all',m].includes(state.filter))state.metric=m;
  state.offset=Math.floor((Number(flags.find(f=>/^at-\d{1,5}$/.test(f))?.slice(3))||0)/6)*6;
  const note=flags.find(f=>/^note-\d{1,5}$/.test(f))?.slice(5);
  if(note!=null&&stories[note]&&!stories[note].spoiler){state.note=+note;restoreNote(state)}
  state.empty=!state.ids.length&&flags.includes('empty');
 }
 function change(ids,k='all',push=true,inherit=false){
  if(push){
   window.NaviHistory?.push('rel');
   past.push({...state,y:window.scrollY,view:$('.rn-window')?.view?.()});if(past.length>40)past.shift()
  }
  state={...fresh(),ids:valid(ids),filter:k,small:inherit&&state.small,cross:inherit&&state.cross,empty:!ids.length};
  kw=search.value='';
 }
 function story(e,omit=[]){
  const {v}=e,ids=v.ids.filter(i=>!omit.includes(i));
  const info=annotation(v);
  const linked=creditedRows(v).map(({d,t})=>{
   const credited=[...t.ids.map(name),...t.guests];
   return `<details><summary>${esc(t.title)} · ${credited.length} 人完整署名</summary><p>${credited.map(esc).join('、')}</p>${songButton(d.key,'看这个版本 '+icon('next',13),'rn-link',t)}</details>`
  }).join('');
  const copy=`<strong>${esc(v.title)}</strong><p>${Guide.annotate(v.body)}</p>${linked}<div class="rn-refs">${links(v.url,v.source)}${(v.extra||[]).map(([a,b])=>links(b,a)).join('')}</div>`;
  const who=ids.length?dots(ids):'';
  return `<article class="rn-story" ${tagColor(e.kind)}><div class="rn-line">${stamp(e.kind,info||(e.kind==='fan'?(/同人|配对|CP | CP|恋爱联想/.test(v.title+v.body)?'同人解读':/舞蹈配队|舞台风格/.test(v.title+v.body)?'玩家解读':'社区梗与称呼'):labels[e.kind]))}${who}${ids.length>0&&v.ids.length>1?btn('select','看交集 '+icon('arr',13),v.ids,'rn-link'):''}</div>${v.spoiler?`<details><summary>含剧情透露，点开阅读 ${icon('down',13)}</summary>${copy}</details>`:copy}</article>`
 }
 function profile(i){
  const a=[...(manual.get(i)||[])].sort((a,b)=>grade(a)-grade(b)||a.ids.length-b.ids.length);
  return `<div class="rn-panel">${btn('select',icon('network',18)+' 以'+esc(name(i))+'为中心探索关系 '+icon('arr',16),i,'rn-main')}${a.length?a.map(e=>story(e,[i])).join(''):hint('人物故事还在考据中，可以先从组合、录音和演出看看有过哪些合作。')}</div>`
 }
 function sourceCard(e,ids){
  if(e.v)return story(e,ids);
  const {g,d,s,r,t,j,kind}=e;
  if(g)return `<article class="rn-story"><div class="rn-line">${stamp(kind,g.kind)}<strong>${esc(tag(g))}</strong></div><p>${Guide.annotate(g.intro)}</p>${dots(e.ids.filter(i=>!ids.includes(i)))}<div class="rn-refs">${links(g.url,bandLabel(g)+' · 出处')}<button class="rn-link" data-unit="${g.id}">看成员 ${icon('next',13)}</button></div></article>`;
  const title=r?r[1]:t.title,details=r?`${esc(s.d)} · ${esc(fullName(s))} ${esc(s.day)} · ${esc(r[0])}${e.full?' · 全员':''}${r[2].some(i=>s.pre?.includes(i))?' · 含预录':''}`:esc([t.date,t.album,t.code,t.no?'#'+t.no:''].filter(Boolean).join(' · '));
  const credited=r?r[2]:t.ids,roster=credited.map(i=>known(i)?`<button class="rn-link" data-id="${i}">${esc(name(i))}</button>`:esc(name(i))).concat((t?.guests||[]).map(esc));
  const joint=credited.includes(-1);
  return `<article class="rn-story"><div class="rn-line">${stamp(kind,kind==='game'?type(t.type):labels[kind])}<strong>${esc(title)}</strong></div><p>${details}</p>
   <details><summary>${roster.length} ${joint?'项署名':'人名单'} ${icon('down',13)}</summary><p>${roster.join('、')}</p>${joint?hint('双海姐妹联合署名，未分列个人。')+dots(twins):''}${r?.external?hint('共同出演 · '+esc(r.external)):''}</details>
   <div class="rn-refs">${songButton(d.key,'歌曲与版本 '+icon('next',13),'rn-link',r?{r,s,j}:t)}${r?trigger(s,'看本场曲序 '+icon('next',13),j,'rn-link'):links(t.url,kind==='game'?'游戏出处':'发行出处')}</div></article>`;
 }
 function pathList(ids){
  if(ids.length<2)return '';
  return `<section class="rn-box rn-path"><h2>最短路径</h2>${hint('从第一位出发。每一步都有资料可查，间接路径不能证明两人认识。')}
  ${ids.slice(1).map(i=>{
    const r=route(ids[0],i);
    if(!r)return `<div class="rn-steps">${portrait(ids[0])} 暂无可核实的路径 ${portrait(i)}</div>`;
    return `<div class="rn-steps">${portrait(ids[0])}${r.map(({a,b,e})=>btn('edge',`<small>${labels[e.kind]}</small>${esc(e.v?(e.v.spoiler?'展开查看剧情':e.v.title):e.g?tag(e.g):e.d.name)}`,[a,b,e.kind],'rn-hop')+icon('arr',14)+portrait(b)).join('')}</div>`
   }).join('')}</section>`;
 }
 const toggle=(k,s,on,act='filter')=>btn(act,s,k,'rn-flag','aria-pressed="'+on+'"');
 function picker(){
  const {ids}=state;
  const selected=ids.map(i=>`<div class="rn-pick">${portrait(i)}${btn('remove',icon('x',14),i,'','aria-label="移除'+esc(name(i))+'"')}</div>`).join('');
  return `<section class="rn-box rn-pickbox">
   <div class="rn-line">${selected}${ids.length<6?`<div class="rn-input">${icon('search',18)}<input id="rn-search" aria-label="添加人物" type="search" autocomplete="off" placeholder="${ids.length?'再加一位，查共同关系':'搜人物名、别称或声优'}"><div id="rn-options" hidden></div></div>`:hint('已选 6 人')}${ids.length>1?btn('only','只看第一位',ids[0],'rn-link'):''}</div>
   <div class="rn-short"><small>选择一位查看伙伴，添加多位可对照共同录音、同台和人物手记。</small></div>
  </section>`
 }
 function header(){
  return `<div class="rn-head"><div>${past.length||api.hasReturn()?btn('back',icon('back',15)+' 返回','','rn-link'):''}<h1>关系探索</h1>${btn('help','？','','rn-help','aria-label="关系探索使用说明"')}</div><div class="rn-actions">${btn('person',icon('shuffle',16)+' 随机偶像','','rn-light')}${btn('random',icon('book',16)+' 随机读手记','','rn-light')}</div></div>`
 }
 function lookup(q){
  const term=searchNorm(q);
  const found=filterIds(term),hits=found.filter(known);
  // ARMooo has a translated name containing the family name. Don't add
  // Ritsuko to a query specifically asking for the Futami sisters.
  const candidates=found.includes(-1)?twins:term?uniq([...hits,...idols.filter(p=>searchNorm(aliases[p.i]).includes(term)||belongs(p).some(g=>groupMatch(g,term))).map(p=>p.i)]):[...favs].filter(known);
  const entries=term?stories.filter(v=>searchNorm([v.title,v.spoiler?'':v.body,v.ids.map(name)].join(' ')).includes(term)):[];
  return [candidates,entries]
 }
 function results(q){
  const [a,v]=lookup(q);
  return Directory.resultsFor(q)+`<div class="rn-box rn-found"><h2>找到 ${a.length} 位偶像 · ${v.length} 条手记</h2>${hint('点头像切换中心，点加号加入当前查询。')}<div class="rn-results">${a.slice(0,48).map(i=>`<div>${btn('only',face(i)+esc(name(i)),i,'rn-person')}${state.ids.includes(i)||state.ids.length>=6?'':btn('add','＋',i,'rn-light','aria-label="加入'+esc(name(i))+'"')}</div>`).join('')}</div>${a.length>48?hint('先显示前 48 位，请缩小搜索范围。'):''}${v.map(z=>story({kind:z.kind,v:z})).join('')||(!a.length?hint('可以试试日文名、罗马字、声优或关键词。'):'')}</div>`;
 }
 function suggestions(input){
  const box=$('#rn-options');
  if(!box)return;
  const [a,v]=lookup(input.value);
  const family=Object.entries(window.imasSiteFinder?.families||{}).find(([n])=>searchNorm(n)===searchNorm(input.value))?.[1];
  const together=family?btn('select','一起查看 · '+esc(family.map(name).join('、')),family):'';
  const found=a.filter(i=>!state.ids.includes(i)).slice(0,10);
  if(!input.value&&!found.length){box.hidden=true;box.innerHTML='';return}
  box.innerHTML=`${together}${input.value?'':hint('我的收藏')}${found.map(i=>btn('add',face(i)+`<span>${esc(name(i))}<small>${brands[people.get(i).b][0]} · ${esc(people.get(i).jp)}</small></span>＋`,i)).join('')}${v.slice(0,4).map(z=>btn('select',stamp(z.kind)+esc(z.spoiler?z.ids.map(name).join(' × '):z.title),z.ids)).join('')}${!together&&!found.length&&!v.length?hint('找不到其他人物，请换个名字试试。'):''}`;
  box.hidden=false
 }
 function atlas(ids,rows,rank){
  const many=ids.length>1,chunk=6;
  const around=many?ids.map(i=>({i})):rank.slice(state.offset,state.offset+chunk);
  const layers=around.map(({i,top},n)=>{
   const k=top?.kind,sub=top?((top.v&&annotation(top.v))||top.v?.label|| (top.kind==='unit'?(top.g.series==='PJ: REFRAC7IONS'?'PJ7 重组':tag(top.g)):top.kind==='game'?type(top.t.type):labels[k])):brands[people.get(i).b][0];
   const tone=hues[k]||mark(people.get(i).b);
   return `<div class="rn-sat" style="--rtype:${tone}">${btn(many?'only':'pair',face(i)+`<b>${esc(name(i))}</b><span>${esc(sub)}</span>`,i,'rn-node','title="'+esc(name(i)+' · '+sub)+'"')}`+'</div>'
  }).join('');
  const who=people.get(ids[0]);
  const core=many?`<div class="rn-center rn-count"><b>${rows.length}</b><small>${ids.length} 人交集</small></div>`:`<button data-id="${who.i}" class="rn-center" style="--co:${who.color||mark(who.b)}">${face(who.i)}<b>${esc(who.cn)}</b><small>${brands[who.b][0]}</small></button>`;
  return `<div class="rn-map rn-box">
   <div class="rn-top"><b>${many?'共同关系':esc(name(ids[0]))+'的关系图'}</b><div>${btn('zoom','−','out','','aria-label="缩小"')}${btn('zoom','复位','home')}${btn('zoom','＋','in','','aria-label="放大"')}</div></div>
   <div class="rn-window" role="group" aria-label="人物关系图，可拖动画布"><div class="rn-stage">
   <svg class="rn-lines" aria-hidden="true" width="100%" height="100%"></svg>${core}${layers}
   </div></div>
   <div class="rn-foot">${hint(many?'点头像切换中心 · 拖动可平移':!rank.length?'当前筛选下没有伙伴': '点外围头像看交集 · 拖动可平移')}${!many&&rank.length>chunk?btn('cycle','换一批 '+icon('shuffle',15),'','rn-link'):''}</div>
  </div>`;
 }
 function mapWire(){
  const win=$('.rn-window'),plane=$('.rn-stage');
  if(!win)return;
  const svg=win.querySelector('.rn-lines'),nodes=[...win.querySelectorAll('.rn-sat')],n=nodes.length;
  let z=1,dx=0,dy=0;
  function position(){
   const w=win.clientWidth,h=win.clientHeight,cx=w/2,cy=h/2;
   const rx=Math.min(w*.37,cx-(w<380?48:60)),ry=cy-(w<380?54:64);
   let draw=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="#9bbde2" stroke-dasharray="3 7" fill="none"/><ellipse cx="${cx}" cy="${cy}" rx="${rx*.67}" ry="${ry*.67}" stroke="#afd2ef" opacity=".55" fill="none"/>`;
   const angles={1:[0],2:[180,0],3:[-90,30,150],4:[-135,-45,45,135],5:[-90,-18,54,126,198],6:[-120,-60,0,60,120,180]};
   nodes.forEach((el,j)=>{
    const a=(angles[n][j])*Math.PI/180;
    const x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;
    el.style.left=x+'px';el.style.top=y+'px';
    const hue=el.style.getPropertyValue('--rtype');
    draw+=`<path d="M${cx} ${cy} L${x} ${y}" stroke="${hue}" stroke-width="1.7" opacity=".46" ${state.ids.length>1&&win.querySelector('.rn-count b')?.textContent==='0'?'stroke-dasharray="3 6"':''}/><circle cx="${cx*.43+x*.57}" cy="${cy*.43+y*.57}" r="3.5" stroke="white" stroke-width="1.5" fill="${hue}"/>`;
   });
   svg.innerHTML=draw;
  }
  position();
  if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(position);observer.observe(win)}
  const transform=()=>{
   const clamp=(x,h)=>Math.max(-h,Math.min(x,h));
   dx=clamp(dx,win.clientWidth*z*.52);dy=clamp(dy,win.clientHeight*z*.52);
   plane.style.transform=`translate(${dx}px,${dy}px) scale(${z})`;
  };
  win.view=()=>({z,dx,dy});
  if(view){({z,dx,dy}=view);view=null;transform()}
  win.zoom=action=>{if(action==='home'){dx=dy=0;z=1}else z=Math.max(.65,Math.min(2.4,z*(action==='in'?1.18:1/1.18)));transform()};
  const points=new Map();
  let last,drag=false,distance=0;
  const geom=()=>{
   const [[x,y],[u,v]=[x,y]]=[...points.values()];
   return [(x+u)/2,(y+v)/2,Math.hypot(x-u,y-v)]
  };
  win.onpointerdown=e=>{
   if(e.button!==0)return;
   if(!points.size){drag=false;distance=0}
   points.set(e.pointerId,[e.clientX,e.clientY]);last=geom();
  };
  win.onpointermove=e=>{
   if(!points.has(e.pointerId))return;
   points.set(e.pointerId,[e.clientX,e.clientY]);
   const now=geom(),ax=now[0]-last[0],ay=now[1]-last[1];
   distance+=Math.hypot(ax,ay);
   if(distance>6||points.size>1){
    drag=true;win.setPointerCapture(e.pointerId);
    if(now[2]&&last[2])z=Math.max(.65,Math.min(2.4,z*now[2]/last[2]));
    dx+=ax;dy+=ay;transform()
   }
   last=now
  };
  function finish(e){points.delete(e.pointerId);if(points.size)last=geom()}
  win.onpointerup=win.onpointercancel=finish;
  win.onpointerleave=e=>{if(!win.hasPointerCapture(e.pointerId))finish(e)};
  win.addEventListener('click',e=>{if(drag&&e.detail){e.preventDefault();e.stopPropagation()}},true);
  win.onwheel=e=>{if(!e.ctrlKey)return;e.preventDefault();win.zoom(e.deltaY<0?'in':'out')}
 }
 function summary(events,ids){
  const cats=Object.fromEntries(topics.map(k=>[k,events.filter(e=>e.kind===k)]));
  const tracks=countTitle(cats.disc),live=cats.live.length;
  let message='';
  if(ids.length>1&&tracks&&!live){
   const rec=cats.disc[0];
   const title=tracks===1?'《'+esc(rec.d.name)+'》':'共 '+tracks+' 首歌';
   const size=tracks===1&&cats.disc.length===1&&rec.size?'（'+rec.size+' 人版）':'';
   message=hint(title+size+'有共同录音。'+(state.small?'当前筛选下':'已收录的演出中')+'暂未查到这几位在同一首歌里合唱。','rn-notice')
  }
  if(ids.some(id=>twins.includes(id)))message+=hint('亚美与真美按个人署名统计。下田麻美的联合署名单列。<button class="rn-link" data-l="twins">查看联合演出</button>');
  if(state.small){
   const removed=shared(ids,{small:false}).filter(e=>matchesKind(e,state.filter)).length-events.filter(e=>matchesKind(e,state.filter)).length;
   if(removed>0)message+=btn('small','人数筛选已隐藏 '+removed+' 条记录 · 显示全部阵容 '+icon('next',14),'','rn-restore')
  }
  return `<div class="rn-totals">${[['unit','同组',cats.unit.length],['disc','录音曲目',tracks],['live','Live 合唱',live],['game','游戏曲目',countTitle(cats.game)]].map(([key,label,n])=>btn('filter',`<b>${n}</b>${label}`,key,'','aria-pressed="'+(state.filter===key)+'"')).join('')}</div>
   ${message}`;
 }
 const guide={disc:'按歌曲和完整阵容合并重复发行，人数包含来宾。',live:'同一场、同一曲才计入，待核阵容不计入。',game:'游戏可选表示能选择这些角色，不能据此认定一起录音。',cv:'下列经历属于配音演员本人。',fan:'来自玩家讨论与二次创作，不能作为设定依据。',other:'班级、学生会与通称单列，均不计入组合数。'};
 function showRows(events,rows,ids){
  const k=state.filter;
  const c=topics.filter(t=>t!=='all'&&(t===k||events.some(e=>matchesKind(e,t))));
  const left=rows.length-state.limit;
  const order=k==='all'||k==='notes'?rows.slice().sort((a,b)=>grade(a)-grade(b)||byNewest(a,b)):rows.slice().sort(byNewest);
  // Keep evidence types accessible even for a group with many story entries.
  const lead=k==='all'||k==='notes'?uniq(['official','unit','story','disc','live','game','other','fan','cv'].map(t=>order.find(e=>e.kind===t&&(!e.v||!annotation(e.v)))).filter(Boolean)):[];
  const selected=rows.find(e=>e.v&&e.n===state.note);
  const sorted=uniq([selected,...lead,...order].filter(Boolean));
  const count=k==='disc'?countTitle(rows)+' 首歌 · '+rows.length+' 条录音记录':k==='game'?countTitle(rows)+' 首歌 · '+rows.length+' 条游戏记录':k==='live'?rows.length+' 次合唱':rows.length+' 条';
  return `<section class="rn-box rn-notes" id="rn-notes"><div class="rn-line rn-title"><h2>${ids.length>1?'共同记录':'关系手记'}</h2><small>${count}</small></div>
   <div class="rn-tags">${['all',...c].map(t=>toggle(t,labels[t],t===k)).join('')}</div>
   ${guide[k]?hint(guide[k]):''}
   ${rows.length?sorted.slice(0,state.limit).map(e=>sourceCard(e,ids)).join(''):hint(k!=='all'?'这类资料暂未收录，换个类别看看。':state.small?'当前没有符合条件的记录。可以取消人数筛选，或看看间接路径。':ids.length>1?'暂未查到所有人都参与的记录，可以看看下方的最短路径。':'暂时没有可展示的记录。','rn-empty')}
   ${left>0?btn('more','再看 '+Math.min(left,10)+' 条 '+icon('down',15),'','rn-light rn-more'):''}
  </section>`
 }
 const metrics={mix:'综合',disc:'录音曲数',live:'Live 次数',unit:'同组数'};
 function partnerStats(p){
  const fields={unit:'同组 '+p.unit,disc:'录音 '+p.disc+' 曲',live:'Live '+p.live+' 次'};
  if(state.filter==='all')return Object.values(fields).join(' · ');
  return fields[state.filter]||labels[state.filter]+' '+p.items.length+' 条'
 }
 function ranking(rank){
  const m=state.metric;
  const start=state.offset;
  return `<section class="rn-box rn-ranking"><div class="rn-line rn-title"><h2>伙伴排行</h2><small>${rank.length} 人</small></div>
   <div class="rn-tags">${Object.entries(metrics).map(([k,s])=>toggle(k,s,k===m,'metric')).join('')}</div>
   ${state.filter!=='all'?hint('当前范围 · '+labels[state.filter]+'。选择其他指标会同步切换记录类型。'):''}
   ${rank.length?rank.slice(start,start+6).map((p,n)=>btn('pair',`<b>${start+n+1}</b>${face(p.i)}<span>${esc(name(p.i))} ${p.cross?stamp('other','跨企划'):''}<small>${partnerStats(p)}</small>${p.days.length?`<small>${p.days[0]}${p.days.at(-1)!==p.days[0]?' － '+p.days.at(-1):''}</small>`:''}</span>${icon('next',15)}`,p.i,'rn-rank')).join(''):hint('当前筛选下没有对应的伙伴。')}
   ${rank.length>6?`<div class="rn-pager">${btn('cycle',icon('back',15)+' 上一批','prev','rn-link')}${start/6+1} / ${Math.ceil(rank.length/6)}${btn('cycle','下一批 '+icon('next',15),'','rn-link')}</div>`:''}
   ${hint('日期取自本页筛选出的录音发行与 Live 记录，显示最早和最近的已知日期。综合排序优先展示亲属和核心队友，同一合作只计一次。')}</section>`
 }
 function recommended(){
  const ids=[...favs].filter(known);
  if(!ids.length)return '';
  const m=new Map();
  for(const i of ids){
   for(const p of partners(i,shared([i],{small:true}),fresh()).filter(p=>!favs.has(p.i)).slice(0,8)){
    const item=m.get(p.i)||{i:p.i,base:i,weight:0,top:p.top};
    item.weight+=p.weight;m.set(p.i,item)
   }
  }
  const rec=[...m.values()].sort((a,b)=>b.weight-a.weight).slice(0,4);
  return `<section class="rn-box rn-favs"><h2>从我的收藏出发</h2><div class="rn-line">${ids.slice(0,12).map(i=>btn('only',face(i)+esc(name(i)),i,'rn-person')).join('')}</div>
   ${rec.length?hint('这些伙伴也许值得认识，点开就能看交集。'):''}<div class="rn-line">${rec.map(({i,base,top})=>btn('select',face(i)+`<span>${esc(name(i))}<small>与${esc(name(base))} · ${labels[top.kind]}</small></span>`,[base,i],'rn-person')).join('')}</div></section>`;
 }
 let rankSize=0;
 function draw(){
  observer?.disconnect();index();
  if(!state.ids.length)state.empty=true;
  if(kw){$('#list').innerHTML=header()+results(kw);return}
  if(state.empty){
   const saved=[...favs].filter(known);
   $('#list').innerHTML=header()+picker()+`<section class="rn-box rn-found"><h2>${saved.length?'从我的收藏开始':'想从谁开始？'}</h2>${hint('可以搜索偶像姓名、别称或声优，也可以从图鉴中选择人物。')}<div class="rn-results">${saved.map(i=>btn('only',face(i)+'<span>'+esc(name(i))+'</span>',i,'rn-person')).join('')}</div><div class="rn-short">${[...Directory.primary,...Directory.more].map(b=>'<button data-atlas-brand="'+b+'">'+esc(brands[b][0])+'</button>').join('')}</div></section>`;
   return
  }
  const {filter,small,cross,ids}=state,events=shared(ids),rows=events.filter(e=>matchesKind(e,filter)),single=ids.length===1;
  const rank=single?partners(ids[0],rows):[];
  rankSize=rank.length;if(state.offset>=rankSize)state.offset=0;
  const graph=atlas(ids,rows,rank);
  const indirect=!single&&!events.length;
  const filters=`<div class="rn-options">${btn('small',icon(small?'check':'filter',14)+' 隐藏全员曲与超过 10 人的阵容','','rn-flag','aria-pressed="'+small+'"')}${single?toggle('cross','跨企划优先',cross,'cross'):''}${filter==='all'?'':btn('filter',labels[filter]+' '+icon('x',13),'all','rn-flag','aria-label="清除关系类型" aria-pressed="true"')}</div>`;
  $('#list').innerHTML=header()+picker()+filters+`<div class="rn-layout">
    <div class="rn-atlas ${single?'':'rn-multi'}">${graph}${summary(events,ids)}${single?Directory.related(ids[0]):''}<div class="rn-mobile-jump">${btn('jump',single?'伙伴排行':'最短路径',single?'.rn-ranking':'.rn-path','rn-link')}${btn('jump','查看记录 '+icon('down',14),'#rn-notes','rn-link')}</div></div>
    ${indirect?`<div class="rn-indirect">${showRows(events,rows,ids)}${pathList(ids)}</div>`:showRows(events,rows,ids)}
    <div class="rn-morebox">${single?ranking(rank):indirect?'':pathList(ids)}${recommended()}</div>
   </div>`;
  mapWire();
 }
 function help(){
  show(`<div class="about-body"><h2>读懂关系图</h2><p>从头像进入交集，再点任一头像就能换中心。最多选 6 人，只有同一条记录里出现了所有人，才算共同记录。图中标出当前排序的 6 位伙伴，线条颜色对应资料类型或所选企划。</p>
  <p>已收录 ${stories.length} 条人物手记，按官方设定、具体作品剧情、声优互动、社区说法分列。设定与剧情也会引用二手资料，点出处可以核对。只在某个故事或剧中剧成立的关系，请以该故事为限。</p>
  <p>组合含限定与衍生组合。录音曲数按曲名合并。版本按唱片编号、曲序和署名区分，重复发行不重复加权。Live 合唱按场次中的曲目统计，包含标注的预录和角色演出，待核名单除外。游戏可选不计录音。小阵容筛选保留最多 10 人，并隐藏 Live 全员曲。外部共同出演者计入人数，人数待核的合作不列入小阵容。</p>
  <p>最短路径按人物之间的步数计算，采用设定、剧情、组合、同版录音、Live 合唱和固定游戏阵容。排除粉丝解读、声优、其他分组与游戏可选名单。只跟随人数筛选，类型切换不影响找路。每一步都可点开。综合排序优先展示亲属和核心队友。介绍同一录音、演出或组合的手记可单独阅读，合作只按实际记录计分。玩家配队、游戏可选、社区与声优话题不影响综合分。随机偶像从人物名单抽取，随机读手记从无剧透手记中抽取。所有统计仅限本站已收录的资料。</p></div>`,'about')
 }
 function questionBank(){
  const bank=[
   [50005,50006,'谁是大崎甘奈的双胞胎姐姐？','甘奈是妹妹，甜花是姐姐。两人和桑山千雪一起在花组活动。'],
   [20042,20143,'在 Triad Primus 里，除了涩谷凛，神谷奈绪的另一位队友是谁？','Triad Primus 由涩谷凛、神谷奈绪、北条加莲组成。'],
   [10002,10005,'春香、美希和谁常被合称为本家的「信号机」？','这里的三人是天海春香、如月千早、星井美希。'],
   [60003,60002,'和藤田琴音、花海咲季同属 Re;IRIS 的是谁？','月村手毬和两人组成了 Re;IRIS。'],
   [50006,50008,'除甘奈之外，谁也和甜花同属 ALSTROEMERIA？','花组由大崎姐妹与桑山千雪组成。'],
   [30017,30020,'除了琴叶，谁也同时属于 TSV 和灼热少女？','TSV 的另外两位是所惠美、岛原埃琳娜。其中惠美也参加了灼热少女。'],
   [30017,30023,'哪位棒球迷也参加了琴叶挑战棒球的《Blooming Clover》第 4 卷广播剧？','剧场的棒球迷是永吉昴。'],
   [60001,60010,'谁是花海咲季的妹妹？','花海佑芽是咲季的妹妹。'],
   [10001,40004,'765 的律子和 315 的哪位偶像是亲戚？','秋月凉当年正是通过律子联系到了 876。'],
   [40001,40002,'谁是享介的双胞胎哥哥？','哥哥悠介和弟弟享介以前都是职业足球运动员。'],
   [40034,40015,'辉和薰吵起来时，队里谁常常负责劝架？','柏木翼常在两个队友之间调停。'],
   [20146,20083,'除岛村卯月之外，谁与本田未央同属 new generations？','渋谷凛、岛村卯月、本田未央是这组三人搭档。']
  ];
  // Exclusions belong to each question. Other members of a cited lineup
  // must never turn up as a second valid answer.
  const exclude=[[50008],[20083],[10011],[60001],[50005],[30012,30003,30008,30033],[30004,30037,30006],[],[],[],[40026],[20084]];
  const fixed=bank.map(([i,answer,title,why],n)=>({i,answer,title,why,b:people.get(i).b,exclude:[i,answer,...exclude[n]]}));
  // One template per credited group. Each lead gets a single entry in quizOptions.
  const teams=units.filter(g=>Directory.primary.includes(g.brand)&&g.kind==='组合'&&g.members.length>=2&&g.members.length<=5&&
    !g.guests?.length&&g.members.every(i=>known(i)&&people.get(i).b===g.brand)&&g.url);
  return [...fixed,...teams.map(g=>({b:g.brand,g,exclude:g.members}))]
 }
 const bank=questionBank();
 function quizOptions(brand,used){
  const choices=new Map();
  for(const item of bank){
   if(item.b!==brand||item.exclude.some(id=>used.has(id)))continue;
   for(const lead of item.g?.members||[item.i]){
    if(!choices.has(lead))choices.set(lead,[]);
    choices.get(lead).push(item)
   }
  }
  return choices
 }
 function questions(){
  const result=[],used=new Set();
  for(const b of shuffle(Directory.primary)){
   // Sample each eligible lead once, irrespective of their number of
   // groups or hand-written questions. Keep all original facts available.
   const choices=quizOptions(b,used);
   const i=shuffle([...choices.keys()])[0];
   if(i===undefined)continue;
   let {g,answer,title,why,exclude}=shuffle(choices.get(i))[0];
   if(g){
    answer=shuffle(g.members.filter(id=>id!==i))[0];
    title='哪一位也和'+name(i)+'同属「'+g.name+'」？';
    why='「'+g.name+'」的成员是'+g.members.map(name).join('、')+'。'
   }
   const others=idols.filter(p=>p.b===people.get(answer).b&&!exclude.includes(p.i)&&!used.has(p.i));
   if(others.length<3)continue;
   const options=shuffle([answer,...shuffle(others).slice(0,3).map(p=>p.i)]);
   result.push({i,answer,title,why,options,source:g?.url});
   [i,...options].forEach(i=>used.add(i));
   if(result.length===5)break
  }
  return result
 }
 function challenge(){
  const item=qz.items[qz.n];
  if(!item)return show(`<div class="about-body rn-game"><h2>答对了 ${qz.score} / 5 题</h2>${hint('点开配对，回顾这组人物的交集。')}${qz.items.map(q=>btn('select',face(q.i)+esc(name(q.i))+' × '+face(q.answer)+esc(name(q.answer)),[q.i,q.answer],'rn-person')).join('')}${btn('quiz','再来一轮','','rn-main')}</div>`,'about');
  const {i,answer,title,why,options,pick}=item;
  show(`<div class="about-body rn-game"><small>猜关系　${qz.n+1} / 5</small><h2>${face(i)}${esc(title)}</h2><div>${options.map(p=>btn('answer',face(p)+esc(name(p)),p,'rn-answer '+(pick===undefined?'':p===answer?'right':p===pick?'wrong':''),pick!==undefined?'disabled':'')).join('')}</div>${pick===undefined?'':`<p><b>${pick===answer?'答对了！':'答案是'+esc(name(answer))+'。'}</b>${esc(why)}</p>${item.source?'<p class=rn-refs>'+links(item.source,'查看组合资料')+'</p>':''}${btn('next',qz.n===4?'查看结果':'下一题','','rn-main')}`}</div>`,'about')
 }
 function act(d,el){
  const {rel:a,v:x}=d,ids=state.ids;
  const parsed=x.split(',');
  let anchor='',returnY;
  if(a==='jump')return $(x)?.scrollIntoView({block:'start'});
  if(a==='help')return help();
  if(a==='quiz'){qz={items:questions(),n:0,score:0};challenge();return}
  if(a==='answer'){
   const q=qz.items[qz.n];if(!q||!q.options.includes(+x)||q.pick!==undefined)return;
   q.pick=+x;if(q.answer===+x)qz.score++;challenge();return
  }
  if(a==='next'){qz.n++;challenge();return}
  if(a==='zoom')return $('.rn-window')?.zoom(x);
  if(a==='back'){
   if(window.NaviHistory?.back('rel'))return;
   if(!past.length)return api.goUp();
   const prev=past.pop();({y:returnY,view,...state}=prev);kw=search.value=''
  }else if(a==='select'||a==='only'||a==='edge'){
   const fromProfile=modal.open&&dmode==='detail',originKw=kw;
   if(modal.open&&!fromProfile)hide();
   const outside=page!=='relations';
   if(outside)past=[];
   change(parsed.map(Number),a==='edge'?parsed[2]:a==='only'&&!outside&&!kw?state.filter:'all',!outside,!outside&&a!=='select');
   if(outside){kw=originKw;return api.run('relations')}
   if(fromProfile)hide();
   if(a==='edge')anchor='#rn-notes';
  }else if(a==='person'){
   const pool=idols.filter(p=>!ids.includes(p.i));
   if(pool.length)change([pool[Math.floor(Math.random()*pool.length)].i])
  }else if(a==='random'){
   const z=shuffle(stories).find(v=>v.ids.join()!==ids.join()&&!v.spoiler&&v.ids.length<=6);
   if(z){change(z.ids,z.kind);state.note=stories.indexOf(z);anchor='#rn-notes'}
  }else if(a==='add')change([...ids,+x],state.filter,true,true);
  else if(a==='remove'){
   change(ids.filter(i=>i!==+x),ids.length>1?state.filter:'all',true,ids.length>1);
   if(ids.length===1){all();$('#rn-search').focus();return}
  }else if(a==='pair')change([ids[0],+x],state.filter,true,true);
  else if(a==='small'||a==='cross'){
   state[a]=!state[a];state.offset=0;state.limit=6
  }else if(a==='cycle'){
   const pages=Math.ceil(rankSize/6);
   if(!pages)return;
   state.offset=(state.offset/6+pages+(x==='prev'?-1:1))%pages*6;anchor=el.closest('.rn-ranking')?'.rn-ranking':'.rn-map'
  }else if(a==='filter'){
   state.filter=state.filter===x?'all':x;state.offset=0;state.limit=6;state.metric='mix';anchor='#rn-notes'
  }else if(a==='metric'){
   if(x!=='mix'&&state.filter!=='all'&&state.filter!==x){state.filter=x;state.limit=6}
   state.metric=x;state.offset=0;anchor='.rn-ranking'
  }else if(a==='more'){state.limit+=10;anchor='keep'}
  else return;
  const scrollY=window.scrollY,oldTop=anchor&&anchor!=='keep'?$(anchor)?.getBoundingClientRect().top:null;
  const expanded=anchor==='keep'?[...document.querySelectorAll('.rn-notes details')].map(e=>e.open):[];
  all();
  if(expanded.length)document.querySelectorAll('.rn-notes details').forEach((d,i)=>d.open=!!expanded[i]);
  if(returnY!=null)window.scrollTo(0,returnY);
  else if(!anchor)pageTop();
  else if(anchor==='keep')window.scrollTo(0,scrollY);
  else if(a==='edge'||a==='filter'&&window.innerWidth<=860)$(anchor)?.scrollIntoView({block:'start'});
  else if(oldTop!=null)window.scrollTo(0,Math.max(0,scrollY+$(anchor).getBoundingClientRect().top-oldTop))
 }
 function init(){
  document.addEventListener('input',e=>{if(e.target.id==='rn-search')suggestions(e.target)});
  document.addEventListener('focusin',e=>{
   if(e.target.id==='rn-search')suggestions(e.target);
   else if(!e.target.closest('.rn-input')&&$('#rn-options'))$('#rn-options').hidden=true
  });
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.rn-input')&&$('#rn-options'))$('#rn-options').hidden=true});
  document.addEventListener('keydown',e=>{
   if(page!=='relations'||modal.open||e.isComposing)return;
   if(e.key==='Escape'&&$('#rn-options')&&!$('#rn-options').hidden){$('#rn-options').hidden=true;$('#rn-search').focus();$('#rn-options').hidden=true;return}
   if(e.target.id==='rn-search'){
    if(e.key==='Enter'||e.key==='ArrowDown'){
     e.preventDefault();const first=$('#rn-options button');if(e.key==='Enter')first?.click();else first?.focus()
    }
   }else if(e.target.closest('#rn-options')&&['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();(e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling?.matches('button')?e.target.previousElementSibling:$('#rn-search'))?.focus()
   }
  })
 }
 return {draw,init,restore,snapshot,restoreSnapshot,hash,profile,act,leave:()=>observer?.disconnect()}
}
