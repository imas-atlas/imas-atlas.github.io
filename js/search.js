'use strict';
// Build indexes on the first search. Filter the same data that backs the destination pages.
window.imasSiteFinder??=(()=>{
 const labels={episode:['分集','book'],media:['作品','book'],shortcut:['功能','map'],event:['发展时间线','clock'],directory:['人物与机构','cards'],person:['偶像','user'],team:['组合与分组','people'],project:['企划与联动','map'],word:['词条与梗','book'],relation:['人物关系','network'],creator:['音乐创作者','music'],song:['歌曲','music'],show:['Live 场次','live']};
 const kind={story:'剧情',official:'官方设定',fan:'社区与梗',cv:'声优互动'};
 const families={'双海姉妹':[10009,10010],'双海亚美真美':[10009,10010],'双海亚美双海真美':[10009,10010],'双海双子':[10009,10010],'双海姊妹':[10009,10010],'双海':[10009,10010],'大崎姐妹':[50005,50006],'花海姐妹':[60001,60010],'双海姐妹':[10009,10010],'久川姐妹':[20131,20132],'城崎姐妹':[20086,20087]};
 Object.assign(families,{'秋月家':[10001,40004],'双海亜美真美':[10009,10010],'双海亜美双海真美':[10009,10010],'亜美真美':[10009,10010],'亚美真美':[10009,10010],'ふたみしまい':[10009,10010]});
 const nodes={main:['IMAS','iM@S','爱马仕'],as:['765AS','本家'],ml:['百万','MLTD','Million Live','ミリシタ'],cg:['灰姑娘','Cinderella Girls','デレマス','デレステ'],sc:['闪彩','シャニマス','Shiny Colors'],gk:['学偶','gakumas','学マス'],sm:['男团'],va:['valiv'],stella:['星耀季節','スタマス','スターリットシーズン','Starlit Season'],moiw:['合同Live','联合Live','M@STERS OF IDOL WORLD'],pj7:['REFRACTIONS','REFRAC7IONS','闪彩重组']};
 const variants={...{"並":"并","亙":"亘","亞":"亚","來":"来","係":"系","俠":"侠","倉":"仓","個":"个","倖":"幸","倫":"伦","偉":"伟","側":"侧","偵":"侦","偽":"伪","傳":"传","傷":"伤","僕":"仆","儀":"仪","儘":"尽","優":"优","兒":"儿","內":"内","凜":"凛","別":"别","則":"则","剛":"刚","創":"创","劇":"剧","劍":"剑","動":"动","務":"务","勝":"胜","勢":"势","協":"协","員":"员","唄":"呗","唸":"念","啓":"启","喬":"乔","嗚":"呜","嘆":"叹","國":"国","園":"园","團":"团","堅":"坚","報":"报","場":"场","塚":"冢","夢":"梦","奧":"奥","奪":"夺","學":"学","宮":"宫","實":"实","寧":"宁","審":"审","寬":"宽","寵":"宠","寶":"宝","將":"将","尋":"寻","對":"对","導":"导","層":"层","岡":"冈","峯":"峰","島":"岛","嵐":"岚","嶽":"岳","巖":"岩","師":"师","帳":"帐","幹":"干","幾":"几","廣":"广","張":"张","強":"强","彈":"弹","彌":"弥","彥":"彦","後":"后","徹":"彻","愛":"爱","慄":"栗","慟":"恸","慶":"庆","憂":"忧","憐":"怜","憲":"宪","憶":"忆","戰":"战","戶":"户","掛":"挂","換":"换","撫":"抚","敵":"敌","昇":"升","時":"时","暉":"晖","暢":"畅","曉":"晓","書":"书","會":"会","朧":"胧","東":"东","査":"查","梔":"栀","條":"条","棟":"栋","棲":"栖","楊":"杨","楓":"枫","業":"业","極":"极","樂":"乐","標":"标","樫":"㭴","樹":"树","橋":"桥","機":"机","橫":"横","櫻":"樱","氣":"气","決":"决","沖":"冲","涼":"凉","淵":"渊","淺":"浅","測":"测","湊":"凑","湯":"汤","準":"准","滅":"灭","漢":"汉","漣":"涟","潤":"润","澤":"泽","濘":"泞","濱":"滨","瀧":"泷","瀨":"濑","灣":"湾","烏":"乌","無":"无","煉":"炼","熱":"热","燈":"灯","燦":"灿","獄":"狱","環":"环","産":"产","異":"异","監":"监","盤":"盘","眞":"真","磯":"矶","礎":"础","礒":"𥐟","禍":"祸","禎":"祯","禦":"御","禮":"礼","種":"种","穀":"谷","窪":"洼","竈":"灶","競":"竞","筆":"笔","節":"节","範":"范","築":"筑","篠":"筿","篤":"笃","籠":"笼","紀":"纪","約":"约","紅":"红","純":"纯","紗":"纱","紘":"纮","紙":"纸","級":"级","紬":"䌷","細":"细","紺":"绀","終":"终","組":"组","絆":"绊","結":"结","統":"统","絶":"绝","網":"网","綺":"绮","綾":"绫","綿":"绵","緋":"绯","緑":"绿","緒":"绪","線":"线","締":"缔","編":"编","練":"练","縛":"缚","總":"总","織":"织","繚":"缭","繪":"绘","纏":"缠","羅":"罗","義":"义","習":"习","聖":"圣","聞":"闻","聰":"聪","脩":"修","莊":"庄","華":"华","葉":"叶","蒼":"苍","蓮":"莲","蔦":"茑","薔":"蔷","藍":"蓝","蘭":"兰","衆":"众","術":"术","衛":"卫","裏":"里","補":"补","製":"制","襲":"袭","見":"见","規":"规","視":"视","親":"亲","計":"计","討":"讨","記":"记","訪":"访","設":"设","証":"证","詞":"词","詠":"咏","詣":"诣","試":"试","詩":"诗","話":"话","誇":"夸","認":"认","誕":"诞","誘":"诱","語":"语","誠":"诚","説":"说","誰":"谁","課":"课","調":"调","談":"谈","諏":"诹","諒":"谅","論":"论","諫":"谏","諭":"谕","諸":"诸","講":"讲","謝":"谢","謹":"谨","譚":"谭","譯":"译","議":"议","譽":"誉","讓":"让","豐":"丰","豬":"猪","貝":"贝","財":"财","販":"贩","貫":"贯","貴":"贵","貿":"贸","賀":"贺","賞":"赏","賢":"贤","賭":"赌","購":"购","贈":"赠","跡":"迹","躍":"跃","車":"车","軍":"军","軟":"软","輔":"辅","輝":"辉","輩":"辈","輪":"轮","輸":"输","輿":"舆","轍":"辙","轟":"轰","這":"这","連":"连","週":"周","進":"进","遊":"游","運":"运","過":"过","達":"达","違":"违","遠":"远","選":"选","遼":"辽","還":"还","邊":"边","鄉":"乡","釘":"钉","針":"针","鈴":"铃","銀":"银","銃":"铳","鋭":"锐","錦":"锦","録":"录","鍋":"锅","鏑":"镝","鏡":"镜","鐘":"钟","鐵":"铁","長":"长","閃":"闪","閉":"闭","開":"开","間":"间","閣":"阁","闇":"暗","關":"关","陣":"阵","陰":"阴","陸":"陆","陽":"阳","隊":"队","階":"阶","際":"际","隱":"隐","雛":"雏","離":"离","難":"难","雲":"云","電":"电","霧":"雾","靜":"静","響":"响","頂":"顶","頃":"顷","順":"顺","須":"须","頑":"顽","領":"领","頭":"头","題":"题","顔":"颜","願":"愿","類":"类","風":"风","颯":"飒","飛":"飞","飯":"饭","飼":"饲","飾":"饰","養":"养","餞":"饯","館":"馆","饗":"飨","馬":"马","駒":"驹","駿":"骏","騎":"骑","驚":"惊","鬚":"须","鬥":"斗","魚":"鱼","鮭":"鲑","鳥":"鸟","鳩":"鸠","鳴":"鸣","鴇":"鸨","鵜":"鹈","鶴":"鹤","鷹":"鹰","鷺":"鹭","鹽":"盐","麗":"丽","齊":"齐","齋":"斋","龍":"龙","龜":"龟"},齋:'斋',齊:'齐',錢:'钱',貓:'猫',輝:'辉',寫:'写',麗:'丽',陽:'阳',姉:'姐',臺:'台',環:'环',業:'业',隱:'隐',請:'请',聽:'听',誰:'谁',總:'总',選:'选',劍:'剑',辦:'办',遠:'远',瀨:'濑',瀬:'濑',蓮:'莲',蓋:'盖',飛:'飞',啟:'启',鶴:'鹤',烏:'乌',綠:'绿',體:'体',檔:'档',雲:'云',淺:'浅',藍:'蓝',靜:'静',觀:'观',問:'问',達:'达',彌:'弥',風:'风',劇:'剧',慶:'庆',輕:'轻',與:'与',綜:'综',隨:'随',廣:'广',陸:'陆',產:'产',將:'将',轉:'转',曉:'晓',綺:'绮',緣:'缘',賽:'赛',練:'练',憶:'忆',華:'华',獨:'独',雙:'双',龍:'龙',響:'响',號:'号',難:'难',網:'网',緋:'绯',條:'条',凜:'凛',愛:'爱',熱:'热',煙:'烟',楓:'枫',蘭:'兰',夥:'伙',絕:'绝',燒:'烧',許:'许',養:'养',蘋:'苹',辭:'辞',賣:'卖',貝:'贝',兩:'两',讓:'让',組:'组',團:'团',姊:'姐',學:'学',園:'园',節:'节',閃:'闪',萬:'万',現:'现',場:'场',葉:'叶',聲:'声',優:'优',榮:'荣',島:'岛',鈴:'铃',櫻:'樱',兒:'儿',媽:'妈',燈:'灯',貴:'贵',宮:'宫',實:'实',織:'织',擔:'担',當:'当',屬:'属',槓:'杠',澀:'涩',夢:'梦',見:'见',亞:'亚',邊:'边',戀:'恋',飲:'饮',飯:'饭',聖:'圣',氣:'气',階:'阶',頭:'头',豬:'猪',髮:'发',戰:'战',隊:'队',屆:'届',樂:'乐',聯:'联',師:'师',藝:'艺',顏:'颜',課:'课',後:'后',馬:'马',蘇:'苏',滿:'满',間:'间',紀:'纪',親:'亲',魚:'鱼',語:'语',話:'话',傳:'传',說:'说',賀:'贺',詩:'诗',書:'书',醬:'酱',桜:'樱',渋:'涩',沢:'泽',澤:'泽',黒:'黑',東:'东',適:'适',関:'关',關:'关',係:'系',靈:'灵',綾:'绫',動:'动',畫:'画',歡:'欢',運:'运',製:'制',陣:'阵'};
 const rx=new RegExp('['+Object.keys(variants).join('')+']','g');
 const fold=t=>(window.AtlasLocale?.fold(t)??String(t??'')).normalize('NFKC').toLowerCase().replace(/@/g,'a').normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replace(rx,k=>variants[k]).replace(/[\s\p{P}\p{S}]/gu,'');
 const keys=arr=>[...new Set(arr.map(fold).filter(Boolean))];
 const record=(x,primary,extra=[])=>({x,primary:keys(primary),secondary:keys(extra).join('|')});
 const household=new Map(Object.entries(families).map(([key,ids])=>[fold(key),ids]));
 let index,last,focus='',limit=24,order='rank';
 const face=p=>picture(p,'small',p.art,1,false);
 const fullName=i=>people.get(i)?.cn||Live.network.name(i);
 const names=(ids,n=5)=>ids.slice(0,n).map(fullName).join('、')+(ids.length>n?' 等 '+ids.length+' 人':'');
 function build(){
  const api=Live.network;
  const person=idols.map(p=>{
   const names=AtlasLookup.names(p);
   const item=record(p,[...names,...AtlasLookup.voices(p),...AtlasLookup.hints(p)],p.notes.map(n=>n[1]));
   item.names=keys(names);
   item.spellings=keys([p.cn,p.jp,p.roman,p.en,p.yomi]);
   return item
  });
  const team=units.map(g=>{
   // Reuse the same aliases as group filters, including temporary units.
   groupMatch(g,'__');const custom=(groupKeys.get(g)||'').split('|');
   return record(g,[tag(g),g.name,g.cn,...custom,...NaviTitles.groupAliases(g)],[g.series,...(g.guests||[])])
  });
  const project=window.NAVI.nodes.map(p=>record(p,[p.id,p.name,p.jp,...(nodes[p.id]||[]),...(/^\d+$/.test(p.id)?[p.id+'pro']:[])]));
  const word=window.NAVI.terms.map(t=>record(t,[t.term,...t.aliases]));
  const relation=window.REL_STORIES.map(t=>record(t,t.spoiler?[]:[t.title,t.label],t.spoiler?[]:[t.body]));
  const song=api.docs.map(d=>record(d,[d.name,d.key],[...d.records.map(t=>t.code),...d.records.map(t=>t.title).filter(t=>t!==d.name),...d.live.map(v=>v.r[1]).filter(t=>t!==d.name)]));
  const show=window.LIVE_DB.shows.map(s=>record(s,[api.fullName(s),s.n,s.g,s.alias,s.d,s.id.startsWith('shinycolors_refrac')?'PJ7':'',s.id.includes('idolworld')?'MOIW'+s.d.slice(0,4):''],[s.v,s.search]));
  const directory=Directory.all.map(p=>record(p,Directory.fields(p),p.brands.map(b=>brands[b]?.[0])));
  const event=window.NAVI.events.map(e=>record(e,[e.title,e.subtitle,e.date,e.date.slice(0,4),e.song,...(e.aliases||[])],[e.type,e.place]));
  // Cast membership belongs to works, not to a performer's primary brand or nicknames.
  const casts=new Map();
  function register(id,parts){
   const roles=new Map(),node=project.find(p=>p.x.id===id);
   if(!node)return;
   for(const [label,ids] of parts)for(const i of ids)if(people.has(i))roles.set(i,label);
   if(roles.size)for(const key of node.primary)casts.set(key,{node:node.x,roles});
  }
  register('stella',[['初始成员',starlitRosters.initial],['追加成员',starlitRosters.extra],['对手 · DIAMANT',starlitRosters.rival]]);
  register('pj7',units.filter(g=>g.series==='PJ: REFRAC7IONS').map(g=>[tag(g),g.members]));
  const voyager=api.music.get(api.songKey('VOY@GER'))?.records.find(t=>t.code==='LACM-24164'&&+t.no===1);
  if(voyager)register('voy',[['五企划联合版',voyager.ids]]);
  register('moiw',[['已收录的合同 Live',window.LIVE_DB.shows.filter(s=>s.g.startsWith('moiw')).flatMap(s=>s.cast)]]);
  const shortcut=AtlasLookup.shortcuts.map(([title,other,action])=>record({title,action},[title,...other]));
  const media=(window.AtlasWorks?.items()||[]).map(w=>record(w,[w.title,w.cn,...(w.aliases||[])],[w.brand,w.kind,w.category]));
  return {api,episode:[],media,shortcut,event,directory,person,team,project,word,relation,creator:[],song,show,casts}
 }
 // A nickname or unique given name can identify a singer. A meme alone cannot.
 function identify(q){
  const exact=index.person.filter(p=>p.names.includes(q));
  if(exact.length)return exact.map(p=>p.x.i);
  if(q.length<2)return [];
  const given=index.person.filter(p=>p.spellings.some(n=>n.endsWith(q)));
  if(given.length===1)return [given[0].x.i];
  const partial=index.person.filter(p=>p.names.some(n=>n.includes(q)));
  return partial.length===1?[partial[0].x.i]:[]
 }
 // In a work query the full name takes priority over a nickname. Keep all
 // equally plausible candidates visible, but never convert them into a duet.
 function membersFor(key){
  const family=household.get(key);
  if(family)return family;
  const full=index.person.filter(p=>p.names.includes(key)).map(p=>p.x.i);
  if(full.length)return full;
  const teams=index.team.filter(t=>t.primary.includes(key));
  if(teams.length===1)return teams[0].x.members;
  if(key.length<2)return [];
  const related=index.person.filter(p=>p.spellings.some(name=>name.startsWith(key)||name.endsWith(key)));
  return related.map(p=>p.x.i)
 }
 function workFor(q){
  const exact=index.casts.get(q);
  if(exact)return {...exact,all:true,ids:[...exact.roles.keys()]};
  for(const [key,cast] of index.casts){
   const rest=q.startsWith(key)?q.slice(key.length):q.endsWith(key)?q.slice(0,-key.length):'';
   if(!rest)continue;
   const ids=membersFor(rest);
   if(ids.length)return {...cast,all:false,ids:ids.filter(i=>cast.roles.has(i))}
  }
 }
 // Only exact group names, family labels and unambiguous people can be
 // expanded. A word inside a person's name (和泉爱依) is not a separator.
 function combinedPeople(raw){
  const compact=fold(raw),family=household.get(compact);
  if(family)return family;
  const read=key=>{
   if(household.has(key))return household.get(key);
   const groups=index.team.filter(t=>t.primary.includes(key));
   if(groups.length===1)return groups[0].x.members;
   const ids=identify(key);
   return ids.length===1?ids:[]
  };
  const parts=raw.normalize('NFKC').trim().split(/\s*(?:×|\+|\s&\s|、|,|，)\s*/u);
  if(parts.length>6||parts.some(t=>!t))return [];
  const readPart=text=>{
   const key=fold(text),whole=read(key);
   if(whole.length)return whole;
   // Try an intact name on both sides before parsing lists of three or more.
   for(let i=1;i<text.length-1;i++){
    if(!'和与與'.includes(text[i]))continue;
    const a=read(fold(text.slice(0,i))),b=read(fold(text.slice(i+1)));
    if(a.length&&b.length)return a.concat(b)
   }
   for(const separator of ['与','和',' ']){
    const slices=text.replaceAll('與','与').split(separator).map(fold).filter(Boolean);
    if(slices.length<2||slices.length>6)continue;
    const matches=slices.map(read);
    if(matches.every(ids=>ids.length))return matches.flat()
   }
   // Preserve old compact queries such as a name immediately before a family label.
   for(const [alias,ids] of household){
    const rest=key.endsWith(alias)?key.slice(0,-alias.length):key.startsWith(alias)?key.slice(alias.length):'';
    if(!rest)continue;
    const other=read(rest);
    if(other.length)return key.endsWith(alias)?other.concat(ids):ids.concat(other)
   }
   return []
  };
  if(parts.length===1&&read(compact).length)return [];
  const sets=parts.map(readPart);
  if(sets.some(ids=>!ids.length))return [];
  const ids=[...new Set(sets.flat())];
  return ids.length>=2&&ids.length<=6?ids:[]
 }
 function lookup(raw){
  if(last?.raw===raw&&last.api===Live.network)return last;
  if(!index||index.api!==Live.network)index=build();
  const q=fold(raw),r=Object.fromEntries(Object.keys(labels).map(k=>[k,new Map()]));
  const add=(k,v,s)=>{if(v&&(r[k].get(v)??100)>s)r[k].set(v,s)};
  const actors=new Set(),titles=NaviTitles.search(raw),matched=NaviTitles.byCredits(raw,titles);
  // A community shorthand can also be part of a person's or a group's name.
  // Keep their earlier results without weakening priority for a formal title.
  const allowNames=!titles.full||titles.best.every(h=>h.score>=40||['fan','zhAlt'].includes(h.type));
  const concerts=window.NaviShows?.lookup(raw),positions=window.NaviShows?.tracks(raw,titles)||new Map();
  const scoped=titles.filters.length>0||titles.best[0]?.type==='stage';
  const work=workFor(q);
  const cast=Live.network.actorIds(raw),voiceHits=new Map();
  const org=Directory.org.find(p=>[p.id,p.cn,p.jp,p.code,...(p.aliases||[]),p.id+'pro',p.id+'事务所'].filter(Boolean).map(fold).includes(q));
  const membership=new Map();
  if(org)for(const [period,ids] of org.roster)for(const i of ids){
   const periods=membership.get(i)||[];periods.push(period);membership.set(i,periods);
   add('person',people.get(i),3.5);
  }
  let peopleQuery=NaviTitles.pair(raw);
  if(!peopleQuery.length&&!work&&!titles.full)peopleQuery=combinedPeople(raw);
  const sameAsTitle=concerts?.strong&&!titles.full;
  for(const [s,hit] of concerts?.hits||[])if(concerts.strong||!titles.full&&!scoped)add('show',s,hit.score);
  for(const [s,indices] of positions)if(indices.length)add('show',s,titles.full?1:4);
  for(const h of titles.best)if(!sameAsTitle&&!peopleQuery.length)add('song',h.d,h.score<40?-.7+h.score/100:1.4+h.score/65);
  if(q){
   for(const p of matched.authors)add('creator',p,1);
   for(const {d} of matched.rows)add('song',d,titles.out.size?4.5:2);
   for(const k of Object.keys(labels)){
    const rows=index[k];
    if(k==='show'&&(concerts||scoped))continue;
    if(k==='song'){
     if(!titles.out.size&&!titles.filters.length&&!titles.minimal){
      for(const {x,secondary} of rows)if(secondary.includes(q))add('song',x,5)
     }
     continue
    }
    for(const {x,primary,secondary} of rows){
     if(primary.includes(q))add(k,x,0);
     else if(allowNames&&primary.some(p=>p.startsWith(q)))add(k,x,2);
     else if(allowNames&&primary.some(p=>p.includes(q)))add(k,x,3);
     else if(allowNames&&q.length>1&&secondary.includes(q))add(k,x,5)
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
   const named=cast.length||peopleQuery.length||scoped?[]:identify(q);
   if(named.length===1){
    for(const [p,v] of r.person)if(v===5)r.person.delete(p);
    for(const [k] of Directory.relatedList(named[0]))if(Directory.lookup(k))add('directory',Directory.lookup(k),4);
    actors.add(named[0]);add('person',people.get(named[0]),0)
   }
   if([...r.word.values()].includes(0)&&!named.length){
    for(const [p,v] of r.person)if(v===0)r.person.set(p,1)
   }
   peopleQuery.forEach(i=>actors.add(i));
   if(actors.size>1&&actors.size<=6){
    const ids=[...actors];
    add('relation',{ids,title:names(ids,6),direct:true},-1);
    ids.forEach(i=>add('person',people.get(i),1))
   }
   const roster=[...actors],together=ids=>roster.length&&roster.every(i=>ids.includes(i));
   for(const [p,v] of r.project)if(v===0)related.add(p.id);
   for(const [g,v] of r.team)if(v===0){
    g.members.forEach(i=>add('person',people.get(i),4));
    for(const title of g.songs)tracks.add(Live.network.songKey(title,g.brand))
   }
   for(const g of units)if(together(g.members))add('team',g,4);
   const codes={'765':['as','ml'],'283':['sc'],'315':['sm'],'346':[],school:[],goku:[],stella:['st']};
   // Exact named groups should connect to all confirmed releases with this line-up.
   const lineup=[...r.team].filter(([g,rank])=>rank===0&&g.members.length>1&&g.kind.includes('组合')).map(([g])=>g.members);
   const selected=new Set([...related].flatMap(k=>codes[k]||[k]));
   for(const p of idols)if(selected.has(p.b))add('person',p,4);
   for(const {x:t} of index.relation)if(together(t.ids))add('relation',t,4);
   for(const {x:d} of index.song){
    const h=titles.out.get(d);
    if(h?.score<40&&!peopleQuery.length){
     const context=NaviTitles.context(h),record=h.t||d.main;
     const orig=context?.ids||(record&&!record.partial?record.ids:[]);
     orig.flatMap(i=>i===-1?[10009,10010]:[i]).forEach(i=>add('person',people.get(i),4));
     if(orig.length>1&&record?.type!=='game'&&!context?.stageOnly)for(const g of units)if(g.members.length===orig.length&&g.members.every(i=>orig.includes(i))&&g.songs.some(t=>Live.network.songKey(t,g.brand)===d.key))add('team',g,4);
     if(!concerts&&h.type!=='code')for(const {s,j} of context?.stages||d.live){
      if(!positions.has(s))positions.set(s,[]);
      positions.get(s).push(j);add('show',s,4)
     }
    }
    if(tracks.has(d.key)||(actors.size||lineup.length)&&d.records.some(t=>!t.partial&&(together(t.ids)||lineup.some(ids=>ids.length===t.ids.length&&!t.guests.length&&ids.every(i=>t.ids.includes(i))))))add('song',d,4)
   }
   for(const {x:s} of index.show){
    if(roster.length===1&&s.visual?.[roster[0]]){
     const at=s.tracks.findIndex(r=>r[0]===s.visual[roster[0]]);
     if(at>=0){positions.set(s,[at]);add('show',s,4)}
    }
    if(together(s.cast)){
     const joint=[];
     if(roster.length>1)for(const [j,r] of s.tracks.entries())if(Live.network.confirmed(r)&&together(r[2])&&!['器乐演奏','管弦乐演奏'].includes(Live.network.trackMeta(r,s)))joint.push(j);
     if(joint.length)positions.set(s,joint);
     add('show',s,joint.length?3:4)
    }
    else if(actors.size&&r.show.get(s)===5)r.show.delete(s)
   }
  }
  // An exact actor name has its own evidence. Do not expand through a
  // character's entire career or fall back to the preferred edition.
  if(cast.length&&!titles.full){
   r.show.clear();positions.clear();r.song.clear();actors.clear();
   for(const id of cast)add('person',people.get(id),0);
   for(const {x:s} of index.show){
    if(s.cast.some(i=>cast.includes(i)&&Live.network.actorMatches(i,s,raw))){
     const js=[];
     s.tracks.forEach((row,j)=>{
      if(Live.network.confirmed(row)&&row[2].some(i=>cast.includes(i)&&Live.network.actorMatches(i,s,raw)))js.push(j);
     });
     if(js.length)positions.set(s,js);
     add('show',s,4)
    }
   }
   for(const {x:d} of index.song){
    const track=d.records.find(t=>cast.some(i=>Live.network.recordActorMatches(t,i,raw)));
    const stages=d.live.filter(({s,j})=>positions.get(s)?.includes(j));
    if(track||stages.length){
     voiceHits.set(d,{t:track,stages});add('song',d,4)
    }
   }
  }
  if(work){
   r.person.clear();
   for(const id of work.ids)add('person',people.get(id),work.all?-1:-2);
   if(work.all)add('project',work.node,-2)
  }
  if(q&&window.AtlasWorks){
   const match=AtlasWorks.query(raw);
   for(const x of match.hits)add('episode',x,x.rank);
   for(const [w,score] of match.found)if(score<4||match.hits.length)add('media',w,score)
  }
  const groups=Object.keys(r).filter(k=>r[k].size).map(k=>{
   const rows=[...r[k].keys()].sort((a,b)=>(k==='person'&&org?Number(membership.has(b.i))-Number(membership.has(a.i)):0)||r[k].get(a)-r[k].get(b));
   return {k,rows,rank:r[k].get(rows[0])}
  }).sort((a,b)=>a.rank-b.rank);
  focus='';limit=24;order='rank';
  return last={raw,work,cast,voiceHits,org,membership,titles,matched,concerts,positions,api:Live.network,actors:[...actors],groups,total:groups.reduce((s,g)=>s+g.rows.length,0)}
 }
 function sorted(rows){
  if(order==='rank')return rows;
  const compare={name:(a,b)=>a.yomi.localeCompare(b.yomi,'ja'),born:(a,b)=>time(a)-time(b),age:(a,b)=>(Number(a.age.match(/\d+/)?.[0])||999)-(Number(b.age.match(/\d+/)?.[0])||999)};
  return [...rows].sort(compare[order])
 }
 function tile(k,x){
  const api=Live.network;
  const shell=(title,sub,art='',meta='')=>(art||'<span class="sf-icon">'+icon(labels[k][1],21)+'</span>')+'<span class="sf-copy"><strong>'+safe(title)+'</strong><span>'+safe(sub)+'</span>'+(meta?'<small>'+safe(meta)+'</small>':'')+'</span>'+icon('next',15);
  const button=(attrs,body)=>'<button class="sf-open" '+attrs+'>'+body+'</button>';
  if(k==='shortcut'){
   const attrs=Object.entries(x.action).map(([key,v])=>'data-'+key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+'="'+safe(v)+'"').join(' ');
   return button(attrs,shell(x.title,'打开'))
  }
  if(k==='person'){
   const role=last.work?.roles.get(x.i);
   const matched=AtlasLookup.voices(x).find(n=>fold(n)===fold(last.raw));
   const credit=matched&&matched!==x.cv?(window.AtlasCast?.label(x,matched)||'其他署名')+' '+matched:x.cv?'CV '+x.cv:'';
   const member=last.membership.get(x.i);
   const orgText=last.org?(member?'机构名册 · '+member.join(' / '):'其他关联 · 非本机构名册'):'';
   const lines=[orgText,role?last.work.node.name+' · '+role:'',brands[x.b][0],x.cn!==x.jp?x.jp:'',x.roman].filter(Boolean).join(' · ');
   return '<div class="sf-idol">'+button('data-id="'+x.i+'"',shell(x.cn,lines,face(x),credit))+heart(x)+'</div>'
  }
  if(k==='directory')return Directory.tile(x,'pd-search');
  if(k==='creator')return Credits.tile(x,undefined,{q:last.raw});
  if(k==='event')return button('data-guide="history/'+x.date.slice(0,4)+'/any/any/'+safe(x.id)+'"',shell(x.title,[x.date,x.subtitle||x.type].join(' · '),'','发展时间线'));
  if(k==='episode')return button('data-work="'+x.id+'"',shell(x.title,x.sub));
  if(k==='media')return button('data-work="'+x.id+'"',shell(x.cn||x.title,[x.brand,x.category,x.year].filter(Boolean).join(' · '),AtlasWorks.iconFor(x.id)));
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
   const h=last.titles.out.get(x),voice=last.voiceHits.get(x);
   const reason=voice?'演唱署名 · '+last.raw:NaviTitles.reason(h);
   const context=voice?{first:voice.stages[0],stages:voice.stages,stageOnly:!voice.t,ids:voice.t?.ids||voice.stages[0].r[2]}:NaviTitles.context(h);
   const hit=voice?.t||h?.t||last.matched.rows.find(row=>row.d===x)?.t||
    (last.actors.length&&x.records.find(t=>!t.partial&&last.actors.every(i=>t.ids.includes(i))))||x.main;
   const credits=context?.ids||(hit&&!hit.partial?hit.ids:[]),known=credits.filter(i=>people.has(i));
   const ordered=[...new Set([...(last.titles.filters||[]).map(f=>f.id).filter(id=>known.includes(id)),...credits])];
   const voices=credits.includes(-1)?'含双海亚美・真美合并署名':known.length!==credits.length?credits.length+' 人署名 · '+known.length+' 位有图鉴':names(ordered,4);
   const stage=context?.first;
   const brand=context?.stageOnly?stage.s.b:hit?.b||x.games[0]?.b||x.live[0]?.s.b;
   const label=brands[brand]?.[0]||(brand==='mix'?'跨企划':'');
   const total=[x.records.length?'发行 '+x.records.length:'',x.games.length?'游戏 '+x.games.length:'',x.live.length?'舞台 '+x.live.length:''].filter(Boolean);
   const found=context?.stageOnly?'现场 '+stage.s.d+' #'+stage.r[0]:hit?.type==='game'||hit?.type==='gamecast'?'游戏名单':hit?.code||'发行版';
   const outside=context?.stageOnly&&stage?.r.external?'跨系列共同出演 · '+stage.r.external:'';
   const sub=context?[label,found,outside,x.live.length?'匹配舞台 '+context.stages.length+' / '+x.live.length:'']:[label,...total];
   return api.songButton(x.key,shell(x.name,sub.filter(Boolean).join(' · ')||'歌曲详情','',[reason,voices].filter(Boolean).join(' · ')),'sf-open',context?.stageOnly?stage:hit,stage)
  }
  if(k==='show'){
   const jointly=last.actors.length>1&&last.actors.every(i=>x.cast.includes(i));
   const positions=last.positions.get(x)||[],j=positions[0],row=x.tracks[j];
   const screen=last.actors.length===1&&row&&x.visual?.[last.actors[0]]===row[0];
   const label=last.cast.length?'本场出演 · '+last.raw:screen?'影像出演':jointly?(row?'同曲合唱':'同场出演'):last.concerts?.hits.get(x)?.reason;
   const cue=row?'第 '+row[0]+' 首 · '+row[1]+(positions.length>1?' 等 '+positions.length+' 首':''):x.v;
   return api.trigger(x,shell(api.fullName(x),[x.d,x.day,label].filter(Boolean).join(' · '),'',cue),j??'','sf-open')
  }
 }
 function render(raw){
  const {groups,total}=lookup(raw);
  const filter=(k,title,n)=>'<button data-finder="filter" data-cat="'+k+'" aria-pressed="'+(focus===k)+'">'+title+' <span>'+n+'</span></button>';
  const twins=last.actors.length===2&&[10009,10010].every(i=>last.actors.includes(i));
  const pair=last.actors.length>1&&last.actors.length<=6;
  const shortcuts=pair?'<div class="sf-joint">'+['sing','disc','both'].map((v,i)=>'<button data-l="joint-open" data-val="'+v+'" data-v="'+last.actors.join(',')+'">'+['同曲合唱','共同录音','同场出演'][i]+icon('next',14)+'</button>').join('')+'</div>':'';
  const work=last.work;
  const castNav=work?.node.id==='stella'&&work.all&&(!focus||focus==='person'||focus==='project')?
   '<nav class="sf-cast" aria-label="星耀季节阵容"><button data-guide="map/stella">星耀季节 · 作品介绍 '+icon('next',14)+'</button>'+
   [['initial','初始阵容'],['extra','追加成员'],['rival','对手 DIAMANT']].map(([id,label])=>'<button data-starlit="'+id+'">'+label+' · '+starlitRosters[id].length+' 人</button>').join('')+'</nav>':'';
  const orgNote=last.org&&(!focus||focus==='person')?'<p class="sf-org-note">'+safe(last.org.cn)+' · 机构名册 '+last.membership.size+' 人，其他关联 '+(groups.find(g=>g.k==='person')?.rows.filter(x=>!last.membership.has(x.i)).length||0)+' 人</p>':'';
  const promo=orgNote+castNav+shortcuts+(!last.titles.full&&groups.some(g=>g.k==='creator')?Credits.teaser(raw):'')+(twins&&Live.twinLink?'<div class="v21-duo">'+Live.twinLink(10009)+'</div>':'');
  const heading='<div class="sf-head"><h2>'+icon('search',23)+'搜索结果</h2><span>共 '+total+' 条</span></div>';
  const directoryLink='<a class="sf-external-index" href="links/?q='+encodeURIComponent(raw.toWellFormed?.()??raw)+'">在站点与社群中查找 '+icon('next',14)+'</a>';
  if(!total)return '<section class="sf">'+heading+'<div class="empty">'+icon('search',34)+'<h3>暂未找到匹配的内容</h3><p>试试全名、日文名或罗马音，也可以删去一个关键词。</p><button data-act="clear" class="primary">重新搜索</button></div>'+directoryLink+'</section>';
  const tabs='<div class="sf-types" role="group" aria-label="搜索结果分类">'+filter('','全部',total)+groups.map(g=>filter(g.k,labels[g.k][0],g.rows.length)).join('')+'</div>';
  const blocks=groups.filter(g=>!focus||g.k===focus).map(({k,rows})=>{
   const [title,glyph]=labels[k],n=rows.length,show=focus?limit:k==='person'?6:3;
   const set=k==='person'?sorted(rows):rows;
   const options=k==='person'&&n>1?'<select id="sf-order" aria-label="偶像排序">'+[['rank','相关度'],['name','五十音序'],['born','按生日'],['age','按年龄']].map(([key,n])=>'<option value="'+key+'" '+(key===order?'selected':'')+'>'+n+'</option>').join('')+'</select>':'';
   const more=n<=show?'':focus?'<button data-finder="more" class="sf-next">继续显示 · 还剩 '+(n-show)+' 条 '+icon('down',15)+'</button>':'<button data-finder="filter" data-cat="'+k+'" class="sf-next">查看全部 '+n+' 条 '+icon('next',15)+'</button>';
   return '<section class="sf-block sf-'+k+'"><div class="sf-heading"><h3>'+icon(glyph,18)+title+' <span>'+n+'</span></h3>'+options+'</div><div class="sf-grid">'+set.slice(0,show).map(x=>tile(k,x)).join('')+'</div>'+more+'</section>'
  });
  return '<section class="sf">'+heading+promo+tabs+blocks.join('')+directoryLink+'</section>'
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
 return {families,nodes,render,snapshot:()=>({focus,limit,order}),restoreSnapshot:(s,q)=>{const r=lookup(q);focus=r.groups.some(g=>g.k===s.focus)?s.focus:'';limit=s.limit;order=['born','name','age'].includes(s.order)?s.order:'rank'},peopleFor:raw=>sorted(lookup(raw).groups.find(g=>g.k==='person')?.rows||[])}
})();
function renderSearch(text){return window.imasSiteFinder.render(text)}
function searchIdolMatches(text){return window.imasSiteFinder.peopleFor(text)}
