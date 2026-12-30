'use strict';
// Build indexes on the first search. Filter the same data that backs the destination pages.
window.imasSiteFinder??=(()=>{
 const labels={directory:['人物与机构','cards'],person:['偶像','user'],team:['组合与分组','people'],project:['企划与作品','map'],word:['词条与梗','book'],relation:['人物关系','network'],creator:['音乐创作者','music'],song:['歌曲','music'],show:['Live 场次','live']};
 const kind={story:'剧情',official:'官方设定',fan:'社区与梗',cv:'声优互动'};
 const families={'大崎姐妹':[50005,50006],'花海姐妹':[60001,60010],'双海姐妹':[10009,10010],'久川姐妹':[20131,20132],'城崎姐妹':[20086,20087]};
 const phrases={60003:['suki薯条','薯条梗','薯ki薯条','suki薯条梗'],60002:['手毬炸猪排','手球炸猪排','炸猪排事件'],50005:['甘奈pl','甘奈对p','甘奈对pl','甘奈plove'],30017:['剧场禁止打棒球','琴叶棒球']};
 const shortcuts={'琴叶和大崎姐妹':[30017,50005,50006],'琴叶与大崎姐妹':[30017,50005,50006],'琴叶大崎姐妹':[30017,50005,50006],'甜花和冬优子':[50006,50020],'甜花与冬优子':[50006,50020],'手毬与美铃':[60002,60012],'秋月家':[10001,40004]};
 const nodes={main:['IMAS','iM@S','爱马仕'],as:['765AS','本家'],ml:['百万','MLTD','Million Live','ミリシタ'],cg:['灰姑娘','Cinderella Girls','デレマス','デレステ'],sc:['闪彩','シャニマス','Shiny Colors'],gk:['学偶','gakumas','学マス'],sm:['男团'],va:['valiv'],stella:['星耀季節','スタマス','Starlit Season'],moiw:['合同Live','联合Live','M@STERS OF IDOL WORLD'],pj7:['REFRACTIONS','REFRAC7IONS']};
 const variants={齋:'斋',齊:'齐',錢:'钱',貓:'猫',輝:'辉',寫:'写',麗:'丽',陽:'阳',姉:'姐',臺:'台',環:'环',業:'业',隱:'隐',請:'请',聽:'听',誰:'谁',總:'总',選:'选',劍:'剑',辦:'办',遠:'远',瀨:'濑',瀬:'濑',蓮:'莲',蓋:'盖',飛:'飞',啟:'启',鶴:'鹤',烏:'乌',綠:'绿',體:'体',檔:'档',雲:'云',淺:'浅',藍:'蓝',靜:'静',觀:'观',問:'问',達:'达',彌:'弥',風:'风',劇:'剧',慶:'庆',輕:'轻',與:'与',綜:'综',隨:'随',廣:'广',陸:'陆',產:'产',將:'将',轉:'转',曉:'晓',綺:'绮',緣:'缘',賽:'赛',練:'练',憶:'忆',華:'华',獨:'独',雙:'双',龍:'龙',響:'响',號:'号',難:'难',網:'网',緋:'绯',條:'条',凜:'凛',愛:'爱',熱:'热',煙:'烟',楓:'枫',蘭:'兰',夥:'伙',絕:'绝',燒:'烧',許:'许',養:'养',蘋:'苹',辭:'辞',賣:'卖',貝:'贝',兩:'两',讓:'让',組:'组',團:'团',姊:'姐',學:'学',園:'园',節:'节',閃:'闪',萬:'万',現:'现',場:'场',葉:'叶',聲:'声',優:'优',榮:'荣',島:'岛',鈴:'铃',櫻:'樱',兒:'儿',媽:'妈',燈:'灯',貴:'贵',宮:'宫',實:'实',織:'织',擔:'担',當:'当',屬:'属',槓:'杠',澀:'涩',夢:'梦',見:'见',亞:'亚',邊:'边',戀:'恋',飲:'饮',飯:'饭',聖:'圣',氣:'气',階:'阶',頭:'头',豬:'猪',髮:'发',戰:'战',隊:'队',屆:'届',樂:'乐',聯:'联',師:'师',藝:'艺',顏:'颜',課:'课',後:'后',馬:'马',蘇:'苏',滿:'满',間:'间',紀:'纪',親:'亲',魚:'鱼',語:'语',話:'话',傳:'传',說:'说',賀:'贺',詩:'诗',書:'书',醬:'酱',桜:'樱',渋:'涩',沢:'泽',澤:'泽',黒:'黑',東:'东',適:'适',関:'关',關:'关',係:'系',靈:'灵',綾:'绫',動:'动',畫:'画',歡:'欢',運:'运',製:'制',陣:'阵'};
 const rx=new RegExp('['+Object.keys(variants).join('')+']','g');
 const fold=t=>String(t??'').normalize('NFKC').toLowerCase().replace(/@/g,'a').normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replace(rx,k=>variants[k]).replace(/[\s\p{P}\p{S}]/gu,'');
 const keys=arr=>[...new Set(arr.map(fold).filter(Boolean))];
 const record=(x,primary,extra=[])=>({x,primary:keys(primary),secondary:keys(extra).join('|')});
 let index,last,focus='',limit=24,order='rank';
 const face=p=>picture(p,'small',p.art,1,false);
 const fullName=i=>people.get(i)?.cn||Live.network.name(i);
 const names=(ids,n=5)=>ids.slice(0,n).map(fullName).join('、')+(ids.length>n?' 等 '+ids.length+' 人':'');
 function build(){
  const api=Live.network;
  const person=idols.map(p=>{
   const names=[p.cn,p.jp,p.yomi,p.en,p.roman,p.roman.split(' ').reverse().join(' '),p.cv,...p.nickJ,...p.nickC,...(aliases[p.i]||'').split(' ')];
   const item=record(p,[...names,...p.terms,...(phrases[p.i]||[])],p.notes.map(n=>n[1]));
   item.names=keys(names);
   return item
  });
  const team=units.map(g=>{
   // Reuse the same aliases as group filters, including temporary units.
   groupMatch(g,'__');const custom=(groupKeys.get(g)||'').split('|');
   return record(g,[tag(g),g.name,g.cn,...custom,...(g.cn==='花组'?['アルストロメリア','アルスト']:[])],[g.series,...(g.guests||[])])
  });
  const project=window.NAVI.nodes.map(p=>record(p,[p.id,p.name,p.jp,...(nodes[p.id]||[]),...(/^\d+$/.test(p.id)?[p.id+'pro']:[])]));
  const word=window.NAVI.terms.map(t=>record(t,[t.term,...t.aliases]));
  const relation=window.REL_STORIES.map(t=>record(t,t.spoiler?[]:[t.title,t.label],t.spoiler?[]:[t.body]));
  const song=api.docs.map(d=>record(d,[d.name,d.key],[...d.records.map(t=>t.code),...d.records.map(t=>t.title).filter(t=>t!==d.name),...d.live.map(v=>v.r[1]).filter(t=>t!==d.name)]));
  const show=window.LIVE_DB.shows.map(s=>record(s,[api.fullName(s),s.n,s.g,s.alias,s.d,s.id.startsWith('shinycolors_refrac')?'PJ7':'',s.id.includes('idolworld')?'MOIW'+s.d.slice(0,4):''],[s.v,s.search]));
  const directory=Directory.all.map(p=>record(p,Directory.fields(p),p.brands.map(b=>brands[b]?.[0])));
  return {api,directory,person,team,project,word,relation,creator:[],song,show}
 }
 // A nickname or unique given name can identify a singer. A meme alone cannot.
 function identify(q){
  const exact=index.person.filter(p=>p.names.includes(q));
  if(exact.length)return exact.map(p=>p.x.i);
  if(q.length<2)return [];
  const partial=index.person.filter(p=>p.names.some(n=>n.includes(q)));
  return partial.length===1?[partial[0].x.i]:[]
 }
 function lookup(raw){
  if(last?.raw===raw&&last.api===Live.network)return last;
  if(!index||index.api!==Live.network)index=build();
  const q=fold(raw),r=Object.fromEntries(Object.keys(labels).map(k=>[k,new Map()]));
  const add=(k,v,s)=>{if(v&&(r[k].get(v)??100)>s)r[k].set(v,s)};
  const actors=new Set();
  if(q){
   const query=Live.network.songKey(raw);
   const matched=Credits.lookup(raw);
   for(const p of matched.authors)add('creator',p,1);
   for(const {d} of matched.rows)add('song',d,2);
   for(const k of Object.keys(labels)){
    const rows=index[k];
    for(const {x,primary,secondary} of rows){
     if(primary.includes(q)||k==='song'&&x.key===query)add(k,x,0);
     else if(primary.some(p=>p.startsWith(q)))add(k,x,2);
     else if(primary.some(p=>p.includes(q)))add(k,x,3);
     else if(q.length>1&&secondary.includes(q))add(k,x,5)
    }
   }
   const related=new Set(),tracks=new Set();
   const pieces=raw.trim().split(/\s+/).map(fold).filter(Boolean);
   for(const {x,primary} of index.directory){
    if(pieces.length>1&&pieces.every(t=>Directory.terms(x).some(v=>fold(v).includes(t))))add('directory',x,2);
    if(!primary.includes(q))continue;
    if(x.cat==='org'){
     for(const [,ids] of x.roster)for(const i of ids)add('person',people.get(i),4);
     for(const item of [...Directory.staff,...Directory.other])if(item.org.includes(x.id))add('directory',item,4)
    }
    for(const [k] of Directory.relatedList(x.id))if(people.has(k))add('person',people.get(k),4);
    if(x.guests?.length){
     for(const i of x.guests)for(const k of Live.network.discKeys(i))add('song',Live.network.music.get(k),4);
     for(const {x:s} of index.show)if(x.guests.some(i=>s.cast.includes(i)))add('show',s,4)
    }
   }
   for(const {x,primary} of index.person){
    const terms=(Directory.offices.get(x.i)||[]).flatMap(([k,n])=>[k,Directory.name(k),n]).map(fold);
    if(pieces.length>1&&pieces.some(t=>primary.some(v=>v.includes(t)))&&pieces.every(t=>[...primary,...terms].some(v=>v.includes(t))))add('person',x,1)
   }
   const named=identify(q);
   if(named.length===1){
    for(const [p,v] of r.person)if(v===5)r.person.delete(p);
    for(const [k] of Directory.relatedList(named[0]))if(Directory.lookup(k))add('directory',Directory.lookup(k),4);
    actors.add(named[0]);add('person',people.get(named[0]),0)
   }
   if([...r.word.values()].includes(0)&&!named.length){
    for(const [p,v] of r.person)if(v===0)r.person.set(p,1)
   }
   const family=families[q]||shortcuts[q];
   if(Array.isArray(family))family.forEach(i=>actors.add(i));
   const pair=raw.split(/\s*(?:×|\+|\s&\s|、|与|與|和|,|，)\s*/u).filter(Boolean);
   if(pair.length>=2&&pair.length<=6){
    const matches=pair.map(t=>families[fold(t)]||identify(fold(t)));
    if(matches.every((ids,i)=>Array.isArray(ids)&&ids.length&&(ids.length===1||families[fold(pair[i])])))matches.flat().forEach(i=>actors.add(i));
   }
   if(actors.size>1&&actors.size<=6){
    const ids=[...actors];
    add('relation',{ids,title:names(ids,6),direct:true},-1);
    ids.forEach(i=>add('person',people.get(i),1))
   }
   const roster=[...actors],together=ids=>roster.length&&roster.every(i=>ids.includes(i));
   for(const [p,v] of r.project)if(v===0)related.add(p.id);
   for(const [g,v] of r.team)if(v===0){
    g.members.forEach(i=>add('person',people.get(i),4));
    for(const title of g.songs)tracks.add(Live.network.songKey(title))
   }
   for(const g of units)if(together(g.members))add('team',g,4);
   const codes={'765':['as','ml'],'283':['sc'],'315':['sm'],'346':[],school:[],goku:[],stella:['st']};
   // Exact named groups should connect to all confirmed releases with this line-up.
   const lineup=[...r.team].filter(([g,rank])=>rank===0&&g.members.length>1&&g.kind.includes('组合')).map(([g])=>g.members);
   const selected=new Set([...related].flatMap(k=>codes[k]||[k]));
   for(const p of idols)if(selected.has(p.b))add('person',p,4);
   for(const {x:t} of index.relation)if(together(t.ids))add('relation',t,4);
   for(const {x:d} of index.song){
    if(r.song.get(d)===0){
     if(d.main&&!d.main.partial)d.main.ids.forEach(i=>add('person',people.get(i),4));
     const orig=d.main&&!d.main.partial?d.main.ids:[];
     if(orig.length>1)for(const g of units)if(g.members.length===orig.length&&g.members.every(i=>orig.includes(i))&&g.songs.some(t=>Live.network.songKey(t)===d.key))add('team',g,4);
     d.live.forEach(({s})=>add('show',s,4))
    }
    if(tracks.has(d.key)||(actors.size||lineup.length)&&d.records.some(t=>!t.partial&&(together(t.ids)||lineup.some(ids=>ids.length===t.ids.length&&!t.guests.length&&ids.every(i=>t.ids.includes(i))))))add('song',d,4)
   }
   for(const {x:s} of index.show){
    if(together(s.cast))add('show',s,4);
    else if(actors.size&&r.show.get(s)===5)r.show.delete(s)
   }
  }
  const groups=Object.keys(r).filter(k=>r[k].size).map(k=>{
   const rows=[...r[k].keys()].sort((a,b)=>r[k].get(a)-r[k].get(b));
   return {k,rows,rank:r[k].get(rows[0])}
  }).sort((a,b)=>a.rank-b.rank);
  focus='';limit=24;order='rank';
  return last={raw,api:Live.network,actors:[...actors],groups,total:groups.reduce((s,g)=>s+g.rows.length,0)}
 }
 function sorted(rows){
  if(order==='rank')return rows;
  const compare={name:(a,b)=>a.yomi.localeCompare(b.yomi,'ja'),born:(a,b)=>time(a.bd)-time(b.bd),age:(a,b)=>(parseInt(a.age)||999)-(parseInt(b.age)||999)};
  return [...rows].sort(compare[order])
 }
 function tile(k,x){
  const api=Live.network;
  const shell=(title,sub,art='',meta='')=>(art||'<span class="sf-icon">'+icon(labels[k][1],21)+'</span>')+'<span class="sf-copy"><strong>'+safe(title)+'</strong><span>'+safe(sub)+'</span>'+(meta?'<small>'+safe(meta)+'</small>':'')+'</span>'+icon('next',15);
  const button=(attrs,body)=>'<button class="sf-open" '+attrs+'>'+body+'</button>';
  if(k==='person'){
   const lines=[brands[x.b][0],x.cn!==x.jp?x.jp:'',x.roman].filter(Boolean).join(' · ');
   return '<div class="sf-idol">'+button('data-id="'+x.i+'"',shell(x.cn,lines,face(x),x.cv?'CV '+x.cv:''))+heart(x)+'</div>'
  }
  if(k==='directory')return Directory.tile(x,'pd-search');
  if(k==='creator')return Credits.tile(x);
  if(k==='project')return button('data-guide="map/'+x.id+'"',shell(x.name,x.jp,'',x.kind));
  if(k==='word')return button('data-guide="terms/all/'+safe(encodeURIComponent(x.term))+'"',shell(x.term,x.aliases.slice(0,3).join(' · ')||'查看释义',null,x.type));
  if(k==='team')return button('data-unit="'+x.id+'"',shell([tag(x),x.cn!==tag(x)?x.cn:''].filter(Boolean).join(' · '),brands[x.brand][0]+' · '+x.kind+' · '+groupSize(x)+' 人',face(people.get(x.members[0])),names(x.members,3)));
  if(k==='relation'){
   const attrs='data-rel="select" data-v="'+x.ids.join(',')+'"';
   if(x.direct)return button(attrs,shell(x.title,'一起查关系、录音和同台记录','<span class="sf-pair">'+x.ids.slice(0,2).map(i=>face(people.get(i))).join('')+'</span>'));
   const title=x.spoiler?'含剧透 · 展开后查看':x.title;
   return '<details class="sf-story"><summary>'+shell(title,kind[x.kind]+' · '+names(x.ids))+'</summary><div>'+(x.spoiler?'<b>'+safe(x.title)+'</b>':'')+'<p>'+safe(x.body)+'</p><div>'+button(attrs,'查看共同关系 '+icon('next',14))+'<a href="'+safe(x.url)+'" target="_blank" rel="noopener noreferrer">出处 '+icon('out',13)+'</a></div></div></details>'
  }
  if(k==='song'){
   const totals=[x.records.length?'发行 '+x.records.length:'',x.games.length?'游戏 '+x.games.length:'',x.live.length?'舞台 '+x.live.length:''].filter(Boolean);
   const credits=x.main&&!x.main.partial?x.main.ids:[],known=credits.filter(i=>people.has(i));
   const voices=known.length!==credits.length?credits.length+' 人署名 · '+known.length+' 位有图鉴':names(credits,4);
   return api.songButton(x.key,shell(x.name,totals.join(' · ')||'歌曲详情','',voices),'sf-open')
  }
  if(k==='show'){
   const jointly=last.actors.length>1&&last.actors.every(i=>x.cast.includes(i));
   const sameSong=jointly&&x.tracks.some(r=>!r[5]&&last.actors.every(i=>r[2].includes(i)));
   const label=jointly?(sameSong?'同曲合唱':'同场出演'):'';
   return api.trigger(x,shell(api.fullName(x),[x.d,x.day,label].filter(Boolean).join(' · '),'',x.v),'','sf-open')
  }
 }
 function render(raw){
  const {groups,total}=lookup(raw);
  const filter=(k,title,n)=>'<button data-finder="filter" data-cat="'+k+'" aria-pressed="'+(focus===k)+'">'+title+' <span>'+n+'</span></button>';
  const promo=groups.some(g=>g.k==='creator')?Credits.teaser(raw):'';
  const heading='<div class="sf-head"><h2>'+icon('search',23)+'搜索结果</h2><span>共 '+total+' 条</span></div>';
  if(!total)return '<section class="sf">'+heading+'<div class="empty">'+icon('search',34)+'<h3>暂未找到匹配的内容</h3><p>试试「大崎姐妹」「花组」「星耀季节」或歌名。</p><button data-act="clear" class="primary">重新搜索</button></div></section>';
  const tabs='<div class="sf-types" role="group" aria-label="搜索结果分类">'+filter('','全部',total)+groups.map(g=>filter(g.k,labels[g.k][0],g.rows.length)).join('')+'</div>';
  const blocks=groups.filter(g=>!focus||g.k===focus).map(({k,rows})=>{
   const [title,glyph]=labels[k],n=rows.length,show=focus?limit:k==='person'?6:3;
   const set=k==='person'?sorted(rows):rows;
   const options=k==='person'&&n>1?'<select id="sf-order" aria-label="偶像排序">'+[['rank','相关度'],['name','五十音序'],['born','按生日'],['age','按年龄']].map(([key,n])=>'<option value="'+key+'" '+(key===order?'selected':'')+'>'+n+'</option>').join('')+'</select>':'';
   const more=n<=show?'':focus?'<button data-finder="more" class="sf-next">继续显示 · 还剩 '+(n-show)+' 条 '+icon('down',15)+'</button>':'<button data-finder="filter" data-cat="'+k+'" class="sf-next">查看全部 '+n+' 条 '+icon('next',15)+'</button>';
   return '<section class="sf-block sf-'+k+'"><div class="sf-heading"><h3>'+icon(glyph,18)+title+' <span>'+n+'</span></h3>'+options+'</div><div class="sf-grid">'+set.slice(0,show).map(x=>tile(k,x)).join('')+'</div>'+more+'</section>'
  });
  return '<section class="sf">'+heading+promo+tabs+blocks.join('')+'</section>'
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-finder]');if(!el||!last||!kw)return;
  if(el.dataset.finder==='more')limit+=24;
  else{focus=el.dataset.cat;limit=24}
  $('#list').innerHTML=render(kw);
  if(el.dataset.finder==='more'){
   const first=document.querySelectorAll('.sf-grid > *')[limit-24];
   (first?.matches('button')?first:first?.querySelector('button,summary'))?.focus({preventScroll:true})
  }
  else{$('.sf-types [aria-pressed=true]')?.focus({preventScroll:true});pageTop()}
 });
 document.addEventListener('change',e=>{
  if(e.target.id!=='sf-order')return;
  order=e.target.value;$('#list').innerHTML=render(kw);$('#sf-order').focus({preventScroll:true})
 });
 // Idle preparation only runs if the full data bundle has already loaded.
 if(window.requestIdleCallback)window.requestIdleCallback(()=>{
  if(!index&&typeof Live!=='undefined'&&Live?.network&&window.REL_STORIES)index=build()
 });
 return {render,peopleFor:raw=>sorted(lookup(raw).groups.find(g=>g.k==='person')?.rows||[])}
})();
function renderSearch(text){return window.imasSiteFinder.render(text)}
function searchIdolMatches(text){return window.imasSiteFinder.peopleFor(text)}
