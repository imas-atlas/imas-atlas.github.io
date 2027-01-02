'use strict';
// A change of actor applies to one role. A change of credited name applies
// to the performer only. Neither determines the cast of a recording or show.
window.AtlasCast=(()=>{
 const trainers={
  previous:'藤村歩',date:'2022-11-28',event:'《星光舞台》公布交接',
  text:'藤村步从 2019 年 4 月起暂停活动。2022 年 11 月，游戏宣布由佐仓绫音接手四姐妹的新配音，已经收录的语音保留原版。',
  sources:[['Inside · 游戏公告与旧语音','https://www.inside-games.jp/article/2022/11/28/142133.html'],['iM@S DB · 四个角色的署名','https://imas-db.jp/misc/cv.html']]
 };
 const history=new Map([
  [10008,{
   previous:'長谷優里奈',former:'落合祐里香',date:'2010-07-04',event:'五周年公演宣布交接',
   text:'长谷优里奈希望多花时间钻研配音，与制作方商议后交棒。官方从 7 月 9 日发布的手机语音起采用浅仓杏美的新配音。早期唱片上的落合祐里香是长谷优里奈的旧艺名。',
   sources:[['官方交接说明','https://ameblo.jp/project-imas/entry-10581781180.html'],['电击 · 长谷优里奈的留言','https://dengekionline.com/elem/000/000/275/275837/index-4.html'],['日本哥伦比亚 · 改名记录','https://columbia.jp/idolmaster/2009/news/100226.html']]
  }],
  [40032,{
   previous:'徳武竜也',date:'2020-01-28',event:'SideM 公布接任人选',
   text:'德武龙也决定结束声优工作，官方于 2019 年 12 月 3 日宣布将更换配音。次年 1 月确定由比留间俊哉接任，游戏里已有的语音分批替换。',
   sources:[['官方 · 更换公告','https://idolmaster.jp/blog/?p=74306'],['官方 · 接任与语音安排','https://idolmaster.jp/blog/?p=77554']]
  }],
  [40039,{
   previous:'村瀬歩',date:'2026-08-28',event:'SideM 公布试音结果',
   text:'双方协商后，村濑步于 8 月 18 日宣布告别这个角色。伊能幸辉经试音接任。《MONTHLY THEME SONG 10 もふもふえん》和 11th STAGE 的部分声音仍由村濑步录制。',
   sources:[['日刊体育 · 所属事务所说明','https://www.nikkansports.com/m/entertainment/news/amp/202608180000691.html'],['ORICON · 接任与录音范围','https://www.oricon.co.jp/news/2476738/full/']]
  }],
  [50021,{
   previous:'成海瑠奈',date:'2022-01-18',event:'《闪耀色彩》公布接任人选',
   text:'成海瑠奈于 2021 年底退出演艺圈。官方随后公布由希水しお接任，并安排从 2022 年 4 月起陆续替换 enza 版游戏里的语音和歌曲。',
   sources:[['官方 · 更换与游戏安排','https://idolmaster-official.jp/news/01_3134.html'],['官方 · 接任公告','https://idolmaster-official.jp/news/01_3231.html'],['GAME Watch · 公告报道','https://game.watch.impress.co.jp/docs/news/1381321.html']]
  }],
  ...['master','veteran','trainer','rookie'].map(id=>[id,trainers]),
  [30013,{
   former:'寺川愛美',date:'2013',event:'统一声优与歌手署名',
   text:'《LIVE THE@TER PERFORMANCE 06》沿用当时的声优署名。她后来也用歌手名义「愛美」为茱莉亚配音。',
   sources:[['Lantis · 早期唱片','https://lantis.jp/imas/release_LACA-15316.html'],['CDJournal · 改名记录','https://artist.cdjournal.com/a/aimi/913585']]
  }],
  [30028,{
   former:'高橋未奈美',date:'2020-12',event:'更改艺名',
   text:'早期唱片和公演写作「高橋未奈美」。改名后，姓的首字也从「高」改写为「髙」。',
   sources:[['Lantis · 早期唱片','https://www.lantis.jp/imas/release_LACA-15438.html'],['Tower Records · 声优资料','https://cdfront.tower.jp/artist/info/2165771'],['本人改名消息转载','https://otakomu.jp/archives/25086456.html']]
  }],
  ['wwg',{
   former:'内匠靖明',date:'2025-03-10',event:'事务所公布新艺名',
   text:'扮演《WILD WIND GIRL》制作人的声优将姓氏改写成平假名，读音仍是「たくみ」。',
   sources:[['东京俳优生活协同组合 · 改名公告','https://haikyo.co.jp/news/index.php?ActorID=&page=13']]
  }],
  ['cineria',{
   former:'ゆりん',date:'2021-04-01',event:'更改艺名',
   text:'漫画《Innocent Blue》附赠广播剧用旧名。2026 年 2 月 22 日的 876 朗读剧中，赛内莉亚的配音署名为「ユリン千晶」。',
   sources:[['WEB ザテレビジョン · 改名记录','https://thetv.jp/person/2000065724/'],['iM@S DB · 朗读剧署名','https://imas-db.jp/song/event/idolmaster_876pro_fes_day2.html']]
  }]
 ]);
 const key=p=>p?.i??p?.id??p;
 const labels=new Map(),otherNames=new Map();
 for(const p of [...window.IMAS.idols,...window.NAVI_PEOPLE.staff,...window.NAVI_PEOPLE.other]){
  const record=history.get(key(p));
  if(!record)continue;
  const {previous,former}=record,lookup=new Map();
  if(previous)lookup.set(previous,'前任声优');
  if(former){
   const actor=previous||p.cv;
   lookup.set(former,previous?'前任声优旧名':'声优旧名');
   otherNames.set(former,actor);
   otherNames.set(actor,former)
  }
  labels.set(key(p),lookup)
 }
 const names=p=>[...(labels.get(key(p))?.keys()||[])];
 const label=(p,name)=>labels.get(key(p))?.get(name)||'';
 const aliases=name=>otherNames.has(name)?[otherNames.get(name)]:[];
 function panel(p){
  const record=history.get(key(p));
  if(!record)return '';
  const {previous,former,date,event,text,sources}=record;
  const actor=name=>'<button data-query="'+safe(name)+'" lang="ja">'+safe(name)+'</button>';
  const old=previous?actor(previous)+(former?'（旧名 '+actor(former)+'）':''):actor(former);
  const refs=sources.map(([title,url])=>'<a href="'+safe(url)+'" rel="noopener noreferrer" target="_blank">'+safe(title)+' '+icon('out',12)+'</a>').join('');
  return '<details class="cast-history"><summary>'+(previous?'历任声优':'声优曾用名')+'</summary>'+
   '<div><p class="cast-names">'+(previous?'前任 ':'旧名 ')+old+' → '+(previous?'接任 ':'现名 ')+actor(p.cv)+'</p>'+
   '<p><time datetime="'+date+'">'+date+'</time> · '+safe(event)+'</p><p>'+safe(text)+'</p>'+
   '<div class="cast-sources">'+refs+'</div></div></details>'
 }
 return {names,label,aliases,panel}
})();

// The same person can appear in more than one work. Keep fictional roles,
// credited performers and real production staff in separate namespaces.
function createDirectory(db){
 const {org,staff,other,real}=db, primary=['as','cg','ml','sm','sc','gk'], more=['ds','va','rival','st'];
 const labels={idols:'偶像图鉴',staff:'事务所与学校工作人员',other:'其他重要角色',org:'事务所与学校',real:'幕后制作团队'};
 const icons={idols:'star',staff:'people',other:'book',org:'map',real:'cards'};
 const short={idols:'偶像',staff:'工作人员',other:'其他角色',org:'机构',real:'幕后'};
 const titles={staff:'事务所与学校工作人员',other:'其他重要角色',real:'幕后制作团队',org:'事务所与学校'};
 const lead={staff:'按作品查找事务员、制作人、社长和教职员。',other:'走进主线之外，认识家人、朋友和对手。',real:'认识参与企划、音乐、美术与舞台的现实创作者。',org:'同一位偶像，在不同作品里可能有不同的归属。'};
 const peopleById=new Map(),guestMap=new Map(),relations=new Map(),offices=new Map(),node=k=>window.NAVI.nodes.find(n=>n.id===k);
 const escape=safe;
 const unique=a=>[...new Set(a)];
 const guideID=b=>({st:'stella',rival:'961'})[b]||b;
 const orgName=k=>peopleById.get(k)?.cn||'';
 const orgLabel=k=>peopleById.get(k)?.code||k;
 const bname=k=>brands[k]?.[0]||'全系列';
 const jobTitle=(p,orgId)=>{
  if(orgId)return p.jobs?.[orgId]||(p.org.length===1&&p.org[0]===orgId?p.job:'相关人员');
  if(!p.jobs)return p.job;
  return p.org.length===1?jobTitle(p,p.org[0]):p.org.map(i=>orgLabel(i)+' '+jobTitle(p,i)).join('／')
 };
 const jobs=p=>unique([p.job,...Object.values(p.jobs||{})]).filter(Boolean);
 const name=k=>people.get(k)?.cn||peopleById.get(k)?.cn||'';
 const linked=(key,to,description,source)=>{
  if(!relations.has(key))relations.set(key,new Map());
  if(key===source||!relations.get(key).has(to))relations.get(key).set(to,{description,source});
 };
 for(const cat of ['org','staff','other','real'])for(const p of db[cat]){
  if(cat==='org'){
   const n=node(p.node);
   Object.assign(p,{cn:n.name,jp:n.jp,bio:n.lead,b:p.brands[0],links:n.refs,job:n.kind});
   for(const [work,ids] of p.roster)for(const i of ids){
    if(!offices.has(i))offices.set(i,[]);
    offices.get(i).push([p.id,work])
   }
  }
  peopleById.set(p.id,p);p.cat=cat;
  for(const g of p.guests||[])guestMap.set(g,p);
 }
 for(const p of [...staff,...other,...real,...idols])for(const [id,text] of p.related||[]){
  const self=p.i||p.id;
  linked(self,id,text,self);linked(id,self,text,self)
 }
 const target=k=>typeof k==='number'?'data-id="'+k+'"':'data-person="'+escape(k)+'"';
 const lookup=k=>peopleById.get(k);
 const tint=p=>p.color||mark(p.b||'as');
 const personImage=(p,big=false)=>{
  if(p.cat==='org'&&window.AtlasLocale?.insignia)return window.AtlasLocale.insignia(p.id);
  const logo=p.cat==='org'&&window.NAVI_MARKS?.logos[p.id==='hatsu'?'school':p.id];
  if(logo)return '<span class="pd-stamp sn-mark"><img src="'+logo.src+'" alt="'+escape(logo.label)+'"></span>';
  if(!p.art)return '<span class="pd-stamp">'+(p.cat==='org'?escape(p.code):p.cat==='real'?'<b>'+escape((p.aliases||[]).find(n=>/^[^ ]{1,5}P$/i.test(n))||p.roman?.split(' ').map(s=>s[0]).join('').slice(0,3).toUpperCase()||p.cn[0])+'</b>':p.cat==='other'?'<b>'+escape(p.cn[0])+'</b>':icon(icons[p.cat],big?46:23))+'</span>';
  // Only frame thumbnails. The detail page and viewer show the full source.
  const [y,zoom]=!big&&p.thumbFocus||[];
  const focus=Number.isFinite(y)&&Number.isFinite(zoom)?'style="object-position:50% '+y+'%;transform-origin:50% '+y+'%;transform:scale('+zoom+')" ':'';
  return '<img alt="" '+focus+(big?'':'loading="lazy" ')+'decoding="async" src="'+src(p.art)+'">'
 };
 const tag=(label,attrs,ico='')=>'<button class="pd-link" '+attrs+'>'+(ico?icon(ico,15):'')+escape(label)+icon('next',13)+'</button>';
 const jumpOrg=k=>tag(orgName(k),target(k),'map');
 const linkOut=([text,url])=>/^https?:\/\//.test(url)?'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(text)+icon('out',13)+'</a>':'';
 const controls=(n,content)=>'<div class="pd-row" role="group" aria-label="'+n+'">'+content+'</div>';
 const brandTag=b=>tag(bname(b),'data-atlas-brand="'+b+'"',b);
 const mini=(id,desc='')=>{
  const p=people.get(id)||lookup(id);
  if(!p)return '';
  const pic=people.has(id)?picture(p,'small',p.art,1,false):'<span class="pd-face" style="--pc:'+tint(p)+'">'+personImage(p)+'</span>';
  return '<button class="pd-chip" '+target(id)+'>'+pic+'<span><b>'+escape(p.cn)+'</b>'+(desc?'<small>'+escape(desc)+'</small>':'')+'</span></button>'
 };
 // Only explicitly linked supporting roles can become inline links.
 function annotate(p,text){
  const matches=[];
  for(const [id] of p.related||[]){
   const person=lookup(id);
   if(!person||person.cn.length<2)continue;
   const start=text.indexOf(person.cn);
   if(start>=0)matches.push({person,start})
  }
  let html='',end=0;
  for(const {person,start} of matches.sort((a,b)=>a.start-b.start||b.person.cn.length-a.person.cn.length)){
   if(start<end)continue;
   html+=Guide.annotate(text.slice(end,start))+'<button class="pd-inline-name" '+target(person.id)+'>'+escape(person.cn)+'</button>';
   end=start+person.cn.length
  }
  return html+Guide.annotate(text.slice(end))
 }
 const relatedList=k=>[...(relations.get(k)||[])].filter(([i])=>name(i));
 function related(k){
  const rows=relatedList(k);
  if(!rows.length)return '';
  return '<section class="pd-kin"><h4>人物关系</h4>'+rows.map(([i,{description,source}])=>{
   const info=people.get(source)||lookup(source);
   const spoiler=/涉及剧情|剧透|核心剧情/.test(description);
   // A folded relationship may have a more specific story reference in
   // either participant's notes than the first general profile link.
   const story=spoiler&&[info,people.get(i)||lookup(i)].flatMap(p=>p.notes||[]).find(n=>
    /剧透/.test(n[1])&&n[2]?.includes(name(i))&&n[2]?.includes(name(k))&&/^https?:\/\//.test(n[3]));
   const cite=story?['剧情资料',story[3]]:info.links?.[0]||info.url&&['资料',info.url];
   const direct=k===source;
   const kin=/^(姐姐|妹妹|哥哥|弟弟|儿子|女儿|孙女|祖父|母亲|父亲|舅舅|主人)/.exec(description);
   const detail=kin?name(direct?i:k)+'是'+name(source)+'的'+description:description;
   const context=direct||kin?'':'<small class="pd-arrow">'+escape(name(source))+' → '+escape(name(k))+'</small>';
   const copy=context+escape(detail.replace('（剧透）',''));
   return '<div>'+mini(i)+'<span>'+(spoiler?'<details><summary>含剧透的关系</summary>'+copy+'</details>':copy)+(cite?' <a href="'+escape(cite[1])+'" target="_blank" rel="noopener noreferrer" aria-label="查看关系资料">'+icon('out',12)+'</a>':'')+'</span></div>'
  }).join('')+'</section>'
 }
 const known=['as','ml','cg','sm','sc','gk','ds','st'];
 const status=p=>p.state||(known.includes(p.b)?'play':p.b==='va'?'stream':'guest');
 const stateNames={play:'已实装',wait:'尚未实装',announced:'已官宣待实装',stream:'直播偶像',guest:'作品对手'};
 const stateTitle=p=>p.b==='va'?'直播与舞台活动':p.b==='rival'?'星耀季节 · 对手阵容':p.b==='ds'?'DS · 主角视角':p.b==='gk'?'学偶 · '+(p.playableFrom?p.playableFrom.replaceAll('-','.')+' 开放培育':status(p)==='wait'?'尚未开放培育':status(p)==='announced'?'已官宣待开放培育':'可培育'):p.b==='st'?'星耀季节 · 可培育':p.b==='sm'?'SideM · 历代游戏收录':p.b==='cg'?'灰姑娘 · 历代游戏收录':bname(p.b)+' · 已实装';
 let section='idols',statusFilter='',scope='',job='',key='',requested='',sheetTab='about';
 function clear(){section='idols';sheetTab='about';scope=job=statusFilter=key=requested=''}
 function fromPath(parts){
  section=titles[parts[1]]?parts[1]:'staff';
  const p=lookup(parts[2]);if(p){section=p.cat;requested=p.id}
  else if(parts[2]&&Object.hasOwn(brands,parts[2]))scope=parts[2]
 }
 function path(){return '#people/'+section+(scope?'/'+scope:'')}
 function sync(){
  const area=$('#people-nav'), visible=!kw&&['idols','people'].includes(page);
  area.hidden=!visible;
  if(visible){
   const cur=page==='idols'?'idols':section;
   area.innerHTML=Object.keys(labels).map(k=>'<button data-dir="'+k+'" aria-pressed="'+(k===cur)+'" aria-label="'+labels[k]+'">'+icon(icons[k],17)+'<span>'+labels[k]+'</span><small>'+short[k]+'</small></button>').join('')
  }
 }
 function visit(cat,b=''){
  if(modal.open)hide();
  Guide.exit();reset();section=cat;
  if(cat==='idols'){page='idols';if(b)brand=b}
  else{page='people';scope=b}
  all();pageTop()
 }
 function shelf(){
  
  const items=more.map(k=>'<button data-brand="'+k+'" style="--pc:'+mark(k)+'" aria-pressed="'+(brand===k)+'">'+icon(k,14)+escape(bname(k))+'</button>').join('');
  return '<div class="pd-extra"><span>其他企划与作品</span>'+items+'</div>'
 }
 function snapshot(){return {section,statusFilter,scope,job,key,sheetTab}}
 function restoreSnapshot(s){if(s){({section,statusFilter,scope,job,key,sheetTab='about'}=s);requested=''}}
 function readParams(v){
  const statusKey=v.get('status');
  if(page==='idols'&&brand==='st'&&unit<0&&Object.hasOwn(starlitRosters,v.get('cast')))starlitPart=v.get('cast');
  if(page==='idols'&&brand!=='st'&&['wait','play','announced'].includes(statusKey)&&!['rival','va'].includes(brand))statusFilter=statusKey;
  if(page==='people'){
   if(v.get('job')&&db[section]?.some(p=>jobs(p).includes(v.get('job'))))job=v.get('job');
   if(v.has('q'))key=v.get('q')
  }
 }
 function filters(){
  if(brand==='st'){
   const rows=Object.keys(starlitRosters).map(k=>'<button data-starlit="'+k+'" aria-pressed="'+(starlitPart===k)+'">'+starlitLabels[k]+'<small>'+starlitRosters[k].length+'</small></button>');
   const note={initial:'奥空心白和来自四个企划的 28 位偶像组成最初的 Project LUMINOUS。',extra:'高垣枫、田中琴叶和田中摩美美随后以追加内容登场。',rival:'DIAMANT 是 961 事务所派出的对手组合。'};
   const urls={initial:'https://starlit-season.idolmaster.jp/idol/',extra:'https://starlit-season.idolmaster.jp/dlc/idol.php',rival:'https://www.961pro.jp/'};
   return '<div class="pd-states st-roles" role="group" aria-label="按星耀季节阵容查看">'+rows.join('')+'</div><div class="st-info">'+note[starlitPart]+' '+linkOut(['出处',urls[starlitPart]])+(starlitPart==='initial'&&unit<0?'<button data-unit="'+units.find(g=>g.name==='Project LUMINOUS').id+'">查看组合与歌曲 '+icon('next',14)+'</button>':'')+'</div>'
  }
  if(brand==='va'||brand==='rival')return '';
  const labels=[['','全部偶像'],['play','已实装'],['wait','尚未实装'],['announced','已官宣待实装']];
  const local=unit>=0?units[unit].members.map(i=>people.get(i)):roster(brand);
  const options=labels.map(([k,v])=>'<button data-state="'+k+'" aria-pressed="'+(k===statusFilter)+'">'+v+(k?'<small>'+local.filter(p=>status(p)===k).length+'</small>':'')+'</button>').join('');
  return '<div class="pd-states" role="group" aria-label="按所选企划的游戏状态筛选">'+options+'</div>'
 }
 function empty(){
  const other=idols.filter(p=>status(p)===statusFilter&&p.b!==brand);
  const text=statusFilter==='announced'?'当前没有已公布培育日期、尚未开放的记录。':brand==='va'?'vα-liv 以直播和舞台为主，游戏状态单独处理。':brand==='rival'?'这里按作品对手收录，不推定在各作都能培育。':'当前范围没有符合条件的偶像。';
  return '<div class="empty"><h3>'+text+'</h3><div class="pd-pills">'+tag('显示全部','data-state=""')+unique(other.map(p=>p.b)).slice(0,3).map(b=>tag(bname(b)+' · '+stateNames[statusFilter],'data-state="'+statusFilter+'" data-switch="'+b+'"')).join('')+'</div></div>'
 }
 function banner(){
  const b=brands[brand],ids=brand==='st'?starlitRosters[starlitPart]:b[4];
  // Rotate each position independently. Project LUMINOUS is ordered by
  // project, so spacing the seats across the roster also mixes projects.
  const day=Math.floor((Date.now()+9*3600000)/86400000);
  const visible=brand==='st'?[0,1,2].map(slot=>ids[(day+slot*Math.ceil(ids.length/3))%ids.length]):ids;
  const pic=visible.map(i=>'<button data-id="'+i+'" aria-label="查看'+name(i)+'">'+picture(people.get(i),'crop')+'</button>').join('');
  return '<section class="pd-banner" style="--pc:'+b[3]+'"><div><small>'+escape(b[2])+'</small><h1>'+escape(b[0])+'</h1><button data-guide="map/'+guideID(brand)+'">查看作品介绍 '+icon('next',14)+'</button></div><div>'+pic+'</div></section>'
 }
 const fields=p=>[p.cn,p.jp,p.yomi,p.roman,p.roman?.split(' ').reverse().join(' '),p.cv,p.cvAlt,...window.AtlasCast.names(p),...jobs(p),jobTitle(p),p.work,p.code,...(p.aliases||[]),...(p.org||[]).flatMap(k=>[orgLabel(k),orgName(k)]),...(p.cat==='org'?[p.id+'pro',p.id+'事务所',p.id+'プロ']:[])].filter(Boolean);
 const terms=p=>[...fields(p),...p.brands.map(bname),p.bio];
 const textMatch=(p,q)=>q.trim().split(/\s+/).every(word=>terms(p).some(t=>searchNorm(t).includes(searchNorm(word))));
 function tile(p,cls=''){
  const item=org.find(t=>p.org?.includes(t.id)&&p.jobs?.[t.id]===job)||
   org.find(t=>p.org?.includes(t.id));
  const line=p.cat==='org'?p.roman:p.cat==='real'?p.job:p.jobs&&p.org.length>1&&!job?jobTitle(p):[item?.code,jobTitle(p,item?.id)].filter(Boolean).join(' · ');
  const summary=p.cat==='org'?p.bio:p.work||p.jp;
  return '<button class="pd-card '+cls+'" data-person="'+p.id+'" style="--pc:'+tint(p)+'"><span class="pd-image">'+personImage(p)+'</span><span class="pd-caption"><small>'+escape(line)+'</small><strong>'+escape(p.cn)+'</strong><span>'+escape(summary)+'</span></span>'+icon('next',16)+'</button>'
 }
 function filtered(){
  return db[section].filter(p=>(!scope||p.brands.includes(scope))&&(!job||jobs(p).includes(job))&&(!key||textMatch(p,key)))
 }
 function results(){
  const list=filtered();
  const count=$('#pd-count');if(count)count.textContent=list.length;
  return list.length?'<div class="grid pd-grid pd-'+section+'">'+list.map(p=>tile(p)).join('')+'</div>':'<div class="empty"><h3>没有符合这些条件的人物</h3>'+tag('清空筛选','data-dir="'+section+'"')+'</div>'
 }
 function sideCast(){
  const rows=other.filter(p=>p.idol&&p.brands.includes(brand));
  if(!rows.length||unit>=0||statusFilter)return '';
  return '<section class="pd-subcast">'+heading('其他作品与剧情中的偶像',rows.length)+controls('剧情角色',rows.map(p=>mini(p.id,jobTitle(p))).join(''))+'</section>'
 }
 function render(){
  const choices=unique(db[section].flatMap(jobs)),valid=[...primary,...more].filter(k=>db[section].some(p=>p.brands.includes(k)));
  const select=(id,label,opts,val)=>'<label class="pd-select"><select id="pd-'+id+'" aria-label="'+label+'"><option value="">'+label+'</option>'+opts.map(([k,v])=>'<option value="'+escape(k)+'" '+(val===k?'selected':'')+'>'+escape(v)+'</option>').join('')+'</select></label>';
  const hero='<header class="pd-banner pd-category" style="--pc:#1475dc"><div><small>人物图鉴</small><h1>'+titles[section]+'</h1><p>'+lead[section]+'</p></div>'+icon(icons[section],92)+'</header>';
  $('#list').innerHTML='<section class="pd-collection">'+hero+'<div class="pd-intro"><h2>'+icon('star',27)+(section==='org'?'机构一览':'人物一览')+' <span class="number" id="pd-count"></span></h2><div class="pd-fields"><label>'+icon('search',17)+'<input type="search" id="pd-filter" placeholder="在此分类内搜索" aria-label="在此分类内搜索" value="'+escape(key)+'"></label>'+select('scope','全部企划',valid.map(b=>[b,bname(b)]),scope)+(section==='org'||!choices.length?'':select('job','全部身份',choices.map(j=>[j,j]),job))+'</div></div><div id="pd-results"></div></section>';
  $('#pd-results').innerHTML=results();
  if(requested){const id=requested;requested='';open(id)}
 }
 const heading=(s,n)=>'<h4>'+escape(s)+(n!=null?'<small> '+n+'</small>':'')+'</h4>';
 function officeContent(p){
  const n=node(p.node),a=staff.filter(s=>s.org.includes(p.id)),sides=other.filter(s=>s.org.includes(p.id));
  const bands=p.groups.map(n=>units.find(g=>g.name===n)).filter(Boolean);
  const show=window.LIVE_DB.shows.find(s=>s.id===p.stage);
  return '<p>'+escape(n.body)+'</p><p class="pd-hint">'+escape(p.more)+'</p>'+
   (a.length?heading('工作人员',a.length)+controls('工作人员',a.map(t=>mini(t.id,jobTitle(t,p.id))).join('')):'')+
   p.roster.map(([label,ids])=>heading(label,ids.length)+controls(label,ids.map(i=>mini(i)).join(''))).join('')+
   (sides.length?heading('其他相关人物')+controls('其他相关人物',sides.map(t=>mini(t.id,t.job)).join('')):'')+
   (bands.length?heading('关联组合与阵容')+controls('组合',bands.map(g=>tag(g.cn==='Project Fairy'?g.cn:tagName(g),'data-unit="'+g.id+'"','people')).join('')):'')+
   heading('进一步了解')+controls('相关资料',tag('全景图与问答','data-guide="map/'+p.node+'"','map')+(p.track?Live.link(p.track):'')+(show?Live.network.trigger(show,icon('live',16)+escape(show.d+' · '+Live.network.fullName(show)),'','pd-link'):'')+org.filter(t=>n.links.includes(t.node)).map(t=>jumpOrg(t.id)).join(''))+
   '<details class="pd-note"><summary>'+escape(n.q)+'</summary><p>'+escape(n.a)+'</p></details>'
 }
 function tagName(g){return g.name}
 const guest=i=>guestMap.get(i);
 const compactGroups=(a,f)=>a.slice(0,4).map(f).join('')+(a.length>4?'<details><summary>另有 '+(a.length-4)+' 条</summary>'+a.slice(4).map(f).join('')+'</details>':'');
 function archive(p){
  if(p.cat==='real'){
   const match=p.credit&&window.IMAS_CREATORS[0].find(a=>a[0]===p.credit&&!a[6]);
   return match&&p.credit?heading('音乐创作')+Credits.button(match[0],icon('music',16)+' 查看歌曲署名 '+icon('next',14),'mu-all'):''
  }
  if(!p.guests?.length)return '';
  const songs=unique(p.guests.flatMap(i=>Live.network.discKeys(i)));
  const shows=window.LIVE_DB.shows.filter(s=>s.cast.some(i=>p.guests.includes(i)));
  return (songs.length?heading('发行曲',songs.length)+'<div class="pd-evidence">'+compactGroups(songs,k=>Live.network.songButton(k,icon('music',15)+escape(Live.network.music.get(k).name),'pd-link'))+'</div>':'')+(shows.length?heading('Live 署名',shows.length)+'<div class="pd-evidence">'+compactGroups(shows,s=>Live.network.trigger(s,icon('live',16)+escape(s.d+' · '+Live.network.fullName(s)+' · '+s.day),'','pd-link'))+'</div>':'')
 }
 function links(p){
  if(!p.links?.length)return '';
  return '<div class="pd-sources">'+p.links.map(linkOut).join('')+'</div>'
 }
 function extra(p){
  const member=offices.get(p.i)||[];
  const roles=member.map(([k,label])=>tag(orgLabel(k)+' · '+label,target(k))).join('');
  return '<div class="pd-idol-ext">'+controls('作品与身份','<span class="pd-status '+status(p)+'">'+escape(stateTitle(p))+'</span>'+roles)+(p.links?.length?links(p):'')+'</div>'
 }
 function open(id,update=true){
  const p=lookup(id);if(!p)return;
  if(update){NaviHistory.push('person');savePrevious()}
  cur=id;activePane='about';if(update)sheetTab='about';
  const tags=[...p.brands.map(brandTag),...(p.org||[]).map(jumpOrg)];
  const detail=p.cat==='org'?officeContent(p):
   '<p class="pd-hint">'+escape(p.bio)+'</p>'+
   (p.notes||[]).map(([h,text])=>/剧透|核心剧情/.test(h)?'<details class="pd-note"><summary>'+escape(h)+'</summary><p>'+escape(text)+'</p></details>':'<article>'+heading(h)+'<p>'+escape(text)+'</p></article>').join('');
  const officialLogo=p.cat==='org'&&window.NAVI_MARKS?.logos[p.id==='hatsu'?'school':p.id];
  if(officialLogo)tags.push(linkOut([officialLogo.label+' · 标志来源',officialLogo.page||officialLogo.url]));
  const art=personImage(p,true);
  const image=p.art?'<button class="pd-portrait" data-illustration="'+id+'" aria-label="查看'+escape(p.cn)+'大图">'+art+'<span class="sn-expand">'+Sky.ic('expand',24)+'</span></button>':'<div class="pd-portrait pd-noart">'+art+'</div>';
  const sub=[p.jp===p.cn?'':p.jp,p.yomi,p.roman].filter(Boolean).map(escape).join(' · ');
  const names=(p.aliases||[]).filter(x=>x!==p.cn&&x!==p.jp&&x!=='高山佑介'&&x!=='高山佑介P').slice(0,4).map(escape);
  const birth=window.NAVI_CALENDAR.birthdays.find(x=>x.id===p.id);
  const bd=birth?'<p>生日　'+Number(birth.md.slice(0,2))+' 月 '+Number(birth.md.slice(3))+' 日　'+linkOut(['生日出处',birth.source])+'</p>':'';
  const deck=page==='people'&&section===p.cat?filtered():db[p.cat],pos=deck.indexOf(p);
  const adjacent=pos>=0&&deck.length>1?[[-1,'上一项'],[1,'下一项']].map(([step,label])=>{
   const near=deck[(pos+deck.length+step)%deck.length];
   return '<button data-pd-step="'+step+'" data-person="'+near.id+'" title="'+escape(near.cn)+'">'+(step<0?Sky.ic('back',16):'')+(p.cat==='org'?label:label.replace('项','位'))+(step>0?Sky.ic('next',16):'')+'</button>'
  }).join(''):'';
  const crumb=`<div class="sn-crumb"><button data-act="${trail.length?'return':'close'}">${Sky.ic('back',16)}返回</button><span>${Sky.ic('next',13)}<button data-dir="${p.cat}">${titles[p.cat]}</button></span>${Sky.ic('next',13)}<strong>${escape(p.cn)}</strong><aside>${adjacent}</aside></div>`;
  const cv=p.cv?`<button class="sn-cv" data-query="${escape(p.cv)}"><b>CV</b>${escape(p.cv)} ${Sky.ic('next',16)}</button>`:'';
  const top=`<div class="pd-top sn-name"><div class="sn-identity">
   <div class="sn-brandname">${escape(p.cat==='real'?p.job+' · 幕后制作团队':p.cat==='org'?p.job:jobTitle(p)+' · 作品角色')}</div>
   <h1 style="--count:${Math.max(5,p.cn.length)}">${escape(p.cn)}</h1>
   <div class="sn-reading">${sub}</div>${cv}</div>
   <div class="sn-tools"><button data-sky="copy" aria-label="复制档案链接">${Sky.ic('share',21)}</button></div></div>`;
  const info=controls('关联入口',tags.join(''))+bd+(p.work?'<p>'+escape(p.work)+'</p>':'')+
   (p.cat!=='org'&&names.length?'<p class="pd-alias">别称与检索名　'+names.join('、')+'</p>':'')+detail+(window.AtlasWorks?.forPerson(p.id)||'')+readingPanel(p.id);
  const panels=[['about',p.cat==='org'?'机构档案':'个人档案',info],['related','人物关系',related(id)],['archive',p.cat==='real'?'音乐创作':'歌曲与 Live',archive(p)],['sources','资料出处',links(p)]].filter(row=>row[2]);
  if(!panels.some(([k])=>k===sheetTab))sheetTab='about';
  const tabs=panels.map(([k,label])=>`<button data-pd-tab="${k}" aria-pressed="${sheetTab===k}" aria-controls="pd-${k}">${label}</button>`).join('');
  const body=panels.map(([k,label,html])=>`<section class="pd-body" id="pd-${k}" aria-label="${label}" ${sheetTab===k?'':'hidden'}>${html}</section>`).join('');
  show(`${profileNav()}<div class="sn-width pd-sheet" style="--pc:${tint(p)};--accent:color-mix(in srgb,var(--pc) 72%,#102550)">
   ${crumb}<div class="sn-layout"><div class="sn-card s-breezy">${Sky.sky}<i class="sn-ring"></i>${image}</div>
   <div class="sn-main">${top}${window.AtlasCast.panel(p)}<div id="sections"><div class="profile-tabs" role="group" aria-label="档案内容"><button data-act="close" class="v21-floatback" aria-label="返回上一页">${icon('back',16)}</button>${tabs}</div>${body}</div>
   <div class="pd-footer">${trail.length?'<button data-act="return" class="previous-person">'+icon('back',16)+'返回'+escape(name(trail.at(-1)[0]))+'</button>':''}<button data-dir="${p.cat}">${titles[p.cat]}${icon('next',15)}</button></div>
   </div></div></div>`,'person');
  modal.setAttribute('aria-label',p.cn+' · '+titles[p.cat]);
  modal.querySelector('.sn-crumb aside').append(modal.querySelector(':scope>.close'));
  modal.tabIndex=-1;modal.focus({preventScroll:true})
 }
 function fromMap(id){
  const orgId=org.find(o=>o.node===id)?.id||({as:'765',ml:'765',cg:'346',sm:'315',sc:'283',gk:'hatsu',va:'876',ds:'876',stella:'961'})[id];
  return '<div class="pd-map-links">'+(orgId?jumpOrg(orgId):'')+(primary.includes(id)?tag('工作人员','data-dir="staff" data-scope="'+id+'"','people'):'')+(id==='main'?tag('事务所与学校','data-dir="org"','map')+tag('人物关系','data-page="relations"','network'):'')+'</div>'
 }
 function resultsFor(q){
  const items=[...staff,...other].filter(p=>textMatch(p,q)).slice(0,8);
  return items.length?'<div class="pd-kin">'+heading('相关角色')+controls('相关角色',items.map(p=>mini(p.id,jobTitle(p))).join(''))+'</div>':''
 }
 function handle(d){
  if(d.pdTab){
   sheetTab=d.pdTab;
   const nav=modal.querySelector('.profile-tabs'),rect=nav.getBoundingClientRect();
   nav.querySelectorAll('[data-pd-tab]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.pdTab===sheetTab));
   modal.querySelectorAll('.pd-body').forEach(panel=>panel.hidden=panel.id!=='pd-'+sheetTab);
   if(rect.top<=1)modal.scrollTop+=nav.parentElement.getBoundingClientRect().top;
   NaviHistory.queue();return true
  }
  if(d.person){open(d.person,!d.pdStep);return true}
  if(d.illustration){NaviHistory.openArt(d.illustration);return true}
  if(d.dir){visit(d.dir,d.scope||'');return true}
  if(d.atlasBrand){visit('idols',d.atlasBrand);return true}
  if(d.state!==undefined){
   if(d.switch){reset();brand=d.switch}
   statusFilter=d.state;all();if(d.switch)pageTop();else $('.pd-states [aria-pressed=true]')?.focus({preventScroll:true});
   return true
  }
  return false
 }
 function change(e){
  const v=e.target.value;
  if(e.target.id==='pd-filter')key=v;
  else if(e.target.id==='pd-scope'){scope=v;Guide.sync()}
  else if(e.target.id==='pd-job')job=v;
  else return;
  $('#pd-results').innerHTML=results()
 }
 modal.addEventListener('keydown',e=>{
  if(dmode!=='person'||!modal.open||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea,.profile-tabs'))return;
  const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(step)modal.querySelector('[data-pd-step="'+step+'"]')?.click()
 });
 document.addEventListener('input',e=>{if(e.target.id==='pd-filter')change(e)});
 document.addEventListener('change',e=>{if(e.target.id==='pd-scope'||e.target.id==='pd-job')change(e)});
 return {annotate,jobTitle,status,personImage,snapshot,restoreSnapshot,readParams,primary,more,resetState:()=>{statusFilter=''},sideCast,sync,render,handle,fromPath,path,clear,open,extra,related,relatedList,name,lookup,guest,fields,terms,fromMap,tile,shelf,banner,guideID,filters,empty,resultsFor,all:[...peopleById.values()],isMatch:p=>!statusFilter||status(p)===statusFilter,images:db.images,offices,staff,org,other,real}
}
