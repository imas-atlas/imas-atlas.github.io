'use strict';
// Query expansions are search hints only. Never use a meme to infer a singer.
window.AtlasLookup=(()=>{
 const phrases={60003:['suki薯条','薯条梗','薯ki薯条','suki薯条梗'],60002:['手毬炸猪排','手球炸猪排','炸猪排事件'],50005:['甘奈pl','甘奈对p','甘奈对pl','甘奈plove'],30017:['剧场禁止打棒球','琴叶棒球']};
 // The historical 'terms' field mixes names, works, community terms and
 // places. Only reviewed name spellings may identify a singer.
 const spellings=new Set([
  'Asselin Beelzebuth II','Asuran','Aslan','Ikaruga Ruka','Luca Ikaruga','Eto Misaki','なーちゃん','奈酱',
  'oosaki amana','oosaki tenka','Shiomi Shuko','Shijo Takane','じゅーご','藤田言音','Hoshi Shoko','ちゃんみお',
  'Yang Feifei','Yao Feifei','梦梦','梦见莉亚梦','Roco','Handa Michiko','Michiko Handa','Roco Handa',
  '日高あい','爱酱','愛ちゃん','ELLIE','エリー','TomoriManaka','灯里愛夏','爱夏','KamizuruCosmo','Kosumo',
  'こすも','こすみん','Sara Letora Oliveira Utagawa','UtagawaLetora','雅楽川れとら','雅樂川れとら',
  '蕾托拉','蕾特拉','雷托拉','サラ・レトラ・オリヴェイラ・雅楽川','Letora','レオン','れおん','Reon',
  'シイカ','シーカ','Shiika','Shiika Kuroi','黒井詩花','黑井诗花','アヤ','コハク','心白','Kohaku'
 ]);
 const names=p=>[p.cn,p.jp,p.yomi,p.en,p.roman,p.roman.split(' ').reverse().join(' '),...p.nickJ,...p.nickC,...(aliases[p.i]||'').split(' ').filter(n=>n!=='星组'),...p.terms.filter(n=>spellings.has(n))];
 const hints=p=>[...p.terms,...(aliases[p.i]||'').split(' '),p.place,p.placeJa,...(phrases[p.i]||[])];
 const voices=p=>[p.cv,...(window.AtlasCast?.names(p)||[])].filter(Boolean);
 const shortcuts=[
  ['iM@S 日历',['生日','生日月历','日历','月历','那年今天'],{calendarJump:''}],
  ['人物关系',['关系图','人物关系图','人物关系'],{page:'relations'}],
  ['发展时间线',['历史','时间线','发展历程'],{guide:'history'}],
  ['制作人辞典',['词典','辞典','术语','用语'],{guide:'terms'}],
  ['企划全景图',['企划','企划全景','企划关系','作品'],{guide:'map/main'}],
  ['事务所与学校',['机构','事务所','学校'],{guide:'map/offices'}],
  ['站点与社群',['百科','网站','站点','社群','友情链接','wiki'],{sites:''}]
 ];
 return {names,hints,voices,shortcuts}
})();
// Lightweight identity index is usable before the optional music bundle arrives.
// Use the regular action buttons, so back navigation and deep links stay consistent.
window.AtlasSuggest=(()=>{
 const types={'分集':['works','#315dbf'],'作品':['works','#315dbf'],'功能':['star','#107568'],'辞典':['book','#14776b'],'偶像':['idols','#146cdc'],'歌曲':['song','#ac4178'],'Live':['mic','#7451c9'],'组合':['relation','#057b70'],'机构':['home','#7755be'],'企划':['star','#ab5b00'],'创作者':['book','#365abd'],'职员':['idols','#357190'],'角色':['idols','#357190'],'幕后':['mic','#357190'],'关系':['relation','#14776b']};
 const order=new Intl.Collator('zh-CN',{numeric:true,sensitivity:'base'});
 const fold=s=>AtlasLocale.fold(s).normalize('NFKC').toLowerCase().replace(/@/g,'a').replace(/[ァ-ヶ]/gu,k=>String.fromCodePoint(k.codePointAt(0)-96)).normalize('NFD').replace(/[\u0300-\u036f]/gu,'').normalize('NFC').replace(/[\s\p{P}\p{S}]/gu,'');
 let index=[],extended=false,controller,panel,refresh;
 function build(){
  if(index.length&&extended===ready)return;
  index=[];extended=ready;
  const brand=b=>brands[b]?.[0]||({mix:'跨企划',ot:'其他企划'}[b]||'');
  function row(cat,name,sub,action,aliases=[],cv=''){
   const labels=[name,cv||''].concat([...new Set(aliases.filter(t=>typeof t==='string'&&t.trim()&&t!==name))]);
   index.push({cat,name,sub,action,labels,keys:labels.map(fold),songKeys:cat==='歌曲'?labels.map(NaviTitles.fold):null})
  }
  for(const p of idols)row('偶像',p.cn,brand(p.b),{id:p.i},[...AtlasLookup.names(p),...AtlasLookup.voices(p),...AtlasLookup.hints(p)],p.cv);
  for(const [name,other,action] of AtlasLookup.shortcuts)row('功能',name,'',action,other);
  for(const t of NAVI.terms)row('辞典',t.term,t.type,{guide:'terms/all/'+encodeURIComponent(t.term)},t.aliases);
  for(const n of NAVI.nodes)if(!Directory.org.some(o=>o.cn===n.name))row('企划',n.name,n.kind,{guide:'map/'+n.id},[n.jp,...(window.imasSiteFinder?.nodes[n.id]||[]),n.id]);
  for(const p of Directory.all)row(({staff:'职员',other:'角色',org:'机构',real:'幕后'})[p.cat],p.cn,Directory.jobTitle(p)||brand(p.b),{person:p.id},[p.jp,p.roman,p.yomi,p.code,...AtlasLookup.voices(p),...p.aliases||[],p.cat==='org'?p.id:''],p.cv);
  for(const g of units)row('组合',tag(g),[brand(g.brand),g.series].filter(Boolean).join(' · '),{unit:g.id},[g.name,g.cn,...(ready?NaviTitles.groupAliases(g):[])]);
  if(!ready)return;
  for(const w of window.AtlasWorks?.items()||[])row('作品',w.cn||w.title,[w.brand,w.category,w.year].filter(Boolean).join(' · '),{work:w.id},[w.title,...(w.aliases||[])]);
  const rel=new Map();
  for(const [n,ids] of Object.entries(imasSiteFinder.families)){
   const k=ids.join(',');if(!rel.has(k))rel.set(k,[]);rel.get(k).push(n)
  }
  for(const [k,terms] of rel){
   const sub=k.split(',').map(i=>people.get(+i)?.cn).filter(Boolean);
   if(sub.length>1)row('关系',terms.find(t=>t.endsWith('姐妹'))||terms[0],sub.join('、'),{rel:'select',v:k},terms)
  }
  const names=NaviTitles.entries();
  for(const doc of Live.network.docs){
   const labels=[...new Set([...doc.brands].map(brand).filter(Boolean))];
   row('歌曲',doc.name,labels.length>2?'跨企划':labels.join(' / '),{l:'song',key:doc.key},(names.get(doc)||[]).flatMap(f=>f.variant?[f.text,f.variant]:[f.text]))
  }
  for(const s of LIVE_DB.shows){
   row('Live',Live.network.fullName(s),[s.d,s.day,s.v].filter(Boolean).join(' · '),{l:'show',show:s.id},[s.n,s.alias,s.v,s.d,s.id.startsWith('shinycolors_refrac')?'PJ7':'',s.g.startsWith('moiw')?'MOIW'+s.d.slice(0,4):''])
  }
  for(const [name,other,search,kana,roman] of IMAS_CREATORS[0])row('创作者',name,roman||kana||'音乐制作',{l:'creator',q:name},[...other,...search,kana,roman])
 }
 function lookup(q){
  const key=fold(q);if(!key)return [];
  build();const found=[],songKey=ready?NaviTitles.fold(q):'';
  for(const item of index){
   let score=99,hit=0;
   for(let i=0;i<item.keys.length;i++){
    // Match Japanese character variants in songs as in the full music search.
    const name=item.keys[i];
    let at=name.indexOf(key);
    if(at<0&&item.songKeys&&songKey)at=item.songKeys[i].indexOf(songKey);
    if(at<0)continue;
    const exact=name===key||(item.songKeys&&songKey&&item.songKeys[i]===songKey);
    const value=(exact?0:at===0?3:6)+(i===0?0:i===1?1:2);
    if(value<score){score=value;hit=i}
    if(!score)break
   }
   if(score<99)found.push({item,score,hit})
  }
  if(ready&&window.AtlasWorks){
   const match=AtlasWorks.query(q);
   for(const x of match.hits){
    const item={cat:'分集',name:x.title,sub:x.sub,labels:[x.title],action:{work:x.id}};
    found.push({item,score:x.rank<0?-1:x.rank+3,hit:0})
   }
   for(const [w,score] of match.found){
    if(score>1||found.some(h=>h.item.action.work===w.id))continue;
    found.push({item:{cat:'作品',name:w.cn||w.title,sub:w.category,labels:[w.title],action:{work:w.id}},hit:0,score:score+1})
   }
  }
  // Show both spellings when two works share an abbreviation. On ties,
  // respect the typed capitalization before the usual alphabetical order.
  const typed=q.normalize('NFKC').trim();
  const spelling=h=>h.item.labels[h.hit].normalize('NFKC')===typed?0:1;
  return found.sort((a,b)=>a.score-b.score||(a.score===2?spelling(a)-spelling(b):0)||(a.item.cat==='Live'&&b.item.cat==='Live'?b.item.sub.slice(0,10).localeCompare(a.item.sub.slice(0,10)):0)||order.compare(a.item.name,b.item.name)||order.compare(a.item.sub,b.item.sub))
 }
 function highlight(value,q,song=false){
  const normalize=song&&!fold(value).includes(fold(q))?NaviTitles.fold:fold;
  const k=normalize(q),start=normalize(value).indexOf(k);if(start<0||!k)return safe(value);
  const points=[];
  for(let i=0;i<value.length;){
   const c=String.fromCodePoint(value.codePointAt(i));
   for(let j=0;j<normalize(c).length;j++)points.push([i,i+c.length]);
   i+=c.length
  }
  const left=points[start]?.[0],right=points[start+k.length-1]?.[1];
  if(left===undefined||right===undefined)return safe(value);
  return safe(value.slice(0,left))+'<mark>'+safe(value.slice(left,right))+'</mark>'+safe(value.slice(right))
 }
 function wire(form){
  controller?.abort();panel?.remove();
  controller=new AbortController();
  const signal=controller.signal,on=(el,ev,fn)=>el?.addEventListener(ev,fn,{signal});
  const input=form.elements.q,small=matchMedia('(max-width:760px)');
  const pop=panel=document.createElement('div');
  pop.id='suggestions';pop.hidden=true;pop.setAttribute('role','listbox');pop.setAttribute('aria-label','搜索建议');
  document.body.append(pop);
  for(const [attr,v] of Object.entries({role:'combobox','aria-expanded':'false','aria-controls':pop.id,'aria-autocomplete':'list',enterkeyhint:'search',maxlength:'180',spellcheck:'false'}))input.setAttribute(attr,v);
  let selected=-1,composing=false,items=[],timer;
  function clear(){
   clearTimeout(timer);selected=-1;pop.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')
  }
  function position(){
   if(pop.hidden)return;
   if(!form.isConnected||document.activeElement!==input){clear();return}
   const r=form.getBoundingClientRect(),v=window.visualViewport,edge=v?v.offsetTop+v.height:innerHeight;
   pop.style.left=scrollX+r.left+'px';pop.style.top=scrollY+r.bottom+8+'px';pop.style.width=r.width+'px';
   pop.style.maxHeight=Math.max(108,edge-r.bottom-15)+'px'
  }
  function makeRoom(){
   if(document.activeElement!==input)return;
   const r=form.getBoundingClientRect(),v=window.visualViewport,h=v?.height||innerHeight,top=v?.offsetTop||0;
   if(h+top-r.bottom<Math.min(h-85,small.matches?278:330)||r.top<top)window.scrollBy({top:r.top-top-14,behavior:'instant'});
   position()
  }
  function suggest(){
   clearTimeout(timer);
   const q=input.value.trim();
   if(!q||composing||!form.isConnected||document.activeElement!==input)return clear();
   const matches=lookup(q).slice(0,small.matches?4:6);
   selected=-1;input.removeAttribute('aria-activedescendant');
   const box=document.createElement('div');box.className='suggest-rows';box.setAttribute('role','presentation');
   if(!matches.length)box.innerHTML='<div class="suggest-empty">'+(ready?'暂无直接匹配，可以试试全站搜索。':'正在加载更多资料…')+'</div>';
   for(const {item,hit} of matches){
    const {cat,name,sub,labels,action}=item,[icon,color]=types[cat];
    const a=document.createElement('button');
    Object.assign(a.dataset,action);a.style.setProperty('--cat',color);
    const person=action.id?people.get(action.id):action.person?Directory.lookup(action.person):null;
    const role=person&&hit>1&&window.AtlasCast?.names(person).includes(labels[hit])?AtlasCast.label(person,labels[hit])+' · ':'';
    const alias=hit&&!(cat==='Live'&&/^moiw/i.test(labels[hit]))&&!fold(name).includes(fold(q))&&fold(labels[hit])!==fold(sub)?(hit===1?'声优 · ':role)+labels[hit]:'';
    const info=[alias,sub].filter(Boolean).join(' · ');
    const fixed=['歌曲','Live','创作者','组合'].includes(cat)?' translate="no"':'';
    a.innerHTML='<i>'+(action.work&&window.AtlasWorks?.iconFor(action.work)||Sky.ic(icon,19))+'</i><span class="suggest-copy"><b'+fixed+'>'+highlight(name,q,cat==='歌曲')+'</b>'+(info?'<small'+(cat==='Live'?' translate="no"':'')+'>'+highlight(info,q,cat==='歌曲')+'</small>':'')+'</span><span class="suggest-type">'+cat+'</span>'+Sky.ic('next',16);
    a.title=name+'  '+info;box.append(a)
   }
   const more=document.createElement('button');more.className='suggest-all';more.dataset.query=q;
   more.innerHTML=Sky.ic('search',18)+'<span>查看全部结果「<span translate="no">'+safe(q)+'</span>」</span>'+Sky.ic('arrow',18);
   pop.replaceChildren(box,more);
   items=[...pop.querySelectorAll('button')];
   items.forEach((a,i)=>{a.type='button';a.id='suggest-'+i;a.tabIndex=-1;a.setAttribute('role','option');a.setAttribute('aria-selected','false')});
   pop.hidden=false;input.setAttribute('aria-expanded','true');makeRoom()
  }
  function choose(i){
   selected=i;
   items.forEach((a,k)=>a.setAttribute('aria-selected',String(k===i)));
   const a=items[i],box=pop.firstChild;input.setAttribute('aria-activedescendant',a.id);
   if(a.parentElement===box){const r=a.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.bottom>b.bottom)box.scrollTop+=r.bottom-b.bottom;else if(r.top<b.top)box.scrollTop+=r.top-b.top}
  }
  refresh=()=>{if(!pop.hidden)suggest()};
  on(input,'compositionstart',()=>{composing=true;clear()});
  on(input,'compositionend',()=>{composing=false;suggest()});
  on(input,'input',e=>{if(composing||e.isComposing)return;clearTimeout(timer);if(!input.value.trim())return clear();if(pop.hidden)timer=setTimeout(suggest,65);else suggest()});
  on(input,'focus',()=>{document.body.classList.add('typing-atlas');if(!ready)needFull();if(input.value.trim())suggest();requestAnimationFrame(makeRoom)});
  on(input,'click',()=>{if(pop.hidden&&input.value.trim())suggest()});
  on(input,'blur',()=>{document.body.classList.remove('typing-atlas');setTimeout(()=>{if(document.activeElement!==input)clear()},150)});
  on(input,'keydown',e=>{
   if(composing||e.isComposing||e.keyCode===229)return;
   if(e.key==='Escape'&&!pop.hidden){e.preventDefault();clear();return}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    if(!input.value.trim())return;
    e.preventDefault();if(pop.hidden)suggest();
    choose(selected===-1?(e.key==='ArrowUp'?items.length-1:0):(selected+(e.key==='ArrowUp'?-1:1)+items.length)%items.length)
   }else if(e.key==='Enter'&&!pop.hidden&&selected>=0){e.preventDefault();items[selected].click()}
   else if(e.key==='Tab')clear()
  });
  on(form,'submit',e=>{if(composing)e.preventDefault();else clear()});
  on(pop,'mousedown',e=>e.preventDefault());
  on(pop,'click',e=>{if(e.target.closest('button')){clear();input.blur()}});
  on(document,'pointerdown',e=>{if(!form.contains(e.target)&&!pop.contains(e.target))clear()});
  on(window,'resize',position);on(window.visualViewport,'resize',makeRoom);on(window.visualViewport,'scroll',position);
  on(window,'hashchange',clear);on(window,'popstate',clear);
  on(signal,'abort',()=>{clear();document.body.classList.remove('typing-atlas')})
 }
 return {wire,lookup,loaded:()=>refresh?.()}
})();
