'use strict';
function createLive(data){
 const shows=data.shows,guest=data.guests, index=new Map(), events=new Map(),songs=new Map(), entries=new Map(), refs=new Map();
 const rowById=new Map(), original=new Map();
 const meta={mix:['联合 Live','#725de4'],...Object.fromEntries(Object.entries(brands).map(([k,v])=>[k,[v[0],v[3]]])),ot:['其他企划','#49648a']};
 const dest=$('#list'), esc=safe, when=s=>s.d.replaceAll('-','.'), btn=(cmd,body,params='',css='')=>`<button type="button" class="${css}" data-l="${cmd}" ${params}>${body}</button>`;
 const txt=s=>norm(s).replace(/[▽▼★☆♥♡♬♪✩～〜~「」“”{}.,，?？:：()/／\\\[\]]/g,'');
 const oldSongKeys=new Map();
 const spellings=new Map([
  ["勇敢なるキミヘ", "勇敢なるキミへ"],
  ["共鳴世界の存在論(オントロジー)", "共鳴世界の存在論"],
  ["目が逢う瞬間(とき)", "目が逢う瞬間"],
  ["紅白応援V (ビクトリー)", "紅白応援V"],
  ["Do–Dai", "Do-Dai"],
  ["侠気乱舞", "俠気乱舞"],
  ["千夜一夜(Alf Layla wa Layla)", "千夜一夜"],
  ["dans l'obscurité(ドンロプスキュリテ)", "dans l'obscurité"],
  ["紙・心・ペン・心 - SHISHINPENSHIN –", "紙・心・ペン・心 - SHISHINPENSHIN -"],
  ["絆の 夢をのぞいたら", "夢をのぞいたら"],
  ["ロック・ザ・ビートによる Wonder goes on!!", "Wonder goes on!!"],
  ["燃える乙女たちの 命燃やして恋せよ乙女", "命燃やして恋せよ乙女"],
  ["「堕ちる」と「果実」の 堕ちる果実", "堕ちる果実"],
  ["エルドリッチ・ロアテラーによる クレイジークレイジー", "クレイジークレイジー"],
  ["ドリームアウェイによる あいくるしい", "あいくるしい"],
  ["142'sによる オレンジタイム", "オレンジタイム"],
  ["りあむが歌う あんずのうた", "あんずのうた"],
  ["杏が歌う OTAHEN アンセム", "OTAHEN アンセム"],
  ["いっしょに踊ろう ダンス・ダンス・ダンス", "ダンス・ダンス・ダンス"],
  ["高みを目指す Trust me", "Trust me"],
  ["超えつづける2人の バベル", "バベル"],
  ["ヒーローヴァーサスによる ハートボイルドウォーズ", "ハートボイルドウォーズ"],
  ["サイキックヒーツによる 凸凹スピードスター", "凸凹スピードスター"],
  ["炎陣による 純情Midnight伝説", "純情Midnight伝説"],
  ["おめでたい2人の Happy New Yeah!", "Happy New Yeah!"],
  ["PARODY ISLANDによる Happy×2 Days", "Happy×2 Days"],
  ["ビートシューターによる Jet to the Future", "Jet to the Future"],
  ["ゆるふわがーるずの パジャマジャマ", "パジャマジャマ"],
  ["ラブリー眼鏡ーズによる アタシポンコツアンドロイド", "アタシポンコツアンドロイド"],
  ["お料理上手な2人の 恋のHamburg♪", "恋のHamburg♪"],
  ["なぜだか胸が高鳴る オタク is LOVE!", "オタク is LOVE!"],
  ["優等生な3人の Can't Stop!!", "Can't Stop!!"],
  ["メリー・ベルによる Snow Wings", "Snow Wings"],
  ["レイジー・レイジーによる Night Time Wander", "Night Time Wander"],
  ["オトナたちの Next Chapter", "Next Chapter"],
  ["山紫水明による 流星浪漫", "流星浪漫"],
  ["リトルモンスターによる アンデッド・ダンスロック", "アンデッド・ダンスロック"],
  ["VelvetRoseによる D-ark L-ily's Grin", "D-ark L-ily's Grin"],
  ["歌声を重ねて こいかぜ", "こいかぜ"],
  ["みんなで騒ごう！ Starry-Go-Round", "Starry-Go-Round"],
  ["とときら学園 出張版☆ Yes! Party Time!!", "Yes! Party Time!!"],
  ["Welcome!! ミリオン", "Welcome!!"],
  ["FIND YOUR WIND! ミリオン", "FIND YOUR WIND!"],
  ["瑠璃色金魚と花菖蒲 ミリオン", "瑠璃色金魚と花菖蒲"],
  ["鳥籠スクリプチュア ミリオン", "鳥籠スクリプチュア"],
  ["Only One Second ミリオン", "Only One Second"],
  ["Precious Grain ミリオン", "Precious Grain"],
  ["brave HARMONY ミリオン", "brave HARMONY"],
  ["ミラーボール・ラブ シンデレラ", "ミラーボール・ラブ"],
  ["Twin☆くるっ★テール シンデレラ", "Twin☆くるっ★テール"],
  ["あんきら!?狂騒曲 シンデレラ", "あんきら!?狂騒曲"],
  ["AnemoneStar シンデレラ", "AnemoneStar"],
  ["GOIN'!!! シンデレラ", "GOIN'!!!"],
  ["カンパリーナ♡ ミリオン", "カンパリーナ♡"],
  ["Yes! Party Time!! シンデレラ", "Yes! Party Time!!"],
  ["MOON NIGHTのせいにして SideM", "MOON NIGHTのせいにして"],
  ["Howling over the World 学園", "Howling over the World"],
  ["スペードのQ ミリオン", "スペードのQ"],
  ["Next Life 765AS", "Next Life"],
  ["ハッピース DS", "ハッピース"],
  ["きまぐれユモレスク ミリオン", "きまぐれユモレスク"],
  ["無重力シャトル シンデレラ", "無重力シャトル"],
  ["流星群 ミリオン", "流星群"],
  ["Change to Chance SideM", "Change to Chance"],
  ["Beginning Tomorrow SideM", "Beginning Tomorrow"],
  ["スカイスケープノート SideM", "スカイスケープノート"],
  ["My Starry Song SideM", "My Starry Song"],
  ["“HELLO!!” DS", "“HELLO!!”"],
  ["Hotel Moonside シンデレラ", "Hotel Moonside"],
  ["Emergence Vibe ミリオン", "Emergence Vibe"],
  ["We're the one SideM", "We're the one"],
  ["純情Midnight伝説 シンデレラ", "純情Midnight伝説"],
  ["電波感傷 ミリオン", "電波感傷"],
  ["餞の鳥 ミリオン", "餞の鳥"],
  ["SING MY SONG ミリオン", "SING MY SONG"],
  ["眠り姫 765AS", "眠り姫"],
  ["always シンデレラ", "always"],
  ["リローディング ヴイアラ", "リローディング"],
  ["GR@TITUDE IMAS", "GR@TITUDE"],
  ["Age14が歌う リトルリドル", "リトルリドル"],
  ["凸と凹？が駆け抜ける 凸凹スピードスター", "凸凹スピードスター"],
  ["友情で繋ぐ Go Just Go!", "Go Just Go!"],
  ["夜20時すぎの Joker", "Joker"],
  ["志希とちとせの饗宴 双翼の独奏歌", "双翼の独奏歌"],
  ["加蓮が体力の限り歌う 毒茸伝説", "毒茸伝説"],
  ["なんぼでも笑える なんどでも笑おう", "なんどでも笑おう"],
  ["絆の Secret Daybreak", "Secret Daybreak"],
  ["周子・夕美による 不埒なCANVAS", "不埒なCANVAS"],
  ["3 LAND MEDLEY 星環世界", "星環世界"],
  ["3 LAND MEDLEY かぼちゃ姫", "かぼちゃ姫"],
  ["3 LAND MEDLEY トロピカルガール", "トロピカルガール"],
  ["Serendipityなメンバーによる Shine!!", "Shine!!"],
  ["ギャル友による Radio Happy", "Radio Happy"],
  ["ヤンキーが歌う Can't Stop!!", "Can't Stop!!"],
  ["オトメたちが歌う ススメ☆オトメ 〜jewel parade〜", "ススメ☆オトメ 〜jewel parade〜"],
  ["お嫁さんにしたいアイドルNo.1が歌う エヴリデイドリーム", "エヴリデイドリーム"],
  ["フレッシュな GOIN'!!!", "GOIN'!!!"],
  ["ROCK THE BEATによる Lunatic Show", "Lunatic Show"],
  ["ダークイルミネイト飛鳥 華蕾夢ミル狂詩曲〜魂ノ導〜", "華蕾夢ミル狂詩曲〜魂ノ導〜"],
  ["女神が歌う ヴィーナスシンドローム", "ヴィーナスシンドローム"],
  ["ブルーナポレオンによる Nation Blue", "Nation Blue"],
  ["アブナイ炎陣による Absolute NIne", "Absolute NIne"],
  ["new generationsが歌う Trancing Pulse", "Trancing Pulse"],
  ["パッションが歌う 咲いてJewel", "咲いてJewel"],
  ["クールが歌う 明日また会えるよね", "明日また会えるよね"],
  ["キュートが歌う きみにいっぱい☆", "きみにいっぱい☆"],
  ["メロウ・イエローによる Happy×2 Days", "Happy×2 Days"],
  ["ドーナツによる ショコラ・ティアラ", "ショコラ・ティアラ"],
  ["愛情たーっぷりな Naked Romance", "Naked Romance"],
  ["森久保が歌う あんずのうた", "あんずのうた"],
  ["子供達による みんなのきもち", "みんなのきもち"],
  ["3人娘による 花簪 HANAKANZASHI", "花簪 HANAKANZASHI"],
  ["セクシーが歌う DOKIDOKIリズム", "DOKIDOKIリズム"],
  ["あんきらによる shabon song", "shabon song"],
  ["LOVE LAIKAが歌う -LEGNE- 仇なす剣 光の旋律", "-LEGNE- 仇なす剣 光の旋律"],
  ["絆の Never say never", "Never say never"],
  ["パッションが歌う Nation Blue", "Nation Blue"],
  ["クールが歌う アタシポンコツアンドロイド", "アタシポンコツアンドロイド"],
  ["キュートが歌う Orange Sapphire", "Orange Sapphire"],
  ["隣に・・・ (After the Mis”sing” Night Recording)", "隣に・・・"],
  ["いっぱいいっぱい (After the Mis”sing” Night Recording)", "いっぱいいっぱい"],
  ["スタ→トスタ→ (T”wink”le Stars Recording)", "スタ→トスタ→"],
  ["dans l'obscurit?", "dans l'obscurité"],
  ["?気乱舞", "俠気乱舞"],
  ["重力シャトル", "無重力シャトル"],
  ["2 おめざめめーめー", "おめざめめーめー"],
  ["φωφver!!", "ØωØver!!"],
  ["Side 藍、紅、二藍", "四心争乱 -天地一指-"],
  ["Side 若草", "四心争乱 -天地一指-"],
  ["Side 花葉", "四心争乱 -天地一指-"],
  ['ギュッとMilky Way','ギュっとMilky Way'],
  ['神様のBirthday','神さまのBirthday'],['永遠(とわ)なる四銃士','永遠なる四銃士'],
  ['そして僕らは旅に出る','そしてぼくらは旅にでる'],['そして僕らは旅にでる','そしてぼくらは旅にでる'],
  ['315プロダクション社歌','嗚呼、情熱に星は輝く 〜315プロダクション社歌〜'],
  ['We with your smile','We wish your smile'],['THE IDOLM@STER 2nd mix','THE IDOLM@STER'],
  ['THE IDOLM@STER 初星-mix','THE IDOLM@STER'],['アイル - Harmonized ver.','アイル']
 ].map(([a,b])=>[txt(a),txt(b)]));
 // Identical titles belonging to different works must not share credits.
 const homonyms=new Map([
  ['EVERLASTING','cg'],['HELL-O','sc'],['Be proud','gk'],['Karma','sc'],['LOVE&JOY','cg'],
  ['花','cg'],['SWEET MEMORIES','cg'],['ONE LIFE','sm'],['メッセージ','sc'],['恋','as'],['Resolution','as']
 ].map(([s,b])=>[txt(s),b]));
 function songKey(s,b=''){
  // Keep the stage title and the printed track name on display, even when their links are shared.
  const base=s.replace(/\s*(?:[~〜～]For SS3A rearrange Mix[~〜～]|-\d+ colors-)$/i,'').replace(/\s*[(（](?:M@STER VERSION|GAME VERSION|short ver\.?|short version|フルver\.?|LIVE VERSION)[）)]/ig,'');
  const k=txt(base.replace(/\s*[(（](?:TV SIZE|GAME SIZE|アコースティックver\.?|[^()（）]{0,65}(?:ver\.?|version|バージョン|REMIX|ChoruSp@rkle!! MIX)|REM@STER-[AB]|アンケート\d位)[）)]\s*$/i,'')
   .replace(/\s*(?:GAME Ver\.?|REM@STER-[AB]|[−\-－]?(?:Jazz |For SS3A |[^\s-]+ )?Rearrange MIX[−\-－]?|[-－]MR (?:re)?mix[-－]?|〜TV ARRANGE〜)$/i,'')).replace(/["”\uFE0E\uFE0F]/g,'');
  // Legacy URLs use the former typo. Display the verified title.
  if(k==='合縁事変'||k==='合缘事变')return '合緑事変';
  if(/^[异異]次元[⭐❤]*bigbang$/u.test(k))return '異次元⭐❤bigbang';
  if((k==='star'&&/^STAR(?:\s*[(（][^)）]*[)）])?$/u.test(s.trim()))||k==='star〔cover〕')return 'star〔cover〕';
  if(homonyms.has(k)){
   const branch=homonyms.get(k);
   if(b===branch||(!b||b==='mix'||b==='ot')&&['EVERLASTING','HELL-O','Karma','SWEET MEMORIES','ONE LIFE','LOVE&JOY'].includes(s.trim()))return k+'〔'+branch+'〕';
   return k
  }
  return spellings.get(k)||oldSongKeys.get(k)||k||txt(base)||norm(s)
 }

 // Only these two set lists append the brand to each title. Retain the printed
 // titles on the show page and route the former keys to the underlying work.
 for(const s of shows)if(/^idolmaster_orchestra_concert_2022_day[12]~0$/.test(s.id)){
  for(const [,printed] of s.tracks){
   const title=printed.replace(/ (?:765AS|シンデレラ|ミリオン|SideM|シャニ)$/,'');
   if(title!==printed)oldSongKeys.set(txt(printed),songKey(title))
  }
 }
 const name=i=>i===-1?'双海姐妹（合并署名）':people.get(i)?.cn||guest[i]?.[0]||'特别嘉宾';
 const actor=(i,s)=>s.cv?.[i]||people.get(i)?.cv||guest[i]?.[1]||'';
 // Cast names select a performer, not every performer of the role. Keep
 // character-only credits searchable by role, including when CV is unknown.
 const castNames=new Map(),castKeys=new Map(),byActor=new Map();
 const castKey=v=>searchNorm(v).replace(/髙/g,'高');
 function actorKeys(value){
  if(!castKeys.has(value))castKeys.set(value,[value,...(window.AtlasCast?.aliases(value)||[])].filter(Boolean).map(castKey));
  return castKeys.get(value)
 }
 function registerActor(i,value){
  if(!value)return;
  if(!castNames.has(i))castNames.set(i,new Set());
  castNames.get(i).add(value);
  for(const k of actorKeys(value)){
   if(!byActor.has(k))byActor.set(k,new Set());
   byActor.get(k).add(i)
  }
 }
 for(const p of idols)for(const value of [p.cv,...(window.AtlasCast?.names(p)||[])])registerActor(p.i,value);
 for(const s of shows)for(const [i,value] of Object.entries(s.cv||{}))registerActor(+i,value);
 const actorIds=q=>[...(byActor.get(castKey(q))||[])];
 function actorMatches(i,s,q){
  return !s.visual?.[i]&&actorKeys(actor(i,s)).includes(castKey(q))
 }
 function recordActorMatches(t,i,q){
  if(!t.ids.includes(i)||t.partial)return false;
  const names=castNames.get(i),key=castKey(q);
  if(!names||!byActor.get(key)?.has(i))return false;
  // A changed cast needs evidence printed for this edition. Never infer a
  // singer from the reissue date or from the latest profile.
  if([...names].every(v=>actorKeys(v).includes(key)))return true;
  const credit=castKey(t.artist);
  return [...names].some(v=>actorKeys(v).includes(key)&&actorKeys(v).some(n=>credit.includes(n)))
 }
 const count=i=>(entries.get(i)||[]).length;
 const listYear=s=>s.d.slice(0,4);
 const yr=Array.from(new Set(shows.map(listYear)));
 const alias=s=>s.id.startsWith('shinycolors_refrac')?'pj7 闪彩 重组':s.g.startsWith('moiw')?'MOIW'+listYear(s)+' 合同':s.id.includes('shanghai')?'上海':s.id.startsWith('million6th092')?'ssa追加':'';
 const title=s=>s.n.replace(/^THE IDOLM@STER\s*/i,'').replace(/^(SHINY COLORS|MILLION LIVE!|CINDERELLA GIRLS|SideM|学園アイドルマスター)\s+/i,'').replace(/\s*\[DAY\d\]$/i,'').replace(/\s*\d日目$/,'').trim()||s.n;
 const omitDay=(text,s)=>text.replace(/\s*[\[【(（]?(DAY\s*\d+)[\]】)）]?\s*$/i,(all,day)=>s.day.replace(/\s/g,'').toUpperCase().split('·')[0]===day.replace(/\s/g,'').toUpperCase()?'':all).trim()||text;
 const fullName=s=>omitDay(s.sub||title(s),s);
 function add(m,k,v){if(!m.has(k))m.set(k,[]);m.get(k).push(v)}
 for(const p of idols){
  for(const r of songIndex.get(p.i)){
   const k=songKey(r.name,p.b);
   if(!k)continue;
   if(!original.has(k))original.set(k,[]);
   let ar=original.get(k);
   if(!ar.some(x=>x.ids===r.ids||x.ids.join()===r.ids.join()))ar.push(r)
  }
 }
 for(const s of shows){
  index.set(s.id,s);add(events,s.g,s);
  s.search=txt([s.cast.flatMap(i=>Directory.guest(i)?Directory.fields(Directory.guest(i)):[]).join(' '),s.n,s.day,s.v,s.d,s.sub,s.alias,Object.values(s.external||{}).join(' '),alias(s),meta[s.b][0],s.g].join(' '));
  for(const i of s.cast)add(entries,i,s);
  if(s.visual) s.search+=txt(Object.keys(s.visual).map(i=>name(+i)).join(' '));
  s.tracks.forEach((r,j)=>{
   const k=songKey(r[1],s.b==='mix'?people.get(r[2][0])?.b:s.b);if(!k.includes('〔'))oldSongKeys.set(txt(r[1]),k);r.key=k;
   // Cross-series credits refer to performers outside the local character index.
   r.external=s.external?.[r[0]]||'';
   const rec={r,j,s};add(songs,k,rec);rowById.set(s.id+':'+j,rec);
   for(const i of r[2])add(refs,i,rec)
  })
 }
 const byDay=(x,y)=>x.d.localeCompare(y.d)||(Number(x.id.split('~')[1])-Number(y.id.split('~')[1]))||x.day.localeCompare(y.day,'zh-Hans-CN',{numeric:true});
 for(const a of events.values())a.sort(byDay);
 let pairYear='',pairBrand='',pairOnly=false;
 const pairReset=()=>{pairYear='';pairBrand='';pairOnly=false};
 const pairYears=[...new Set(yr.concat(window.DISCS.albums.map(a=>a[1]?.slice(0,4)).filter(Boolean)))].sort().reverse();
 let route='home',selected='',active=false,focusRow='',mode='all',category='',year='',limit=18,scope='all',peoplePick=[],joint='both',historyMode='',opened=[],stack=[],backProfile=null,highlight=null;
 let hideFull=false,stageForm='';
 let personal={}, timer=null,tick=0,running=false,anchor=0,now=0,last=-1,clockError='',spotlight=0;
 // Recordings and performance history share one title key. Only credited recordings enter the joint index.
 const discTypes={cd:'CD',digital:'数字发行',solo:'Solo 版',cover:'翻唱',arrange:'改编 / Remix',short:'游戏剪辑版 CD',game:'游戏可选',gamecast:'游戏曲目'};
 const musicMeta={...meta,mix:['跨企划','#725de4']};
 const music=new Map(),bySinger=new Map(),discData=window.DISCS;
 const gameOnly=t=>t.type==='game'||t.type==='gamecast';
 const extraName=i=>name(i);
 const groupName=b=>musicMeta[b]?.[0]||'其他';
 const pretty=n=>n.toLocaleString('en-US');
 const isRoster=t=>t.ids.length+t.guests.length>0&&!t.partial;
 const rowRank=t=>({cd:0,digital:1,cover:2,solo:3,short:4,arrange:5,gamecast:6,game:7})[t.type]??8;
 const recSort=(x,y)=>(x.date||'9999').localeCompare(y.date||'9999')||rowRank(x)-rowRank(y)||x.no.localeCompare(y.no,'ja',{numeric:true});
 function songDoc(k,n){
  if(!music.has(k))music.set(k,{key:k,name:n,records:[],games:[],live:songs.get(k)||[],brands:new Set(),refs:original.get(k)||[]});
  return music.get(k)
 }
 let trackId=0;
 for(const [song,variant,al,no,b,type,ids,guests,artist,partial] of discData.tracks){
  const k=songKey(song,b),doc=songDoc(k,song);
  const [album,date,code,url,second]=discData.albums[al];
  const t={row:trackId++,name:song,title:variant||song,album,date,code,url,second,no,b,type,ids,guests,artist,partial,unitName:album,key:k};
  doc.brands.add(b);(gameOnly(t)?doc.games:doc.records).push(t);
 }
 for(const [k,a] of songs)songDoc(k,a[0].r[1]);
 for(const [k,a] of original)songDoc(k,a[0].name);
 const verifiedFirst=new Map();
 for(const [row,name,code,no,ids,url,note] of window.NAVI_ORIGINS||[]){
  const r=discData.tracks[row];
  if(!r||r[0]!==name||discData.albums[r[2]][2]!==code||r[3]!==no||r[6].join()!==ids.join()||r[7].length||r[9])continue;
  verifiedFirst.set(row,{url,note})
 }
 // Editorial notes are independent of the selected recording and stage.
 const backgrounds=new Map(Object.entries(data.recordings||{}).map(([name,entry])=>[songKey(name),entry]));
 const docs=Array.from(music.values());
 for(const doc of docs){
  const {records,live,games,refs}=doc;
  records.sort(recSort);
  doc.main=records.find(t=>['cd','digital'].includes(t.type)&&isRoster(t))||records.find(isRoster)||records[0];
  const first=records.find(t=>verifiedFirst.has(t.row)); if(first)doc.main=first;
  if(doc.main)doc.name=doc.main.name;
  doc.evidence=first?verifiedFirst.get(first.row):null; doc.known=!!doc.evidence;
  for(const t of records)for(const i of t.ids)if(!t.partial)add(bySinger,i,t);
  const ids=new Set();
  for(const t of [...records,...games])for(const i of t.ids)ids.add(i);
  for(const {r,s} of live){if(!records.length)doc.brands.add(s.b);for(const i of r[2])ids.add(i)}
  if(!live.length&&!records.length&&!games.length)for(const t of refs)for(const i of t.ids)ids.add(i);
  for(const i of ids)if(people.has(i))doc.brands.add(people.get(i).b);
  doc.ids=ids;
  doc.date=records.filter(r=>r.date)[0]?.date||games.find(t=>t.date)?.date||live.at(-1)?.s.d||'';
  doc.alts=[...new Set([...records,...games].flatMap(t=>[t.title,t.code,t.album,t.artist]).concat(live.map(t=>t.r[1]),refs.map(t=>t.unitName)))].filter(Boolean).map(txt);
  doc.search=Array.from(doc.brands).map(b=>txt(b+' '+groupName(b)+' '+(brands[b]?.[5]||'')));
 }
 const editions=docs.reduce((n,d)=>n+d.records.length,0),gameTotal=discData.tracks.length-editions;
 const picks=['なんどでも笑おう','CRYST@LOUD','アイ NEED YOU（FOR WONDERFUL STORY）','READY!!','お願い！シンデレラ','Thank You!','DRIVE A LIVE','Spread the Wings!!','初','“HELLO!!”','異次元★♥BIGBANG'].map(s=>songKey(s));
 const six=[10002,20084,30004,40034,50011,60001];
 function coverTrio(){
  const today=new Date(),offset=Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000);
  if(!category)return [0,1,2].map(j=>six[(offset+j)%six.length]);
  const pool=idols.filter(p=>p.b===category&&bySinger.has(p.i)).map(p=>p.i);
  return pool.length===1?[null,pool[0],null]:[0,1,2].map(j=>j<pool.length?pool[(offset+j)%pool.length]:null)
 }
 const priority=k=>picks.includes(k)?picks.indexOf(k):50;
 const focusIds=d=>d.main?.ids.length?d.main.ids:d.games.find(t=>t.ids.length)?.ids||d.live.find(x=>x.r[2].length)?.r[2]||d.refs[0]?.ids||[];
 function recordingMatches(ids,filter=false){
  if(ids.length<2)return [];
  const result=[],seen=new Set();
  for(const t of bySinger.get(ids[0])||[]){
   if(!ids.every(i=>t.ids.includes(i)))continue;
   if(filter&&((pairYear&&t.date?.slice(0,4)!==pairYear)||(pairBrand&&t.b!==pairBrand)||(pairOnly&&(t.ids.length!==ids.length||t.guests.length))))continue;
   const full=t.key+'_'+[...t.ids].sort().join()+'_'+[...t.guests].sort().join();
   if(seen.has(full))continue;
   seen.add(full);
   result.push(t)
  }
  return result.sort((a,b)=>priority(a.key)-priority(b.key)||recSort(b,a))
 }
 const summaryText=d=>[d.records.length?'发行 '+d.records.length:'',d.games.length?'游戏 '+d.games.length:'',d.live.length?'Live '+d.live.length:''].filter(Boolean).join('　')||'人物图鉴';
 function artistNames(t){
  return t.ids.length||t.guests.length?[...t.ids.map(extraName),...t.guests].join('、'):t.artist
 }
 function brief(d,full=false,reason='',stage=null,count=null,stageFirst=!!stage,record=d.main){
  const t=stageFirst?null:record;
  const ids=stageFirst?stage.r[2]:t?t.ids:focusIds(d),peopleLine=t?artistNames(t):ids.map(extraName).join('、');
  const notes=[reason];
  if(stageFirst&&stage.r.external)notes.push('跨系列共同出演 · '+stage.r.external);
  if(!full&&t?.code&&(category||reason.includes('品番')))notes.push([reason.includes('品番')?'':t.code,t.no?'曲序 '+t.no:''].filter(Boolean).join(' '));
  if(t&&!t.ids.length&&!t.guests.length)notes.push('仅列整体署名');
  if(!full&&kw&&actorIds(kw).length){
   const i=ids.find(id=>stageFirst?actorMatches(id,stage.s,kw):t&&recordActorMatches(t,id,kw));
   if(i!=null){
    const credit=[...(castNames.get(i)||[])].find(n=>actorKeys(n).includes(castKey(kw))&&castKey(t?.artist||'').includes(castKey(n)));
    notes.push(stageFirst?'本场署名 · '+actor(i,stage.s):credit?'演唱署名 · '+credit:'角色配音 · '+kw)
   }
  }
  if(!full&&category&&(stageFirst?stage.s.b:t?.b)===category){
   notes.push(stageFirst?'本企划公演':t&&gameOnly(t)?'本企划游戏收录':'本企划发行')
  }else if(!full&&category){
   const members=ids.filter(i=>people.get(i)?.b===category);
   if(members.length)notes.push(groupName(category)+(stageFirst?' · 本场演唱':t?.type==='game'?' · 游戏可选':' · 本版演唱')+' · '+members.slice(0,3).map(name).join('、')+(members.length>3?'等 '+members.length+' 人':''))
  }
  reason=notes.filter(Boolean).join(' · ');
  const brand=stageFirst?stage.s.b:t?.b||d.games[0]?.b||d.live[0]?.s.b||[...d.brands][0];
  const summary=count!=null&&d.live.length?'匹配舞台 '+count+' / '+d.live.length:summaryText(d);
  const type=stageFirst?stage.s.d+' #'+stage.r[0]+' · ':t?(d.known&&t===d.main?'原唱 · ':discTypes[t.type]+' · '):d.games.length?'游戏 · ':d.live.length?'Live · ':'图鉴 · ';
  return songButton(d.key,`<span class="mu-strip" style="--ink:${musicMeta[brand]?.[1]||'#5381ca'}"><span class="mu-tag">${esc(groupName(brand))}</span><small>${esc(summary)}</small></span>
   <strong>${esc(d.name)}${icon('next',15)}</strong>
   <span class="mu-portrait">${ids.length?faces(ids,full?8:5):icon('music',20)}</span>
   <span class="mu-artists">${esc(type)}${esc(peopleLine||(!t&&(stage?.r[3]||d.live[0]?.r[3]))||'查看署名')}</span>${reason?'<span class="mt-why">'+esc(reason)+'</span>':''}`,'mu-tile'+(full?' mu-hit':''),stageFirst?stage:t,stage)
 }
 let genre='',order='',reference=0,stagePick=-1;
 // Stable track IDs identify the detail's lead edition independently of the comparison selectors.
 let leadRow=-1,sourceStage='',versionType='',expandedRows=[],backToVersions=false;
 const leadVersion=d=>d.records.find(t=>t.row===leadRow)||d.games.find(t=>t.row===leadRow)||d.main;
 const rowToken=({s,r,j})=>s.id+':'+r[0]+(s.tracks.findIndex(x=>x[0]===r[0])!==j?'.'+j:'');
 const belongsTo=(t,b)=>!b||t.b===b||t.ids.some(i=>people.get(i)?.b===b);
 const twinIds=[10009,10010],isTwin=i=>twinIds.includes(i);
 const collective=q=>['双海姐妹合并署名','双海姐妹合併署名','双海姉妹合算','双海姉妹合併署名'].map(txt).includes(txt(q));
 const formats=[['','全部版本'],['record','正式发行'],['solo','Solo 版'],['cover','翻唱'],['arrange','改编 / Remix'],['game','游戏收录'],['live','有 Live'],['compare','发行 + Live'],['missing','仅 Live']];
 function filterMusic(query,kind='',brand='',order=''){
  const titles=NaviTitles.search(query),cr=NaviTitles.byCredits(query,titles),creditHits=new Map(cr.rows.map(x=>[x.d,x]));
  const q=txt(query),cast=!titles.full&&!titles.filters.length&&q?actorIds(query):[];
  const ids=cast.length?cast:!titles.full&&!titles.filters.length&&q?filterIds(norm(query)):[];
  if(ids.length===0&&q&&!titles.full&&!titles.filters.length)ids.push(...Directory.all.filter(p=>p.guests?.length&&Directory.fields(p).some(x=>txt(x)===q)).flatMap(p=>p.guests));
  const exact=cast.length||ids.includes(-1)||ids.some(i=>roleKeys.get(i)?.includes(searchNorm(query)));
  const liveOnly=kind==='live'||kind==='missing',needsStage=liveOnly||kind==='compare';
  const allows=t=>!kind||liveOnly||(kind==='record'||kind==='compare')&&!gameOnly(t)||kind===t.type||kind==='game'&&gameOnly(t);
  const matchesStage=({s,r})=>!brand||s.b===brand||r[2].some(i=>people.get(i)?.b===brand);
  const hits=[];
  for(const d of docs){
   if(brand&&!d.brands.has(brand)||needsStage&&!d.live.length||kind==='missing'&&(d.records.length||d.games.length))continue;
   const title=titles.out.get(d),credit=title||cast.length?null:creditHits.get(d);
   const singer=!title&&!credit&&ids.some(i=>d.ids.has(i));
   if(!title&&!credit&&(titles.filters.length||titles.full||q&&(exact&&!singer||titles.minimal&&!exact)))continue;
   const metadata=q&&!title&&!credit&&!singer&&!d.search.some(v=>v.includes(q));
   if(metadata&&!d.alts.some(v=>v.includes(q)))continue;
   // Never satisfy a query on one edition and its filter on a different one.
   // When a title also exists on stage, keep both independently addressable.
   const accepts=t=>allows(t)&&belongsTo(t,brand)&&(!title?.accept||title.accept(t))&&
    (!credit||credit.entries.some(e=>e.tracks.includes(t)))&&
    (!singer||!t.partial&&ids.some(i=>t.ids.includes(i)&&(!cast.length||recordActorMatches(t,i,query))))&&
    (!metadata||[t.title,t.album,t.code,t.artist,...t.guests].some(v=>v&&txt(v).includes(q)));
   const record=[title?.t,credit?.t,d.main,...d.records,...d.games].find(t=>t&&accepts(t));
   if(!record&&(kind&&!liveOnly||title?.type==='code'||credit||titles.filters.some(f=>f.album)))continue;
   const stages=!title?.album&&(title?.stage||singer||brand||metadata)?d.live.filter(x=>matchesStage(x)&&
    (!title?.stage||title.stage(x))&&(!singer||confirmed(x.r)&&ids.some(i=>x.r[2].includes(i)&&(!cast.length||actorMatches(i,x.s,query))))&&
    (!metadata||!!record||txt(x.r[1]).includes(q))):null;
   if(needsStage&&stages&&!stages.length)continue;
   const stage=stages?.[0];
   if(!stage&&!record&&(singer||title?.accept||metadata||brand)&&!(d.refs.length&&!d.records.length&&!d.games.length&&!d.live.length&&!cast.length))continue;
   const stageFirst=!!stage&&(liveOnly||!record||title?.type==='stage');
   const rank=title?title.score/23:credit?4.5:!q?0:singer?5:7;
   hits.push({d,rank,stage,stageFirst,record,count:stages?.length})
  }
  hits.sort(({d:a,rank:x},{d:b,rank:y})=>x-y||(order==='latest'?b.date.localeCompare(a.date):order==='name'?a.name.localeCompare(b.name,'ja'):order==='live'?b.live.length-a.live.length:order==='disc'?b.records.length-a.records.length:priority(a.key)-priority(b.key)||Number(!!b.records.length)-Number(!!a.records.length)||b.date.localeCompare(a.date))||a.key.localeCompare(b.key));
  return hits
 }
 function otherSolo(titles){
  if(genre!=='solo'||titles.term||titles.filters.length!==1||!titles.filters[0].album)return '';
  const album=titles.filters[0].album;
  const rows=[...album.docs].flatMap(d=>d.records.filter(t=>t.type==='solo'&&t.code&&!album.rows.has(t)&&belongsTo(t,category)));
  if(!rows.length)return '';
  return `<details class="lv-box mu-related"><summary>其他唱片收录的独唱版 · ${rows.length} 条录音</summary>
   <p class="lv-muted">下列录音不计入 ${esc(album.code)} 的搜索结果。</p>
   ${rows.map(t=>songButton(t.key,esc([t.name,artistNames(t),t.code,t.no?'曲序 '+t.no:''].filter(Boolean).join(' · ')),'lv-jump',t)).join('')}</details>`
 }
 function shelf(){
  const found=filterMusic(kw,genre,category,order),titles=NaviTitles.search(kw);
  const styles=chips([['','全部企划'],...Object.entries(musicMeta).map(([k,v])=>[k,v[0]])],'brand',category);
  const sorting=[['','推荐顺序'],['latest','发行 / 首次收录 ↓'],['disc','发行记录最多'],['live','舞台记录最多'],['name','按曲名排序']];
  return `${hasReturn()?up():''}
  ${kw?'':`<section class="mu-hero">
   <div class="mu-copy"><div class="lv-kicker">${icon('music',19)} SONG LIBRARY</div><h1>歌曲图鉴</h1>
   <p>${pretty(docs.length)} 首歌　·　${pretty(editions)} 条发行记录　·　${pretty(gameTotal)} 条游戏记录</p>
   <p class="mt-tip">可按曲名、歌手、组合或唱片编号搜索。</p>
   ${category?'':'<div class="lv-trends">'+picks.slice(0,3).filter(k=>music.has(k)).map(k=>songButton(k,esc(music.get(k).name)+icon('next',13))).join('')+'</div>'}</div>
   <div class="mu-art" aria-hidden="true">${coverTrio().map(i=>`<span class="mu-disc">${i?mug(i):icon('music',24)}</span>`).join('')}</div></section>`}
  ${collective(kw)?`<p class="lv-twin-info">${duoNote}</p>`:!kw||!titles.full&&NaviTitles.byCredits(kw,titles).authors.length?Credits.teaser(kw):''}
  <section class="mu-filter">${styles}<div class="lv-filters">${chips(formats,'genre',genre)}
    <select data-lsel="order" aria-label="歌曲排序">${sorting.map(([k,v])=>`<option value="${k}" ${order===k?'selected':''}>${v}</option>`).join('')}</select></div></section>
  ${genre==='solo'?'<p class="mu-filter-note">Solo 版仅列发行资料中标作 Solo 或个人混音的版本。个人曲、翻唱和 Live 独唱另计。</p>':''}
  ${actorIds(kw).some(i=>castNames.get(i)?.size>1)?'<p class="mu-filter-note">历任声优按本场出演名和本版录音署名筛选。只列角色或组合名的录音，可用角色名查询。</p>':''}
  <div class="lv-pair lv-count"><strong>${kw?'搜索结果':'歌曲一览'} · ${pretty(found.length)}</strong>${btn('musicinfo','收录说明','','lv-note-btn')}</div>
  ${found.length?`<div class="mu-grid">${found.slice(0,limit).map(({d,stage,stageFirst,count,record})=>brief(d,false,NaviTitles.reason(titles.out.get(d)),stage,count,stageFirst,record)).join('')}</div>${more(found.length)}`:empty('没有找到符合条件的歌曲','可以清除企划或版本筛选，再试试原名、译名或罗马音。')+btn('mu-clear','清空筛选','','lv-more')}${otherSolo(titles)}`
 }
 function hints(kw,inside=false){
  const q=songKey(kw);
  if(!q)return '';
  const result=NaviTitles.search(kw),first=result.best[0];
  if(first&&(result.full||first.score<70)&&(!inside||first.d.live.length)){
   const context=NaviTitles.context(first);
   return `<div class="mu-search">${brief(first.d,true,NaviTitles.reason(first),context?.first,context?.stages.length,!!context?.stageOnly,first.t||first.d.main)}</div>`
  }
  const d=music.get(q)|| (q.length>2&&docs.filter(d=>d.key.startsWith(q)&&d.records.length).sort((a,b)=>priority(a.key)-priority(b.key)||a.key.length-b.key.length)[0]);
  if(d&&(d.main||d.games.length||d.live.length))return `<div class="mu-search">${brief(d,true)}</div>`;
  return ''
 }
 const discKeys=id=>[...new Set((bySinger.get(id)||[]).map(t=>t.key))];
 const vocalKeys=id=>[...new Set((refs.get(id)||[]).filter(({r})=>confirmed(r)).map(({r})=>r.key))];
 function twinLink(id){
  return isTwin(id)?`<aside class="lv-twin-info"><p>${duoNote}</p>${btn('twins-disc','查看合并署名的 '+discKeys(-1).length+' 首发行曲 '+icon('next',13),'','lv-jump')}</aside>`:''
 }
 function moreSongs(id){
  const n=discKeys(id).length;
  return (n?btn('music-person',icon('music',16)+' 在歌曲图鉴查看全部 '+n+' 首发行曲 '+icon('next',14),`data-i="${id}"`,'mu-all'):'')+twinLink(id)
 }
 const proofLink=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('out',12)}</a>`;
 const sourceName=url=>url.includes('fujiwarahaji.me')?'ふじわらはじめ':url.includes('imas-db.jp')?'アイマスDB':url.includes('coocan.jp')?'游戏曲目表':url.includes('columbia.jp')?'日本哥伦比亚':url.includes('lantis.jp')?'Lantis':url.includes('playstation.com')?'PlayStation':url.includes('idolmaster.jp')||url.includes('idolmaster-official.jp')?'官方资料':'核对出处';
 function proof(t){
  return `<div class="mu-proof"><span>${esc([t.date?(t.album.includes('MV公開')||t.url.includes('youtube.com')||t.name==='NAME US ZENITH!'?'公开日 ':'')+t.date.replaceAll('-','.') : '',t.code,t.no?'曲序 '+t.no:''].filter(Boolean).join('　'))}</span>${proofLink(t.url,sourceName(t.url))}${t.second?proofLink(t.second,'补充资料'):''}</div>`
 }
 function recPeople(t){
  if(t.code==='LACA-9571'&&t.no==='22'&&!t.ids.length)return `<p class="mu-label" lang="ja">${esc(t.artist)}</p><p class="lv-muted">第 2 话版的两份资料对 W 是否参加记载不同。这里保留发行方的团体署名，暂不计入个人录音。${proofLink('https://www.joysound.com/web/search/song/673852','分组对照')}</p>`;
  if(!t.ids.length&&!t.guests.length)return `<p class="mu-label" lang="ja">${esc(t.artist)}</p><p class="lv-muted">保留原署名，暂未拆分到个人。</p>`;
  const sorted=[...t.ids].sort((a,b)=>(a>0?Math.floor(a/10000):9)-(b>0?Math.floor(b/10000):9));
  const members=sorted.map(i=>(i>0||i===-1||Directory.guest(i))?person(i,{},false):`<span class="lv-person">${mug(i)}${esc(extraName(i))}</span>`).join('');
  return `<div class="lv-people mu-members">${members}${t.guests.map(x=>`<span class="lv-person"><span class="lv-guest">${esc(x[0])}</span>${esc(x)}</span>`).join('')}</div>${t.partial?'<p class="lv-muted">部分署名待核，暂不计入共同录音。</p>':''}`
 }
 function edition(t,i,primary=false){
  const total=songCount(t),label=discTypes[t.type],eligible=!gameOnly(t)&&isRoster(t)&&songs.has(t.key);
  return `<div class="mu-edition">${primary?'':`<strong>${esc(t.title)}</strong>`}
   <div class="mu-album">${primary&&t.title!==t.name?esc(t.title)+`<br>`:''}${esc(t.album)}${isRoster(t)?' · '+total+(t.ids.includes(-1)?' 项署名':' 人'+(gameOnly(t)?'':'录音')):''}</div>
   ${proof(t)}
   ${verifiedFirst.has(t.row)?`<p class="mu-evidence">${esc(verifiedFirst.get(t.row).note)} ${proofLink(verifiedFirst.get(t.row).url,'原唱依据')}</p>`:''}
   ${recPeople(t)}
   ${t.artist&&(total||t.partial)?`<details class="mu-raw"><summary>日文署名 ${icon('down',13)}</summary><p lang="ja">${esc(t.artist)}</p></details>`:''}
   ${NaviLibrary.pin(['version',t.key,t.row])}
   ${eligible&&!primary?btn('mu-ref',reference===i?'当前对照版本':'用这个版本对比 Live',`data-val="${i}"`,'lv-jump'):''}</div>`
 }
 function otherVersions(doc,list,isGame=false){
  if(!list.length)return '';
  return `<section class="lv-box mu-versions"><h2>${isGame?'游戏版本':'其他发行记录'} <small class="mu-version-count">${!isGame&&versionType?list.filter(t=>t.type===versionType).length+' / ':''}${list.length}</small></h2>
   ${isGame?'<p class="lv-muted">游戏可选名单表示可以选择的角色。游戏记录单列，不参与共同录音和 Live 统计。</p>':''}
   ${!isGame&&list.length>=6?chips([['','全部'],...Array.from(new Set(list.map(t=>t.type))).map(k=>[k,discTypes[k]])],'edition',versionType):''}
   ${list.map(t=>`<details class="mu-variant" data-format="${esc(t.type)}" data-version="${t.row}" ${!isGame&&versionType&&t.type!==versionType?'hidden':''} ${expandedRows.includes(t.row)?'open':''}><summary><span class="mu-label">${discTypes[t.type]}</span><span><strong>${esc(artistNames(t))}</strong><small>${esc(t.date?.slice(0,4)||'')} ${esc(t.code)} ${esc(t.album)}</small></span>${icon('down',16)}</summary>${edition(t,doc.records.indexOf(t))}</details>`).join('')}</section>`
 }
 function comparison(d,rows){
  const options=d.records.filter(isRoster),t=d.records[reference];
  if(!rows.length||!t||!isRoster(t))return '';
  // A linked performance takes precedence. The archive is newest first.
  if(!rows[stagePick]){
   const preferred=rows.findIndex(({r})=>confirmed(r)&&!r.external);
   stagePick=preferred>=0?preferred:Math.max(0,rows.findIndex(({r})=>confirmed(r)))
  }
  const {r,s,j}=rows[stagePick],ids=r[2],common=ids.filter(i=>t.ids.includes(i)),added=ids.filter(i=>!t.ids.includes(i)),left=t.ids.filter(i=>!ids.includes(i));
  const panel=(n,label,group,extras=[])=>`<section><strong>${label} <b>${n}</b></strong>${n?recPeople({ids:group,guests:extras}):'<small>无</small>'}</section>`;
  return `<section class="lv-box mu-compare" id="mu-compare"><div class="lv-pair"><h2>录音与 Live 对比</h2>${trigger(s,'查看完整歌单 '+icon('next',14),j,'lv-note-btn')}</div>
  <div class="mu-pickers"><label>发行版本<select data-lsel="reference" aria-label="选择对照录音">${options.map(rec=>`<option value="${d.records.indexOf(rec)}" ${rec===t?'selected':''}>${esc(discTypes[rec.type]+' · '+(rec.date?.slice(0,4)||'')+' '+(rec.code||'')+' '+(rec.no?'#'+rec.no+' ':'')+artistNames(rec))}</option>`).join('')}</select></label>
  <label>现场版本<select data-lsel="stagepick" aria-label="选择对照场次">${rows.map(({s:show,r:row},i)=>`<option value="${i}" ${i===stagePick?'selected':''}>${esc(when(show)+' · '+show.day+' #'+row[0]+' · '+trackMeta(row,show)+' · '+fullName(show))}</option>`).join('')}</select></label></div>
  ${backToVersions?btn('mu-return','返回刚才的发行记录 '+icon('down',14),'','lv-jump'):''}
  <p class="mu-now">${esc(t.title)} · ${esc(t.album)}${t.no?' #'+esc(t.no):''}</p>
  <p class="lv-muted">${esc(fullName(s))} · ${esc(s.day)} · 第 ${esc(r[0])} 首 · ${trackMeta(r,s)}</p>
  ${(t.ids.includes(-1)||ids.includes(-1))?'<p class="lv-muted">双海姐妹按署名比较，合并署名不能与个人署名直接对应。</p>':''}
  ${stageCredits(s,r)}
  ${!ids.length&&hasParts(r,s)?'<p class="lv-muted">本节目没有演唱署名。</p>':instrument(r)?'<p class="lv-muted">器乐演奏不参与演唱阵容对比。</p>':r.external?`<p class="lv-muted">这场另有 ${esc(r.external)} 参与，跨系列阵容不计算人数差异。</p>`:r[5]||!ids.length||t.guests.length?'<p class="lv-warn">两版的个人身份尚未全部对应，暂不计算阵容差异。</p>':`<div class="mu-diff">${panel(common.length,'两版都有',common)}${panel(added.length,'仅这场 Live',added)}${panel(left.length+t.guests.length,'仅此录音',left,t.guests)}</div>`}
  </section>`
 }
 function stageIntro(row){
  const {r,s,j}=row,ids=r[2];
  return `<section class="mu-source"><strong>对应舞台 · ${esc(s.d)} · 第 ${esc(r[0])} 首</strong>
   <span>${esc(fullName(s))} · ${esc(s.day)}</span>
   <span>${esc(trackMeta(r,s))}${!ids.length&&hasParts(r,s)?'':' · '+esc(ids.length?ids.map(name).join('、'):r[3]||'个人署名暂未确认')}</span>
   ${r.external?'<span>跨系列共同出演 · '+esc(r.external)+'</span>':''}
   ${stageCredits(s,r)}
   ${trigger(s,'定位到本场歌单 '+icon('next',14),j,'lv-jump')}</section>`
 }
 function background(key){
  const entry=backgrounds.get(key);
  if(!entry)return '';
  const links=entry.links.map(([caption,url])=>proofLink(url,caption)).join('　');
  return '<details class="mt-background"><summary>歌曲背景与版本 '+icon('down',14)+'</summary><p>'+esc(entry.text)+'</p><div>'+links+'</div></details>'
 }
 function musicHead(d){
  const origin=sourceStage?d.live.find(x=>rowToken(x)===sourceStage):null;
  const t=leadVersion(d),a=d.live,info=t&&gameOnly(t)?'命中游戏版本':d.known&&t===d.main?'原唱阵容':t?.type==='cd'?'CD 演唱阵容':'演唱阵容';
  return `${up()}<section class="lv-box lv-song-head mu-song"><div class="lv-kicker">${icon('music',17)} 歌曲图鉴　/　演唱历史</div>
   <h1>${esc(d.name)}</h1><div class="mu-links">${NaviLibrary.pin(['song',d.key])}${d.records.length?btn('mu-jump','发行记录 '+d.records.length,d.records.length>1||t&&gameOnly(t)?'data-val="mu-discs"':'data-val="mu-primary"'):''}${d.games.length?btn('mu-jump','游戏 '+d.games.length,t&&gameOnly(t)?'data-val="mu-primary"':'data-val="mu-games"'):''}${a.length?btn('mu-jump','Live '+a.length,'data-val="mu-live"'):''}${d.records[reference]&&isRoster(d.records[reference])&&a.length?btn('mu-jump','对比阵容','data-val="mu-compare"'):''}</div>
   ${origin?stageIntro(origin):''}
   ${NaviTitles.details(d)}
   ${background(d.key)}
   ${t?`<div class="mu-primary" id="mu-primary"><h2>${info} <small>${discTypes[t.type]}</small></h2>${edition(t,d.records.indexOf(t),true)}</div>`:`<p class="lv-muted">暂未收录可核实的正式发行版本。</p>${!d.games.length&&d.refs.length?`<details><summary>人物图鉴中的关联曲目 ${icon('down',16)}</summary>${d.refs.map(o=>`<div class="lv-ref"><strong>${esc(o.unitName)}</strong>${rosterText(o)}</div>`).join('')}</details>`:''}`}</section>
   ${Credits.detail(d,t)}
   ${comparison(d,a)}
   <div id="mu-discs">${otherVersions(d,d.records.filter(v=>v!==t))}</div>
   <div id="mu-games">${otherVersions(d,d.games.filter(v=>v!==t),true)}</div>
   <div id="mu-live">${stageSummary(a)}<p class="lv-muted">${a.length?'Live · '+when(a.at(-1).s)+' 至 '+when(a[0].s):'暂未收录这首歌的舞台记录。'}</p></div>`
 }
 function musicInfo(){
  show(`<div class="about-body"><h2>歌曲图鉴 · 收录说明</h2><p>曲名合并常见的全半角、空格和版本后缀。不同发行的再收录逐条展示，同一首歌可对应多条发行记录。曲名相近的改编、组曲和串烧可能单列。</p><p>发行和演唱署名主要来自日本哥伦比亚、Lantis、各官方唱片目录、アイマスDB及ふじわらはじめ。收录人声曲，有明确歌手的版本可参与对比。优先展示可核实的合唱或个人发行。标为「原唱阵容」的版本已单独核对，其他条目不推定首唱。再版日期按对应唱片列出，少量数字作品采用官方公开日。</p><p>角色头像代表角色身份，换声优时请核对该版本的日文署名。只有团体署名时不按现任成员补全。双海姐妹合并署名时按一项记录。游戏的可选歌手与确实合唱的名单分开记录。</p><p>企划筛选包含发行企划或本曲参与角色所在的企划。搜索支持曲名、角色、声优、组合和品番。临时企划、会场限定、早期特典和游戏版本仍有缺漏。发行记录与游戏资料可在曲目内查阅出处，现场资料在对应公演歌单底部。</p></div>`,'about')
 }

 const tagName=(s)=>`<span class="lv-brand" style="--accent:${meta[s.b][1]}">${meta[s.b][0]}</span>`;
 const details=(s)=>`${when(s)}　${esc(s.day)}`;
 const trigger=(s,body,j='',cls='')=>btn('show',body,`data-show="${s.id}" data-j="${j}"`,cls);
 function songButton(k,body,cls='',t=null,stage=null){
  const cue=t?.s&&t?.r?t:stage;
  const row=(Number.isInteger(t?.row)?` data-record="${t.row}"`:'')+(cue?.r?.key===k&&Number.isInteger(cue.j)?` data-stage-ref="${esc(rowToken(cue))}"`:'');
  return btn('song',body,`data-key="${esc(k)}"`+row,cls)
 }
 const named=i=>people.has(i);
 const countCredits=(ids,n=ids.length)=>n+(ids.includes(-1)?' 项署名':' 人');
 const duoNote='双海亚美与双海真美由下田麻美配音。合并署名只计一项，不推断由哪一位演唱，也不计为两人合唱。';
 function mug(i){
  const p=people.get(i);
  return p?picture(p,'small',p.art,1,false):`<span class="lv-guest" aria-hidden="true">${esc(name(i).slice(0,1))}</span>`;
 }
 // The printed number is unique within shows that have non-vocal roles.
 // These credits remain searchable but never enter r[2] or the duet index.
 function stageParts(s,r){
  const roles=Object.entries(s.parts?.[r[0]]||{});
  if(s.visual){
   const onScreen=Object.keys(s.visual).filter(id=>s.visual[id]===r[0]).map(Number);
   if(onScreen.length)roles.push(['影像出演',onScreen])
  }
  return roles
 }
 const roleName=(s,id)=>s.visual?.[id]?'影像出演':Object.entries(s.roles||{}).filter(([,ids])=>ids.includes(id)).map(([label])=>label).join('、');
 const partPeople=(s,r)=>stageParts(s,r).flatMap(([,ids])=>ids);
 function stageCredits(s,r,detail=false){
  return stageParts(s,r).map(([role,ids])=>detail?
   `<div class="lv-part"><p class="lv-muted">${esc(role)} · 不计演唱</p>${castList(ids,s)}</div>`:
   `<span class="lv-muted">${esc(role)}（不计演唱） · ${esc(ids.map(name).join('、'))}</span>`).join('')
 }
 function person(i,s,detail=true,roster=false){
  let label=`${mug(i)}<span>${esc(name(i))}${s.pre?.includes(i)?'<em>预录</em>':''}${roster&&roleName(s,i)?'<em>'+esc(roleName(s,i))+'</em>':''}${detail&&!s.visual?.[i]&&actor(i,s)?`<small>${esc(actor(i,s))}</small>`:''}</span>`;
  if(Directory.guest(i))return `<button data-person="${Directory.guest(i).id}" class="lv-person">${label}</button>`;
  if(i===-1){
   // A single unresolved credit links to two profiles. It never enters either personal count.
   const caption=detail?'下田麻美 · 角色未区分':'双海姐妹 · 合并署名';
   return `<div class="lv-duo" role="group" aria-label="${caption}"><small>${caption}</small>
    <div>${twinIds.map(id=>person(id,{},false)).join('')}</div>
    ${btn(detail?'twins':'twins-disc','查合并署名 '+icon('next',13),'','lv-jump')}</div>`
  }
  return named(i)?`<button data-id="${i}" class="lv-person" aria-label="查看${esc(name(i))}">${label}</button>`:`<span class="lv-person">${label}</span>`;
 }
 const castList=(ids,s,large=false,roster=false)=>`<div class="lv-people ${large?'lv-big':''}">${ids.map(i=>person(i,s,true,roster)).join('')}</div>`;
 const faces=(ids,n=5,narrow=0)=>{
  const extra=(limit,cls)=>ids.length>limit?`<small class="${cls}">+${ids.length-limit}</small>`:'';
  return `<span class="lv-faces">${ids.slice(0,n).map(mug).join('')}${extra(n,narrow?'lv-extra-wide':'')}${narrow?extra(narrow,'lv-extra-narrow'):''}</span>`
 };
 function isFull(r,s){return r[3]==='全员'||(s.cast.length>=9&&r[2].length===s.cast.length)}
 // The stage format and cast are separate dimensions. Only a marked stage
 // or a marked pre-recording is evidence of how an individual participated.
 const instrument=r=>r[3]==='管弦乐演奏'||(!r[2].length&&(/^ピアノ:/.test(r[3]||'')||/[(（]Instrumental[)）]/i.test(r[1])));
 const confirmed=r=>!r[5]&&r[2].length>0&&!instrument(r);
 const hasParts=(r,s)=>!!s.parts?.[r[0]]||!!s.visual&&Object.values(s.visual).includes(r[0]);
 function trackMeta(r,s){
  if(!r[2].length&&hasParts(r,s))return r[3];
  if(instrument(r))return r[3]==='管弦乐演奏'?'管弦乐演奏':'器乐演奏';
  if(s.format==='recorded'||r[2].length&&r[2].every(i=>s.pre?.includes(i)))return '预录';
  if(r[2].some(i=>s.pre?.includes(i)))return '含预录';
  if(s.format==='xr')return '角色舞台';
  if(!confirmed(r))return '见署名';
  return s.format==='stage'?'现场演唱':'演唱'
 }
 const cross=r=>confirmed(r)&&(!!r.external||new Set(r[2].map(i=>people.get(i)?.b).filter(Boolean)).size>1);
 const flag=(r,s)=>!r[2].length&&hasParts(r,s)?'非演唱':r[5]?'名单待核':instrument(r)?'器乐':r.external?'跨系列':isFull(r,s)?'全员':!r[2].length?'见署名':r[2].length===1?(r[2][0]===-1?'合并署名':'独唱'):cross(r)?'跨企划':'合唱';
 const options=[['all','全部'],['solo','独唱'],['small','小组合唱'],['cross','跨企划'],['mix','特别合作']];
 const stageTypes=[['vocal','演唱'],['support','非演唱节目'],['instrument','器乐'],['recorded','含预录'],['xr','角色舞台'],['stage','确认现场'],['credit','仅列署名']];
 function stageMatch(r,s,f){
  if(!f)return true;
  if(f==='vocal')return confirmed(r);
  if(f==='instrument')return instrument(r);
  if(f==='support')return !r[2].length&&!!s.parts?.[r[0]];
  if(f==='credit')return !instrument(r)&&!confirmed(r)&&!hasParts(r,s);
  const label=trackMeta(r,s);
  return f==='recorded'?label.endsWith('预录'):f==='xr'?s.format==='xr':label==='现场演唱'
 }
 function passes(r,s){return (!hideFull||!isFull(r,s))&&stageMatch(r,s,stageForm)}
 function test(r,s,m){
  const ids=r[2];
  if(m==='solo')return confirmed(r)&&!r.external&&ids.length===1&&ids[0]!==-1;
  if(m==='small'){
   if(r.external&&!s.externalCount?.[r[0]])return false;
   const n=ids.length+(s.externalCount?.[r[0]]||0);
   return confirmed(r)&&n>1&&n<=8&&!isFull(r,s)
  }
  if(m==='cross')return cross(r);
  if(m==='mix')return confirmed(r)&&(r.external||ids.length>1)&&!isFull(r,s)&&(cross(r)||(original.has(r.key)&&!original.get(r.key).some(x=>!x.guests?.length&&same(x.ids,ids))));
  return true
 }
 function fullButton(hidden,act='hidefull'){
  return btn(act,(hidden?'✓ ':'')+'隐藏全员曲','aria-pressed="'+!!hidden+'"','st-hide')
 }
 function groupControls(allRows,opts=options,act='mode',current=mode){
  const counts=stageTypes.map(([key,label])=>[key,label,allRows.filter(({s,r})=>stageMatch(r,s,key)).length]).filter(([key,,n])=>stageForm===key||n&&n<allRows.length);
  const select=counts.length?`<select data-lsel="stageform" aria-label="筛选舞台形式"><option value="">全部形式</option>${counts.map(([key,label,n])=>`<option value="${key}" ${stageForm===key?'selected':''}>${label} · ${n}</option>`).join('')}</select>`:'';
  return `<div class="st-filters">${chips(opts,act,current)}<div class="st-tools">${select}${fullButton(hideFull)}</div></div>`
 }
 function stageSummary(rows){
  if(!rows.length)return '';
  const counts=stageTypes.filter(([key])=>['vocal','support','instrument','credit'].includes(key)).map(([k,label])=>[label,rows.filter(({r,s})=>stageMatch(r,s,k)).length]);
  return `<p class="st-count">舞台记录 ${rows.length}${counts.filter(([,n])=>n).map(([l,n])=>' · '+l+' '+n).join('')}</p>`
 }
 const same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
 const cover=(s,large=false)=>s.art?`<img alt="" loading="${large?'eager':'lazy'}" src="${window.POSTERS?.[s.art]||'assets/live/'+s.art}">`:`<span class="lv-fallback">${icon('live',38)}${esc(meta[s.b][0])} <strong>${listYear(s)}</strong></span>`;
 const empty=(t,sub='')=>`<div class="lv-empty">${icon('music',24)}<strong>${esc(t)}</strong><p>${esc(sub)}</p></div>`;
 const chips=(opts,act,on)=>`<div class="lv-chips">${opts.map(([k,n])=>btn(act,esc(n),`data-val="${k}" aria-pressed="${k===on}"`)).join('')}</div>`;
 const yearSelect=(sel,field='year',a=yr)=>`<select data-lsel="${field}" aria-label="筛选年份"><option value="">全部年份</option>${a.map(y=>`<option ${sel===y?'selected':''}>${y}</option>`).join('')}</select>`;
 const hasReturn=()=>!!(window.NaviHistory?.has('live')||backProfile||stack.length);
 const up=()=>btn('up',icon('back',16)+(hasReturn()?'返回上一页':history.state?.fromPerson?'返回人物卡':page==='songs'?'歌曲图鉴':'Live 档案馆'),'','lv-back');
 const isRoot=()=>route==='home'&&['songs','live'].includes(page)&&scope==='all';
 function snapshot(){
  return {page,kw,route,selected,setQuery,focusRow,mode,category,year,limit,scope,pairYear,pairBrand,pairOnly,peoplePick:[...peoplePick],joint,historyMode,
   opened:[...opened],stack:[...stack],backProfile,hideFull,stageForm,spotlight,now,genre,order,reference,stagePick,
   leadRow,sourceStage,versionType,expandedRows:[...expandedRows],backToVersions,personal:structuredClone(personal)}
 }
 function restoreSnapshot(s){
  if(!s)return;
  stop();
  ({page,kw,route,selected,setQuery='',focusRow,mode,category,year,limit,scope,pairYear='',pairBrand='',pairOnly=false,peoplePick,joint,historyMode,
    opened,stack,backProfile,hideFull,stageForm,spotlight,now,genre,order,reference,stagePick,
    leadRow,sourceStage,versionType,expandedRows,backToVersions,personal}=structuredClone(s));
  clockError='';last=now;search.value=kw
 }
 function path(){
  if(page==='relations')return Relations.hash();
  if(route==='creators')return '#songs/creators'+(selected?'/'+selected:'');
  const params=new URLSearchParams(),save=(k,v)=>{if(v||v===0)params.set(k,v)};
  let slug='#'+page;
  if(route==='home'){
   if(scope==='joint'){save('year',pairYear);save('brand',pairBrand);save('only',pairOnly?'1':'');slug+='/joint/'+peoplePick.join(',')+'/'+joint+'/'+mode+(hideFull?'/less':'')+(stageForm?'/'+stageForm:'')}
   else{
    if(scope==='fav')save('scope',scope);
    if(scope==='all'){save('q',kw);save('brand',category)}
    if(page==='songs'){save('kind',genre);save('sort',order)}
    else save('year',year);
    if(scope==='fav'){save('tab',joint);save('mode',mode);save('less',hideFull?'1':'');save('form',stageForm)}
   }
  }else{
   slug+='/'+route+'/'+encodeURIComponent(selected);
   if(route==='stage')slug+='/'+spotlight;
   if(route==='show'){if(focusRow!=='')slug+='/'+focusRow;save('find',setQuery)}
   if(route==='song'){
    const doc=music.get(selected);
    // A deliberately selected edition must survive a future change of the default.
    if(leadRow>=0)save('v',leadRow);
    if(doc.records[reference]&&doc.records[reference]!==doc.main)save('rec',doc.records[reference].row);
    if(doc.live[stagePick])save('stage',rowToken(doc.live[stagePick]));
    if(sourceStage)save('via',sourceStage);
    save('kind',versionType);save('open',expandedRows.join(','));save('history',historyMode);
    if(opened.length)save('vs',opened.map(id=>rowById.get(id)).filter(Boolean).map(rowToken).join(','))
   }
   if(route==='show'||route==='song'){
    if(mode!=='all')save('mode',mode);
    if(hideFull)save('less','1');
    save('form',stageForm)
   }
  }
  if(params.size)slug+=(slug==='#'+page?'/filter':'')+'?'+params;
  return slug
 }
 function address(){
  if(window.NaviHistory?.restoring||modal.open&&['detail','person'].includes(dmode))return;
  // Save the route and its matching snapshot with one replaceState.
  if(window.NaviHistory)return window.NaviHistory.save();
  try{
   const url=path();
   if(url!==location.hash)history.replaceState(history.state,'',location.pathname+location.search+url)
  }catch{}
 }
 function restore(){
  if(typeof location==='undefined'||!/^#(live|songs|relations)(?:$|\/)/.test(location.hash))return;
  if(location.hash.split('/')[0]==='#relations'){page='relations';Relations.restore(location.hash);return}
  page=location.hash.startsWith('#songs')?'songs':'live';
  const [slug,extra]=location.hash.split('?'),parts=slug.split('/'),params=new URLSearchParams(extra);
  const valid=(key,items,fallback='')=>items.includes(params.get(key))?params.get(key):fallback;
  let k;try{k=decodeURIComponent(parts[2]||'')}catch{return}
  if(page==='songs'&&parts[1]==='creators'){
   route='creators';selected=Credits.pack(Credits.unpack(location.hash.split('/').slice(2).join('/')));return
  }
  if(parts[1]==='joint'&&page==='live'){
   pairYear=valid('year',pairYears);pairBrand=valid('brand',Object.keys(meta));pairOnly=params.get('only')==='1';
   scope='joint';peoplePick=uniqIds(k.split(',').map(Number).filter(i=>people.has(i)||i===-1));
   joint=['sing','disc'].includes(parts[3])?parts[3]:'both';mode=options.some(i=>i[0]===parts[4])?parts[4]:'all';
   hideFull=parts.slice(4).includes('less');stageForm=stageTypes.find(([key])=>parts.slice(5).includes(key))?.[0]||''
  }else{
   mode=valid('mode',options.map(([key])=>key),'all');stageForm=valid('form',stageTypes.map(([key])=>key));hideFull=params.get('less')==='1'
  }
  if(parts[1]==='filter'){
   kw=search.value=(params.get('q')||'').slice(0,300);category=valid('brand',Object.keys(meta));
   if(page==='songs'){
    genre=valid('kind',formats.map(([key])=>key));order=valid('sort',['name','latest','live','disc'])
   }else{
    scope=valid('scope',['fav'],'all');year=valid('year',yr);joint=valid('tab',['sing'],'both')
   }
  }
  if(parts[1]==='stage'&&page==='live'&&index.has(k)){route='stage';selected=k;spotlight=index.get(k).tracks[+parts[3]]?+parts[3]:0;clockError='';now=0;last=-1}
  if(parts[1]==='show'&&page==='live'&&index.has(k)){route='show';selected=k;setQuery=(params.get('find')||'').slice(0,120);if(index.get(k).tracks[+parts[3]])focusRow=+parts[3]}
  if(parts[1]==='song'&&(music.has(k)||music.has(songKey(k)))){
   route='song';selected=music.has(k)?k:songKey(k);
   pickReference(params.has('v')?+params.get('v'):-1);
   const d=music.get(selected),other=d.records.filter(t=>t!==leadVersion(d)),all=other.concat(d.games);
   const ref=d.records.findIndex(t=>isRoster(t)&&String(t.row)===params.get('rec'));
   // An explicit lead with the default comparison has no rec parameter.
   if(ref>=0)reference=ref;
   else if(!params.has('rec')&&d.main&&isRoster(d.main))reference=d.records.indexOf(d.main);
   stagePick=d.live.findIndex(x=>rowToken(x)===params.get('stage'));
   if(params.has('via')&&d.live.some(x=>rowToken(x)===params.get('via'))){
    sourceStage=params.get('via');
    if(stagePick<0)stagePick=d.live.findIndex(x=>rowToken(x)===sourceStage)
   }
   if(other.length>=6)versionType=valid('kind',other.map(t=>t.type));
   const expanded=new Set((params.get('open')||'').split(','));
   expandedRows=all.filter(t=>expanded.has(String(t.row))).map(t=>t.row);
   historyMode=valid('history',['same','part','cover','cross','special']);
   opened=uniqIds((params.get('vs')||'').split(',').slice(0,2)).map(key=>d.live.find(x=>rowToken(x)===key&&confirmed(x.r)&&!x.r.external)).filter(Boolean).map(t=>t.s.id+':'+t.j)
  }
 }
 function stop(){clearInterval(timer);running=false;timer=null}
 function clearRoute(){
  setQuery='';
  stop();leadRow=-1;sourceStage='';versionType='';expandedRows=[];backToVersions=false;selected='';route='home';stack=[];limit=18;mode='all';hideFull=false;stageForm='';focusRow='';historyMode='';highlight=null;opened=[];backProfile=null
 }
 function pickReference(row=-1){
  const d=music.get(selected);
  leadRow=Number.isInteger(+row)&&d.records.concat(d.games).some(t=>t.row===+row)?+row:-1;
  const lead=leadVersion(d);
  reference=d.records.indexOf(lead&&isRoster(lead)&&!gameOnly(lead)?lead:d.main);
  stagePick=-1;sourceStage='';versionType='';expandedRows=[];backToVersions=false
 }
 function reset(){pairReset();clearRoute();genre='';order='';year='';category='';scope='all';peoplePick=[];joint='both'}
 function leave(){Relations.leave();reset();active=false}
 function run(to,k='',j='',replace=false,record=-1,stageRef=''){
  if(!replace)window.NaviHistory?.push('live');
  document.body.classList.remove('search-open');
  stop();
  if(modal.open){
   // Keep the person and active tab reachable with browser Back.
   if(!window.NaviHistory&&['detail','person'].includes(dmode)&&/^#(idols|people)\/.*\/view\//.test(location.hash)){
    try{
     history.replaceState({pane:activePane,sheetY:modal.scrollTop},'',location.href);
     history.pushState({fromPerson:true},'',location.href)
    }catch{}
   }
   if(!window.NaviHistory&&['detail','person'].includes(dmode))backProfile=[cur,activePane,modal.scrollTop,Array.from(modal.querySelectorAll('details')).map(t=>t.open),detailList,['live','songs','relations'].includes(page)?Math.min(19,stack.length):0,page,kw,window.scrollY,[...trail]];
   hide()
  }
  if(!window.NaviHistory&&['live','songs','relations'].includes(page)&&!replace)stack.push({page,leadRow,sourceStage,versionType,expandedRows,backToVersions,peoplePick:[...peoplePick],joint,spotlight,now,reference,stagePick,category,year,scope,order,genre,route,selected,focusRow,mode,historyMode,hideFull,stageForm,limit,kw,y:window.scrollY,opened:[...opened],expanded:[...dest.querySelectorAll('details')].map(d=>d.open)});
  if(stack.length>20)stack.shift();
  page=to==='relations'?'relations':to==='creators'||to==='shelf'||to==='song'&&page!=='live'?'songs':'live';kw=search.value='';selected=k;route=['relations','shelf'].includes(to)?'home':to;
  if(to==='song'){
   pickReference(record);
   if(stageRef){
    stagePick=music.get(selected).live.findIndex(x=>rowToken(x)===stageRef);
    if(stagePick>=0&&leadRow<0)sourceStage=stageRef
   }
  }
  if(to==='home'){pairReset();scope=k==='partner'||k==='twins'?'joint':'all';peoplePick=k==='partner'?[+j]:k==='twins'?[-1]:[];joint=k==='twins'?'sing':'both';selected='';j='';category='';year=''}
  if(page==='songs')scope='all';
  if(to==='shelf'){kw=search.value=name(+k);category='';order='';genre='record';selected=''}
  if(to!=='show'||!replace)setQuery='';
  focusRow=j;mode='all';hideFull=false;stageForm='';historyMode='';limit=24;opened=[];
  if(to==='stage'){now=0;anchor=0;tick=0;last=-1;clockError='';spotlight=Number(j)||0}
  all();pageTop();
  if(to==='show'&&j!=='')scrollTrack()
 }
 function scrollTrack(){requestAnimationFrame(()=>{
  if(route!=='show'||focusRow==='')return;
  const target=dest.querySelector('[data-track="'+focusRow+'"]:not([hidden])');
  if(!target)return;
  target.classList.add('ls-target');
  target.scrollIntoView({block:target.getBoundingClientRect().height>innerHeight*.65?'start':'center'});
 })}
 function goUp(){
  if(window.NaviHistory?.back('live'))return;
  stop();if(!stack.length&&history.state?.fromPerson){history.back();return}
  const p=stack.pop();
  if(p){({page,leadRow,sourceStage,versionType,expandedRows,backToVersions,peoplePick,joint,spotlight,now,reference,stagePick,category,year,scope,order,genre,route,selected,focusRow,mode,historyMode,hideFull,stageForm,limit,kw,opened}=p);search.value=kw;all();dest.querySelectorAll('details').forEach((d,i)=>d.open=!!p.expanded[i]);window.scrollTo(0,p.y)}
  else if(route!=='home'){route='home';mode='all';hideFull=false;stageForm='';selected='';focusRow='';all();pageTop()}
  if(backProfile&&backProfile[5]===stack.length&&(!p||['live','songs','relations'].includes(backProfile[6]))){
   const [id,tab,y,ds,list,,origin,query,scroll,older]=backProfile;backProfile=null;
   if(!['live','songs','relations'].includes(origin)){page=origin;kw=search.value=query;all();window.scrollTo(0,scroll)}
   detailList=list;trail=older;if(typeof id==='string')Directory.open(id,false);else profile(id,false,tab);modal.querySelectorAll('details').forEach((d,i)=>d.open=!!ds[i]);modal.scrollTop=y}
 }
 // Identity fields only. Free text in the profile is never a cast credit.
 const roleKeys=new Map(idols.map(p=>[p.i,AtlasLookup.names(p).map(searchNorm).filter(Boolean)]));
 function filterIds(q,rolesOnly=false){
  if(!q)return [];
  q=window.AtlasLocale?.fold(q)??q;
  if(collective(q))return [-1];
  if(['双海姐妹','双海姉妹','双海','下田麻美','双海亜美真美','双海亚美真美'].includes(txt(q)))return [...twinIds,-1];
  const cast=rolesOnly?[]:actorIds(q);if(cast.length)return cast.filter(i=>people.has(i));
  const exact=idols.filter(p=>roleKeys.get(p.i).includes(q));
  return (exact.length?exact:idols.filter(p=>roleKeys.get(p.i).some(w=>w.includes(q)))).map(p=>p.i);
 }
 function link(name){
  let k=songKey(name),d=music.get(k);return d?songButton(k,icon('music',15)+(d.records.length?'发行 '+d.records.length+(d.live.length?' · ':''):'')+(d.live.length?'Live · '+d.live.length:d.records.length?'':'歌曲详情'),'lv-jump'):''
 }
 function searchHints(q){
  const k=songKey(q),hit=hints(q);
  if(hit)return hit;
  if(k.length<3)return '';
  const sample=shows.find(s=>s.search.includes(k));
  return sample?`<div class="lv-hits">${btn('find','在 Live 档案馆搜索「'+esc(q)+'」'+icon('next',14))}</div>`:''
 }
 function archiveCard(a,positions,concerts){
  const s=a[0],sameDate=a.every(z=>z.d===s.d),how=uniqIds(a.flatMap(e=>e.cast)).length;
  const titleText=a.length>1?title(s).replace(/DAY\s*\d.*$/i,'').trim()||title(s):fullName(s);
  const found=positions.get(s)||[],why=concerts.hits.get(s),reasons=[];
  if(why&&!found.length)reasons.push(why.reason);
  if(category&&category!==s.b){
   const roster=uniqIds(a.flatMap(show=>show.cast)).filter(i=>people.get(i)?.b===category);
   if(roster.length)reasons.push(groupName(category)+' · 阵容含'+roster.slice(0,2).map(name).join('、')+(roster.length>2?'等 '+roster.length+' 人':''))
  }
  if(kw&&actorIds(kw).length){
   const credits=uniqIds(a.flatMap(show=>show.cast.filter(i=>actorMatches(i,show,kw)).map(i=>actor(i,show))));
   if(credits.length)reasons.push('出演署名 · '+credits.join('、'))
  }
  const core=`<span class="lv-image">${cover(s)}</span><span class="lv-card-info"><span class="lv-pair">${tagName(s)}<small>${when(s)}${sameDate?'':' – '+when(a.at(-1)).slice(5)}</small></span><strong>${esc(titleText)}</strong><span class="lv-loc">${new Set(a.map(t=>t.v)).size>1?'多地巡演':esc(s.v)} · ${s.external?'偶像大师 ':''}${how}${a.some(e=>e.cast.includes(-1))?' 项署名':' 位'}</span>${reasons.length?`<span class="ls-why">${esc(reasons.join(' · '))}</span>`:''}</span>`;
  const links=[];
  for(const day of a){
   const js=positions.get(day)||[];
   const dayLabel=day.sub||day.day;
   if(js.length){
    for(const j of js){
     const r=day.tracks[j];
     links.push(trigger(day,`<span><b>${esc(dayLabel)}　#${esc(r[0])}</b><span>${esc(r[1])}</span></span>${icon('next',14)}`,j,'ls-link ls-exact'))
    }
   }else{
    links.push(trigger(day,`<span>${esc(dayLabel)}${a.length>1&&!sameDate?' · '+when(day).slice(5):''}</span>${icon('next',14)}`,'','ls-link'))
   }
  }
  const few=links.length<=3;
  return `<article class="ls-group">${trigger(s,core,found[0]??'','lv-card ls-top')}<div class="ls-days">${links.slice(0,few?3:2).join('')}${few?'':`<details><summary>其他 ${links.length-2} 条</summary>${links.slice(2).join('')}</details>`}</div></article>`
 }
 const uniqIds=a=>[...new Set(a)];
 function shortlist(){
  const q=txt(kw),titleHits=NaviTitles.search(kw),concerts=NaviShows.lookup(kw),positions=NaviShows.tracks(kw,titleHits);
  const useTitle=titleHits.full||titleHits.filters.length&&titleHits.best.length;
  const usePeople=q&&!concerts.strong&&!useTitle,cv=usePeople&&actorIds(kw).length,ids=usePeople&&!cv?filterIds(norm(kw),true):[];
  const filtered=shows.filter(s=>(!category||s.b===category||(s.b==='mix'||s.external||Directory.more.includes(category))&&s.cast.some(i=>people.get(i)?.b===category)||category==='rival'&&s.id.startsWith('961production') )&&(!year||listYear(s)===year));
  const hits=filtered.filter(s=>!q||positions.has(s)||(concerts.strong||!useTitle)&&concerts.hits.has(s)||usePeople&&(
   (cv?s.cast.some(i=>actorMatches(i,s,kw)):s.cast.some(i=>ids.includes(i)||txt(actor(i,s)).includes(q)||Directory.guest(i)&&Directory.fields(Directory.guest(i)).some(x=>txt(x)===q))||
   ids.some(i=>s.visual?.[i]))||Object.values(s.external||{}).some(x=>txt(x).includes(q))));
  const groups=new Map();for(const s of hits)add(groups,s.g,s);
  const lists=[...groups.values()].map(a=>a.sort(byDay));
  const visible=new Set(hits);
  const sh=q?titleHits.best.map(({d})=>[d.key,d.live.filter(t=>visible.has(t.s)&&positions.get(t.s)?.includes(t.j))]).filter(([,v])=>v.length):[];
  const nav=chips([['','全部'],...Object.entries(meta).map(([k,v])=>[k,v[0]])],'brand',category);
  const hint=sh.length?`点击曲序即可展开本场阵容`:concerts.strong?'按公演、场馆或日期匹配':'可按公演简称、场馆或日期查找，例如 MOIW、东京巨蛋、2023-12-09。';
  return `<div class="lv-filters ls-archive">${nav}${yearSelect(year)}</div>
  <p class="ls-note">${hint}</p>
  ${sh.length?'<div class="mu-search">'+brief(music.get(sh[0][0]),true,NaviTitles.reason(titleHits.out.get(music.get(sh[0][0]))),sh[0][1][0],sh[0][1].length)+'</div>':''}
  ${sh.length>1?`<div class="lv-hits">${sh.slice(0,7).map(([k,v])=>songButton(k,icon('music',16)+esc(music.get(k).name)+' · '+v.length,'',v[0])).join('')}</div>`:''}
  <div class="lv-pair lv-count"><strong>${kw?'搜索结果':'公演一览'}</strong><span>${lists.length} 组公演 · ${hits.length} 个场次</span></div>
  ${lists.length?`<div class="lv-grid">${lists.slice(0,limit).map(a=>archiveCard(a,positions,concerts)).join('')}</div>`:empty('没有找到匹配的公演','试试清空年份或更换关键词。')}
  ${more(lists.length)}`
 }
 function more(n){return n>limit?btn('more',`加载更多 · 还有 ${n-limit} 项 ${icon('down',14)}`,'','lv-more'):''}
 function home(){
  const hero=index.get('idolmaster_iwsf_day3~0')||shows[0];
  return `${hasReturn()?up():''}<section class="lv-hero">
   <div><div class="lv-kicker">${icon('live',20)} LIVE ARCHIVE</div><h1>Live 档案馆</h1>
    <p>${shows.length} 个场次 <b>·</b> ${rowById.size.toLocaleString('en-US')} 条曲目记录</p>
    <div class="lv-trends">${trigger(hero,'IWSF 2026 · 三日阵容 '+icon('next',14))}${trigger(index.get('ijigenfes_utagassen_day1~0'),'异次元歌合战 '+icon('next',14))}</div>
   </div>
   ${trigger(hero,cover(hero,true),'','lv-feature')}</section>
   <div class="lv-pair lv-bar">${chips([['all','全部公演'],['joint','一起唱过什么'],['fav','我的担当']],'scope',scope)}
   ${btn('info','收录说明','','lv-note-btn')}</div>
   ${scope==='all'?shortlist():partners()}`
 }

 function rosterText(t){
  const guestNames=t.guests||[];
  return castList(t.ids,{})+(guestNames.length?`<p class="lv-muted">另有 ${guestNames.map(esc).join('、')}</p>`:'')
 }
 const songCount=t=>t.ids.length+(t.guests?.length||0);
 function discInfo(t,showRoster=false){
  const d=music.get(t.key);
  const body=showRoster?'<details class="lv-disc-singers"><summary>查看 '+countCredits(t.ids,songCount(t))+'阵容 '+icon('down',14)+'</summary>'+rosterText(t)+'</details>':'';
  const examples=d?.live.filter(({r,s})=>s.trackNotes?.[r[0]])||[];
  const list=examples.map(({s,r,j})=>trigger(s,when(s)+' · '+fullName(s)+' · '+s.day+' 第 '+r[0]+' 首 '+icon('next',14),j)).join('');
  return background(t.key)+body+(list?'<div class="lv-acts">'+list+'</div>':'')
 }
 function recordingList(titles){
  return `<section class="lv-box lv-discs"><h2>共同录音 <small>${titles.length}</small></h2>
   <p class="lv-muted">仅统计所选人物都参与的同一版录音。</p>
   ${titles.map(t=>`<article><h3>${esc(t.name)}</h3><div class="lv-disc-meta">${esc(t.unitName)} · ${countCredits(t.ids,songCount(t))}</div>
   ${proof(t)}${discInfo(t,true)}${songButton(t.key,'查看本版歌曲详情 '+icon('next',14),'lv-jump',t)}</article>`).join('')}</section>`;
 }
 function stageLabel(s,i){
  return s.pre?.includes(i)||s.format==='recorded'?'预录':s.format==='xr'?'角色舞台':s.format==='stage'?'现场':'形式未标明'
 }
 function partners(){
  const favorite=scope==='fav',ids=favorite?[...favs]:peoplePick;
  if(favorite&&!ids.length)return empty('还没有收藏的担当','在人物卡上点爱心，这里就会汇总出演场次和曲目。');
  const pset=new Set(ids),overlap=x=>x.filter(i=>pset.has(i)),showsFound=shows.filter(s=>favorite?overlap(s.cast).length:ids.length&&(!pairYear||listYear(s)===pairYear)&&(!pairBrand||s.b===pairBrand)&&ids.every(i=>s.cast.includes(i)));
  if(favorite)showsFound.sort((a,b)=>overlap(b.cast).length-overlap(a.cast).length);
  const allRows=showsFound.flatMap(s=>s.tracks.map((r,j)=>({r,j,s}))).filter(({r})=>confirmed(r)&&(favorite?overlap(r[2]).length:ids.every(i=>r[2].includes(i))));
  const rows=allRows.filter(({r,s})=>test(r,s,mode)&&passes(r,s)&&(favorite||!pairOnly||(!r.external&&r[2].length===ids.length))),first=rows.reduce((a,b)=>!a||b.s.d<a.s.d||b.s===a.s&&b.j<a.j?b:a,null),common=ids.length>=2&&!favorite?units.filter(u=>ids.every(i=>u.members.includes(i))):[];
  const discs=!favorite?recordingMatches(ids,true):[];
  const selectedTab=joint;
  const filters=favorite||ids.length<2?'':`<div class="nx-pair">${yearSelect(pairYear,'pairYear',pairYears)}
   <select aria-label="筛选公演或发行企划" data-lsel="pairBrand"><option value="">全部企划</option>${Object.entries(meta).map(([b,m])=>`<option value="${b}" ${b===pairBrand?'selected':''}>${esc(m[0])}</option>`).join('')}</select>
   ${selectedTab==='both'?'':btn('pair-only',(pairOnly?'✓ ':'')+'仅所选成员',`aria-pressed="${pairOnly}"`)}
   ${pairBrand||pairYear||pairOnly||hideFull||mode!=='all'||stageForm?btn('pair-clear','重置筛选'):''}</div>`;
  const summary=!favorite&&ids.length>=2&&!allRows.length?`<p class="lv-notice">${showsFound.length?'已查到同场出演，暂未查到同一曲目合唱。':'当前范围内暂未查到同场出演或合唱。'}${discs.length?`<b>${discs.length===1?'共同录音 · '+esc(discs[0].name):'有 '+discs.length+' 条共同录音'}</b>`:''}</p>`:'';
  return `<section class="lv-box">
  <h2>${favorite?'担当的演出':ids.length===1&&ids[0]===-1?'双海姐妹 · 合并署名':'查询共同舞台'}</h2>
  ${ids.includes(-1)?`<p class="lv-twin-info">${duoNote}</p>`:''}
  <p class="lv-muted">${favorite?'按同场担当人数排序，点人物可查看个人演唱记录。':'选择两位或更多角色，分别查同场、同曲和共同录音。'}</p>
  <div class="lv-picks">${ids.map(i=>btn(favorite?'favperson':'drop',mug(i)+`<span>${esc(name(i))}<small>${count(i)} 场</small></span>`+icon(favorite?'next':'x',15),`data-i="${i}"`)).join('')}</div>
  ${favorite?'':`<div class="lv-searchrow"><input id="lv-find" placeholder="输入角色名、别称或声优名" aria-label="选择同台人物" autocomplete="off">${btn('six','六企划代表')}${btn('ijigen','异次元主题曲')}${btn('cryst','CRYST@LOUD')}</div><div id="lv-suggestions"></div>`}
  ${common.length?`<div class="chips">${common.map(g=>`<button data-unit="${g.id}">${esc(tag(g))} ${icon('next',13)}</button>`).join('')}</div>`:''}
  ${first&&!favorite&&ids.length>=2?`<p class="lv-found">当前条件下最早收录的合唱　${trigger(first.s,when(first.s)+' · '+esc(first.r[1]),first.j)}</p>`:''}
  ${summary}${!favorite&&ids.length&&ids.length<=6&&ids.every(i=>people.has(i))?`<button class="rn-crosslink" data-rel="select" data-v="${ids.join(',')}">${icon('network',16)} 打开关系图 ${icon('next',14)}</button>`:''}</section>
  ${!favorite&&ids.length<2&&!ids.includes(-1)?empty('选两位或更多角色试试','可以直接使用上方的组合示例。'):`
  ${filters}${chips([['both',(favorite?'出演场次':'同场出演')+' '+showsFound.length],['sing',(favorite?'演唱曲目':'Live 合唱')+' '+rows.length],...(!favorite&&ids.length>=2?[['disc','共同录音 '+discs.length]]:[])],'joint',selectedTab)}
  ${!favorite?`<p class="nx-caption">${selectedTab==='both'?'同场按该场阵容统计，包括有明确标记的预录。合唱请查看同一首歌的名单。':selectedTab==='disc'?'按发行企划和发行年份筛选，同一歌曲相同阵容计一次。':'按公演所属企划和举办年份筛选，逐曲核对署名，名单待核的演出不计入合唱。'}</p>`:''}
  ${selectedTab==='disc'?(discs.length?recordingList(discs):empty('当前条件下暂无共同录音')):selectedTab==='both'?`<div class="lv-stack">${showsFound.slice(0,limit).map(s=>`<div class="lv-line">${trigger(s,`<span><small>${details(s)}　${esc(meta[s.b][0])}${s.format==='xr'?' · 角色舞台':s.format==='recorded'?' · 预录':''}</small><strong>${esc(fullName(s))}</strong></span>${icon('next',17)}`)}${castList(overlap(s.cast),s,false,true)}</div>`).join('')}</div>${more(showsFound.length)}`:!allRows.length&&!favorite?empty('当前条件下暂无已确认的合唱'):`${groupControls(allRows,favorite?options:options.filter(([k])=>k!=='solo'))}<p class="st-count">显示 ${rows.length} / ${allRows.length} 条演唱记录</p>${rowList(rows)}`}`}`;
 }


 function sources(s){
  const related=s.tracks.flatMap(t=>{
   const entry=backgrounds.get(t.key);
   return entry?entry.links.map(([label,url])=>[url,t[1]+' · '+label]):[]
  });
  const links=[[s.source||'https://imas-db.jp/song/event/'+s.f,s.source?'歌单出处':'アイマスDB · 场次与歌单'],[s.site,'公演资料'],...(s.proof||[]).map(a=>[a[0],(a[1]?'曲目对照 · ':'补充资料 · ')+a[0].split('/')[2]]),...related,[data.art[s.art],'主视觉出处']];
  const seen=new Set();
  return `<details class="lv-sources"><summary>资料出处与收录口径 ${icon('down',14)}</summary>
  <p>${s.proof?.length?'下方附有本场的补充资料，部分只覆盖特定曲目或出演信息。':'本场暂无附加的曲目对照资料。'}按本场署名和曲序整理。全员及组合曲按当场名单展开。部分声优曾更名，个人卡显示当前名鉴，场内保留资料所列名义。蓝光分轨、MC 和现场曲序可能不同。</p>
  <div class="chips">${links.filter(([u])=>u&&/^https?:\/\//.test(u)&&!seen.has(u)&&seen.add(u)).map(([u,t])=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} ${icon('out',12)}</a>`).join('')}</div></details>`
 }
 function lvTrack(s,j,context='show',expanded=false){
  const r=s.tracks[j], [num,n,ids,label,note,warning]=r,all=isFull(r,s);
  const kind=trackMeta(r,s);
  const small=[label&&label!=='全员'?esc(label):'',ids.length?(warning?'已确认 ':r.external?'偶像大师 ':'')+countCredits(ids):'',kind!==label&&!['演唱','见署名'].includes(kind)?kind:'',note?esc(note):'',s.parts?.[num]&&ids.length?Object.keys(s.parts[num]).join('、'):''].filter(Boolean).join(' · ');
  return `<details class="lv-track" data-track="${j}" ${expanded?'open':''}>
    <summary><span class="lv-no">${esc(String(num).padStart(2,'0'))}</span><span class="lv-tname"><strong>${esc(n)}</strong><small>${small}</small></span><span class="st-badges"><span class="lv-kind ${all?'many':!r.external&&ids.length===1?'one':''}">${flag(r,s)}</span>${all&&cross(r)&&!r.external?'<span class="lv-kind">跨企划</span>':''}</span>${icon('down',15)}</summary>
    <div class="lv-credit">${s.trackNotes?.[num]?'<p class="lv-muted">'+esc(s.trackNotes[num])+'</p>':''}${warning?`<p class="lv-warn">${esc(warning)}</p>`:''}
    ${r.external?`<p class="lv-muted">共同出演 · ${esc(r.external)}</p>`:''}
    ${ids.length?(s.parts?.[num]||s.visual&&stageParts(s,r).length?'<p class="lv-muted">演唱</p>':'')+castList(ids,s):hasParts(r,s)?'':instrument(r)?'<p class="lv-muted">本曲为器乐演奏，保留原曲序，不计入演唱。</p>':'<p class="lv-muted">本条保留演出署名，暂不计入个人演唱。</p>'}
    ${stageCredits(s,r,true)}
    <div class="lv-acts">${NaviLibrary.pin(NaviLibrary.track(s,j))}${context!=='song'?songButton(r.key,icon('music',15)+(music.get(r.key)?.records.length?'发行版本 · '+music.get(r.key).records.length+'　':'')+'历次舞台 · '+(songs.get(r.key)?.length||1),'',{r,s,j}):''}
    ${context!=='show'?trigger(s,'本场完整歌单 '+icon('next',14),j):''}</div></div>
  </details>`;
 }
 let setQuery='';
 function setMatches(s){
  const value=setQuery.normalize('NFKC').trim();
  if(!value)return null;
  const number=value.match(/^(?:#|第|M-?)?\s*(\d{1,3})(\+?)\s*首?$/i);
  const term=NaviShows.fold(value),cv=!number&&actorIds(value).length,ids=number||cv?[]:filterIds(norm(value),true);
  const pair=number?[]:NaviTitles.pair?.(value)||[],titles=number?null:NaviTitles.search(value);
  const exact=titles?.full,small=/^[a-z0-9]{1,2}$/.test(term);
  const found=new Set();
  s.tracks.forEach((r,j)=>{
   if(number){if(String(r[0]).replace(/^0+(?=\d)/,'')===String(+number[1])+number[2])found.add(j);return}
   if(!term)return;
   const h=titles.out.get(music.get(r.key));
   if(h&&!h.album&&(!exact||h.score<40)&&(!h.stage||h.stage({s,r,j})))found.add(j);
   if(exact)return;
   if(pair.length){if(confirmed(r)&&pair.every(i=>r[2].includes(i)))found.add(j);return}
   const match=text=>{
    const v=NaviShows.fold(text);
    return small||term.length===1?v===term:v.includes(term)
   };
   if([r[1],r[3],r.external].some(match)||r[2].concat(partPeople(s,r)).some(i=>cv?actorMatches(i,s,value):ids.includes(i)||match(actor(i,s))||match(name(i))))found.add(j)
  });
  return found
 }
 function setFinder(){
  return `<div class="ls-finder"><label>${icon('search',16)}<input type="search" id="ls-find" aria-label="在本场歌单查找" maxlength="120" autocomplete="off" placeholder="本场查找歌名、出演者或曲序" value="${esc(setQuery)}"></label>${btn('set-first','定位首条')}${btn('set-clear','清空')}</div><p class="ls-count" role="status"></p>`
 }
 function updateSet(){
  const s=index.get(selected),box=dest.querySelector('#lv-set');
  if(!s||!box||route!=='show')return;
  const matches=setMatches(s),items=box.querySelectorAll('.lv-track');
  let n=0;
  for(const el of items){
   el.hidden=!!matches&&!matches.has(+el.dataset.track);
   if(!el.hidden)n++;
   else if(focusRow===+el.dataset.track)focusRow=''
  }
  box.querySelector('h2 small').textContent=n;
  box.querySelector('.ls-count').textContent=matches?(n?'当前筛选中找到 '+n+' 条，共 '+items.length+' 条':'当前筛选中未找到匹配曲目，请更换关键词或调整上方筛选。'):'';
  box.querySelector('[data-l=set-first]').hidden=!matches||!n;
  box.querySelector('[data-l=set-clear]').hidden=!setQuery;
  const spread=box.querySelector('[data-l=spread]');
  spread.disabled=!n;
  spread.innerHTML=icon('people',15)+(n&&[...items].every(el=>el.hidden||el.open)?'收起阵容':'展开阵容')
 }
 function firstInSet(){
  const target=dest.querySelector('#lv-set .lv-track:not([hidden])');
  if(!target)return;
  target.open=true;focusRow=+target.dataset.track;
  target.querySelector('summary')?.focus({preventScroll:true});
  address();scrollTrack()
 }
 function showPage(){
  const s=index.get(selected),days=events.get(s.g),allRows=s.tracks.map((r,j)=>({r,j,s})),rows=allRows.filter(({r})=>test(r,s,mode)&&passes(r,s));
  const spot=s.note||s.tracks.filter(r=>r[4]?.includes('新曲')).map(r=>'新曲《'+r[1]+'》').slice(0,3).join(' · ');
  return `${up()}<section class="lv-event"><div class="lv-poster">${cover(s,true)}</div><div class="lv-head">
    <div class="lv-date">${tagName(s)} ${details(s)}</div>
    <h1>${esc(omitDay(s.n,s))}${s.sub?'<br>'+esc(omitDay(s.sub,s)):''}</h1><p>${esc(s.v)}</p>
    <div class="lv-acts">${btn('jump','查看歌单 '+icon('down',14),'','lv-primary')}${NaviLibrary.pin(['show',s.id])}</div></div></section>
    ${days.length>1?`<div class="lv-chips lv-days-select">${days.map(t=>btn('switch',esc(t.sub||t.day)+`<small>${when(t).slice(5)}</small>`,`data-show="${t.id}" aria-pressed="${t===s}"`)).join('')}</div>`:''}
    ${window.AtlasWorks?.forLive(s)||''}
    ${spot?`<p class="lv-highlight">${icon('star',16)}${esc(spot)}</p>`:''}
    <details class="lv-cast"><summary><strong>${s.external?'偶像大师一方':'出演阵容'}　${countCredits(s.cast)}</strong>${faces(s.cast,7,4)}${icon('down',17)}</summary>
    <p class="lv-muted">${s.external?'人数仅计偶像大师一方，其他出演者见对应曲目。':'按角色或演出署名计数。角色登台与声优本人到场有区别。'}${s.pre?.some(i=>s.cast.includes(i))?'预录音源已标记。':''}</p>${castList(s.cast,s,false,true)}
    ${s.pre?.some(i=>!s.cast.includes(i))?`<p class="lv-muted">另有预录署名，未计入上方人数或单曲演唱记录。</p>${castList(s.pre.filter(i=>!s.cast.includes(i)),s)}`:''}</details>
    <section class="lv-box lv-set" id="lv-set"><div class="lv-pair"><h2>演出歌单 <small>${rows.length}</small></h2>${btn('spread',icon('people',15)+'展开阵容','','lv-note-btn')}</div>
    ${groupControls(allRows)}${setFinder()}
    ${rows.length?rows.map(({j})=>lvTrack(s,j,'show',j===focusRow)).join(''):empty('当前筛选下没有歌曲')}</section>${sources(s)}`
 }
 // Public links keep the filters of just this character. Never copy the
 // complete private map or any viewer history to query parameters.
 const personFormats=new Map([['现场','stage'],['预录','recorded'],['角色舞台','xr'],['形式未标明','unknown']]);
 function personalSet(s,ss,id,p){
  const other=(s.parts||s.visual)&&p.m==='all'&&!p.hideFull?s.tracks.map((r,j)=>partPeople(s,r).includes(id)?lvTrack(s,j,'person'):'').join(''):'';
  const vocal=ss.map(({j})=>lvTrack(s,j,'person')).join('');
  if(other)return vocal+'<h4>其他舞台参与 · 不计演唱</h4>'+other;
  if(vocal)return vocal;
  return '<p class="lv-muted">'+(roleName(s,id)?esc(roleName(s,id))+' · 不计演唱。':'记录中有出演署名，暂无可确认的分曲演唱。')+'</p>'
 }
 function profileHTML(id){
  const rows=entries.get(id)||[],p=personal[id]||{m:'all',yr:'',n:8};
  const inYear=rows.filter(s=>!p.yr||listYear(s)===p.yr);
  const formats=uniqIds(rows.map(s=>stageLabel(s,id)));
  const visuals=shows.filter(s=>s.visual?.[id]&&(!p.yr||listYear(s)===p.yr));
  const yrs=uniqIds(rows.concat(shows.filter(s=>s.visual?.[id])).map(listYear)).sort().reverse(),sel=inYear.filter(s=>!p.form||stageLabel(s,id)===p.form).map(s=>({s,ss:s.tracks.map((r,j)=>({r,j})).filter(({r})=>r[2].includes(id)&&confirmed(r)&&test(r,s,p.m)&&(!p.hideFull||!isFull(r,s)))})).filter(x=>x.ss.length||p.m==='all'&&!p.hideFull);
  if(!rows.length&&!visuals.length&&people.get(id)?.upcoming?.length)return '';
  if(!rows.length&&!visuals.length)return empty('暂未收录可确认的演出','这不代表该角色没有参加过 Live。')+btn('browse','浏览 Live 档案馆','','lv-more');
  return `<section class="lv-personal">
   <div class="lv-pair"><strong>${sel.length} 场 · ${sel.reduce((n,x)=>n+x.ss.length,0)} 条演唱记录</strong>${yearSelect(p.yr,'py',yrs)}</div>
   ${formats.length>1?`<div class="lv-form">${chips([['','全部形式'],...formats.sort((a,b)=>['现场','预录','角色舞台','形式未标明'].indexOf(a)-['现场','预录','角色舞台','形式未标明'].indexOf(b)).map(key=>[key,key+' '+inYear.filter(s=>stageLabel(s,id)===key).length+' 场'])],'pform',p.form||'')}</div>`:''}
   ${!p.form?visuals.map(s=>{const j=s.tracks.findIndex(t=>t[0]===s.visual[id]);return `<div class="lv-appearance">${trigger(s,'另有角色影像 · '+when(s)+' '+s.day+' '+icon('next',14),j)}<small>${esc(s.tracks[j][4])}不计入演唱场次。</small></div>`}).join(''):''}
   ${[10009,10010].includes(id)?`<p class="lv-muted">这里只统计明确列出该角色的记录。另有 ${count(-1)} 场含双海姐妹合并署名，<button class="lv-jump" data-l="twins">查看合并记录</button></p>`:''}
   <div class="st-filters">${chips(options,'pmode',p.m)}${fullButton(p.hideFull,'phidefull')}</div>
   ${p.yr||p.form||p.m!=='all'||p.hideFull?btn('preset','清空本页筛选','','lv-jump'):''}
   ${btn('partner',icon('people',16)+'查找和谁一起唱过',`data-i="${id}"`,'lv-jump')}
   ${sel.length?sel.slice(0,p.n).map(({s,ss})=>`<details class="lv-pshow"><summary><span class="lv-pt">${cover(s)}</span><span><small>${details(s)} · ${stageLabel(s,id)?stageLabel(s,id)+' · ':''}${roleName(s,id)?esc(roleName(s,id))+' · ':''}${ss.length} 首演唱</small><strong>${esc(fullName(s))}</strong></span>${icon('down',16)}</summary>
   <div class="lv-acts">${trigger(s,'本场歌单与来源 '+icon('next',14))}${actor(id,s)?`<small>${esc(actor(id,s))}${s.pre?.includes(id)?' · 预录':''}</small>`:''}</div>
   ${personalSet(s,ss,id,p)}</details>`).join(''):empty('当前筛选下没有演唱记录')}
   ${sel.length>p.n?btn('moreperson','更多演出 '+icon('down',14),'','lv-more'):''}
  </section>`
 }
 profileHTML.params=(id,v)=>{
  const p=personal[id];
  if(!p)return;
  if(p.yr)v.set('ly',p.yr);
  if(p.form&&personFormats.has(p.form))v.set('lf',personFormats.get(p.form));
  if(p.m&&p.m!=='all')v.set('lm',p.m);
  if(p.hideFull)v.set('lh','1');
  if(p.n>8)v.set('ln',String(p.n))
 };
 profileHTML.fromParams=(id,q)=>{
  const rows=entries.get(id)||[];
  const forms=new Set(rows.map(s=>stageLabel(s,id)));
  const yrs=rows.concat(shows.filter(s=>s.visual?.[id])).map(listYear);
  const form=forms.size>1?[...forms].find(label=>personFormats.get(label)===q.get('lf')):'';
  const m=options.find(([k])=>k===q.get('lm'))?.[0]||'all';
  const n=Number(q.get('ln'));
  personal[id]={m,form:form||'',yr:yrs.includes(q.get('ly'))?q.get('ly'):'',hideFull:q.get('lh')==='1',
   n:Number.isInteger(n)&&n>8&&n<rows.length+15&&(n-8)%15===0?n:8}
 };
 function rowList(a,compare=false){
  return a.length?`<div class="lv-stack">${a.slice(0,limit).map(({r,j,s})=>{
   const id=s.id+':'+j;return `<article class="lv-line">${trigger(s,`<span><small>${details(s)} · ${esc(meta[s.b][0])}${s.format==='xr'?' · 角色舞台':s.format==='recorded'?' · 预录':''}</small><strong>${esc(fullName(s))}</strong></span>${icon('next',16)}`,j)}
    ${lvTrack(s,j,compare?'song':'joint',compare&&a.length<5)}
    ${compare&&confirmed(r)&&!r.external?btn('choose',opened.includes(id)?'✓ 已选中':'对比这场',`data-ref="${id}" aria-pressed="${opened.includes(id)}"`,'lv-choose'):''}</article>`}).join('')}</div>${more(a.length)}`:empty('暂无符合条件的演唱记录')
 }
 function lineup(r){
  const models=music.get(r.key)?.records.filter(isRoster)||[];
  if(!models.length||!r[2].length||r[5]||r.external)return 'other';
  return models.some(x=>!x.guests?.length&&same(x.ids,r[2]))?'same':models.some(x=>x.ids.some(i=>r[2].includes(i)))?'part':'cover'
 }
 function historyPage(){
  const d=music.get(selected),a=d.live,orig=d.records.filter(isRoster);
  const head=musicHead(d)+(window.AtlasWorks?.forSong(d.key)||'');
  if(!a.length)return head;
  const rows=a.filter(({r,s})=>passes(r,s)&&(!historyMode||lineup(r)===historyMode||historyMode==='special'&&/mix|ver[. ]|メドレー|ショート|アレンジ|remix|串烧|短版|重编/i.test(r[1]+' '+(r[4]||''))||historyMode==='cross'&&cross(r)));
  const comparable=rows.filter(({r})=>confirmed(r)&&!r.external);
  const top=opened.map(k=>rowById.get(k)).filter(Boolean),common=top.length===2?top[0].r[2].filter(i=>top[1].r[2].includes(i)):[];
  return `${head}
  ${opened.length?`<div class="lv-compare"><div class="lv-pair"><strong>${top.length===2?'两场共有 '+countCredits(common):'再选一场对比阵容'}</strong>${btn('unpick','清空')}</div>${top.length===2?castList(common,top[0].s):''}
  <div class="lv-split">${top.map(({s,r})=>`<div><strong>${details(s)}</strong><small>${esc(fullName(s))}</small>${r[5]?`<p class="lv-warn">${esc(r[5])}</p>`:''}${top.length===2?'<b>仅此场</b>':''}${castList(r[2].filter(i=>!common.includes(i)),s)}${r[2].length===common.length?'<small>无额外成员</small>':''}</div>`).join('')}</div></div>`:''}
  <div class="lv-pair lv-count"><strong>历次舞台 · ${rows.length}</strong>${comparable.length>1&&opened.length!==2?btn('auto','对比最早和最近', 'data-old="'+comparable.at(-1).s.id+':'+comparable.at(-1).j+'" data-new="'+comparable[0].s.id+':'+comparable[0].j+'"', 'lv-note-btn'):''}</div>
  ${groupControls(a,[['','全部'],...(orig.length?[['same','阵容一致'],['part','部分重合'],['cover','不同阵容']]:[]),['cross','跨企划'],['special','特别版本']],'history',historyMode)}${rowList(rows,true)}`
 }
 function cueKey(){return 'imasAtlas.live.cues.'+selected}
 function times(){try{return JSON.parse(localStorage.getItem(cueKey())||'{}')||{}}catch{return {}}}
 const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function seconds(t){const a=t.trim().replace(/：/g,':').split(':');if(!a.every((x,i)=>/^\d+$/.test(x)&&(!i||+x<60))||a.length>3)return NaN;return a.reduce((n,x)=>n*60+Number(x),0)}
 function stage(){
  const s=index.get(selected),c=times(),r=s.tracks[spotlight];
  return `${up()}<section class="lv-stage">
   <div class="lv-pair"><span>${details(s)}</span><span>${spotlight+1} / ${s.tracks.length}</span></div>
   <p>${esc(fullName(s))}</p><div class="lv-progress"><i style="width:${(spotlight+1)*100/s.tracks.length}%"></i></div>
   <div class="lv-transport"><h1>${esc(r[0])}　${esc(r[1])}</h1>
   <div class="lv-step">${btn('prev',icon('back',17)+'上一首',!spotlight?'disabled':'')}<select aria-label="跳转曲目" data-lsel="track">${s.tracks.map(([o,t],i)=>`<option value="${i}" ${i===spotlight?'selected':''}>${esc(o)}. ${esc(t)}${c[i]!=null?'　'+fmt(c[i]):''}</option>`).join('')}</select>${btn('next','下一首'+icon('next',17),spotlight===s.tracks.length-1?'disabled':'')}</div>
   </div>
   <div class="lv-status">${r[5]?esc(r[5]):esc([...new Set([r[3]||flag(r,s),cross(r)?'跨企划':'',trackMeta(r,s)])].filter(Boolean).join(' · '))}${r[2].length?(r.external?' · 偶像大师 ':' · ')+countCredits(r[2]):''}</div>
   ${r.external?`<p>共同出演 · ${esc(r.external)}</p>`:''}
   ${castList(r[2],s,true)}${stageCredits(s,r,true)}
   ${trigger(s,'本场完整歌单 '+icon('next',14),spotlight,'lv-jump')}
   </section>
   <section class="lv-box lv-clock"><div class="lv-pair"><h2>我的时间轴</h2><small>已标记 ${Object.keys(c).length} 首</small></div>
   <p class="lv-muted">不同回放的片头长度可能不同。按你观看的回放时间标记每首歌的起点，计时器会在已标记处自动换卡。仅存在本机，不播放音视频。</p>
   <div class="lv-step"><strong id="lv-clock">${fmt(now)}</strong>${btn('clock',running?'暂停':'开始计时')}${btn('stamp','标记本曲起点')}</div>
   <div class="lv-step"><input id="lv-time" value="${c[spotlight]!=null?fmt(c[spotlight]):''}" placeholder="分:秒 或 时:分:秒" aria-label="回放时间">${btn('savecue','保存时间')}${btn('seek','同步到此处')}${c[spotlight]!=null?btn('erase','清除'):''}</div>
   <p class="lv-warn" role="status">${esc(clockError)}</p></section>`
 }
 function move(k,auto=false){
  const s=index.get(selected);if(k<0||k>=s.tracks.length)return;
  const restoreFocus=document.activeElement?.dataset.lsel==='track';
  spotlight=k;clockError='';if(!auto)last=now;render();
  const bar=dest.querySelector('.lv-transport');
  const rect=bar?.getBoundingClientRect();
  if(rect&&(rect.top<1||rect.bottom>innerHeight-72))bar.scrollIntoView({block:'start'});
  if(restoreFocus)dest.querySelector('[data-lsel=track]')?.focus({preventScroll:true});
  window.NaviHistory?.queue()
 }
 function sync(force){
  const c=times(),eligible=Object.keys(c).map(Number).filter(i=>c[i]<=now&&(force||c[i]>last)).sort((a,b)=>c[b]-c[a]);
  last=now;
  if(eligible.length&&eligible[0]!==spotlight)move(eligible[0],true);
  if(force&&!eligible.length&&Object.keys(c).length){
   if(spotlight!==0)move(0,true);
   clockError='尚未到首个标记，暂显示第一首。'
  }else if(eligible.length&&clockError) {clockError='';const warning=dest.querySelector('.lv-clock [role=status]');if(warning)warning.textContent=''}
 }
 function control(cmd){
  clockError='';
  if(cmd==='clock'){
   if(running)stop();else{
    running=true;tick=now;anchor=Date.now();sync(true);
    timer=setInterval(()=>{now=tick+(Date.now()-anchor)/1000;if(!modal.open)sync(false);const x=$('#lv-clock');if(x)x.textContent=fmt(now)},300)
   }
  }else{
   const n=cmd==='stamp'?Math.floor(now):seconds($('#lv-time').value), c=times();
   if(cmd==='erase')delete c[spotlight];
   else if(!Number.isFinite(n)||n>86400)clockError='请输入有效时间，如 12:35。';
   else if(cmd==='seek'){now=tick=n;anchor=Date.now();sync(true)}
   else if(Object.keys(c).some(j=>+j<spotlight?c[j]>=n:+j>spotlight&&c[j]<=n))clockError='时间要晚于前一首，早于后一首。';
   else c[spotlight]=n;
   if(!clockError&&cmd!=='seek')try{localStorage.setItem(cueKey(),JSON.stringify(c))}catch{clockError='当前浏览器无法保存时间轴。'}
  }
  render()
 }


 function render(){
  active=true;
  if(page!=='relations')Relations.leave();
  if(page==='relations'){Relations.draw();address();return}
  if(kw&&page==='live')scope='all';
  if(route==='home'&&!kw)focusRow='';
  if(route==='show'&&index.has(selected)){
   const s=index.get(selected);
   NaviLibrary.visit(s.tracks[focusRow]?NaviLibrary.track(s,focusRow):['show',s.id])
  }else if(route==='song'&&music.has(selected)){
   const d=music.get(selected),origin=d.live.find(x=>rowToken(x)===sourceStage);
   NaviLibrary.visit(origin?NaviLibrary.track(origin.s,origin.j):leadRow>=0?['version',d.key,leadRow]:['song',d.key])
  }
  dest.innerHTML=(route==='creators'?Credits.page(selected,up()):route==='show'?showPage():route==='song'?historyPage():route==='stage'?stage():page==='songs'?shelf():home());
  if(route==='show')updateSet();
  address();
 }
 function suggestions(){
  const input=$('#lv-find');if(!input)return;
  const q=norm(input.value),res=(q?filterIds(q):[...favs]).filter(i=>!peoplePick.includes(i)).slice(0,10);
  $('#lv-suggestions').innerHTML=res.map(i=>btn('add',mug(i)+esc(name(i)),`data-i="${i}"`)).join('')||(q?'没有其他匹配角色':'')
 }
 function drawPersonal(){
  const root=$('#sections .lv-personal');
  if(root)root.outerHTML=profileHTML(cur);
  modal.scrollTop=Math.min(modal.scrollTop,$('#sections').offsetTop)
 }
 function updateCreators(k,value){
  if(route!=='creators'||!$('#cr-results'))return;
  const state=Credits.unpack(selected);
  if(k!=='take')delete state.take;
  state[k]=value;selected=Credits.pack(state);
  $('#cr-results').innerHTML=Credits.results(state);address();
  if(k==='role')dest.querySelector('[data-l=cr-role][aria-pressed=true]')?.focus({preventScroll:true});
  else if(k==='take')dest.querySelectorAll('.cr-grid>button')[Number(value)-24]?.focus({preventScroll:true});
  else if(k!=='q')dest.querySelector('[data-cr="'+k+'"]')?.focus({preventScroll:true})
 }
 function updateComparison(){
  const d=music.get(selected),root=dest.querySelector('#mu-compare');
  if(!root||!d)return;
  root.outerHTML=comparison(d,d.live);
  dest.querySelectorAll('[data-l=mu-ref]').forEach(b=>b.textContent=+b.dataset.val===reference?'当前对照版本':'用这个版本对比 Live');
  address()
 }
 function handle(d,el){
  const cmd=d.l;
  if(cmd==='joint-open'||cmd==='series-shows'){
   const chosen=uniqIds((d.v||'').split(',').map(Number).filter(i=>people.has(i)));
   if(cmd==='joint-open'&&chosen.length<2)return;
   window.NaviHistory?.push('live');if(modal.open)hide();
   document.body.classList.remove('search-open');
   reset();page='live';kw=search.value='';
   if(cmd==='series-shows')category=Object.hasOwn(meta,d.v)?d.v:'';
   else{scope='joint';peoplePick=chosen;joint=['both','disc','sing'].includes(d.val)?d.val:'sing'}
   all();pageTop();return
  }
  if(cmd==='creator')return run('creators',d.stateCreator||Credits.pack({q:d.q||''}));
  if(cmd==='cr-role')return updateCreators('role',d.val);
  if(cmd==='cr-more')return updateCreators('take',(+Credits.unpack(selected).take||24)+24);
  if(cmd==='up')return goUp();
  if(cmd==='musicinfo')return musicInfo();
  if(cmd==='music-person')return run('shelf',d.i);
  if(cmd==='mu-jump')return dest.querySelector('#'+d.val)?.scrollIntoView({block:'start'});
  if(cmd==='mu-clear'){reset();kw=search.value='';all();pageTop();return}
  if(cmd==='mu-return'){
   const row=dest.querySelector('.mu-variant[data-version="'+backToVersions+'"]');
   if(row){row.open=true;row.scrollIntoView({block:'center'});row.querySelector('summary').focus({preventScroll:true})}
   return
  }
  if(cmd==='mu-ref'){
   reference=+d.val;backToVersions=el.closest('[data-version]').dataset.version;
   updateComparison();dest.querySelector('#mu-compare')?.scrollIntoView({block:'start'});return
  }
  if(cmd==='edition'){
   const box=el.closest('.mu-versions');versionType=d.val;
   const total=box.querySelectorAll('.mu-variant').length;
   box.querySelector('.mu-version-count').textContent=(versionType?box.querySelectorAll('[data-format="'+versionType+'"]').length+' / ':'')+total;
   if(backToVersions){backToVersions=false;updateComparison()}
   for(const item of box.querySelectorAll('.mu-variant'))item.hidden=!!d.val&&item.dataset.format!==d.val;
   for(const button of box.querySelectorAll('[data-l=edition]'))button.setAttribute('aria-pressed',button===el);
   address();
   return
  }
  if(cmd==='genre'){genre=d.val;limit=18}
  if(cmd==='info')return show(`<div class="about-body"><h2>Live 档案馆</h2><p>共收录 ${shows.length} 个场次，包括部分合同、海外、特别及角色演出。这里只统计已收录的记录，公演主视觉缺失时以企划色代替。</p>
   <p>场次歌单参考アイマスDB、官方唱片资料、Fami通等演出报道。可在各场歌单底部核对。角色或全息舞台采用角色署名，不能据此认定声优本人到场。全员、组合署名按当场名单展开，预录和资料分歧另有标记。部分场次只保留组合或嘉宾署名。管弦乐演奏也保留曲序，不计入个人演唱。双海姐妹只写声优名且无角色区分时，合并署名。</p>
   <p>每个昼夜场分别计数。共同录音要求所选人物在同一条已核实发行记录中署名，同曲同阵容的重复收录合并显示，游戏与唱片曲目不计入 Live 合唱。仅影像登场另列，已确认的预录标明形式。全员和跨企划可以同时成立。跨企划按已识别角色所属的站内企划计算，隐藏全员曲可和其他条件叠加。小组指 2 至 8 位合唱。特别合作收录跨企划组合和与图鉴阵容不同的多人合作。特别版本按串烧、短版等标注筛选。场次间对比仅涉及已确认署名。演唱按已核实的角色或嘉宾编号统计，包含预录及角色舞台。仅列署名、器乐演奏另计。未标明形式时，不推定声优本人登台。</p>
</div>`,'about');
  if(cmd==='find'){window.NaviHistory?.push('live');const q=kw;reset();kw=search.value=q;page='live';all();pageTop();return}
  if(cmd==='twins-disc')return run('shelf','-1');
  if(['twins','browse','partner'].includes(cmd))return run('home',cmd,d.i)
  if(cmd==='preset'){delete personal[cur];drawPersonal();return}
  if(cmd==='pmode'||cmd==='phidefull'||cmd==='moreperson'||cmd==='pform'){
   const p=personal[cur]??={yr:'',m:'all',n:8};
   if(cmd==='moreperson'){p.n+=15;const at=modal.scrollTop;drawPersonal();modal.scrollTop=at}
   else{if(cmd==='pform')p.form=d.val;else if(cmd==='phidefull')p.hideFull=!p.hideFull;else p.m=d.val;p.n=8;drawPersonal()}
   return
  }
  if(cmd==='show'||cmd==='switch')return run('show',d.show,d.j!==undefined&&d.j!==''?+d.j:'',cmd==='switch');
  if(cmd==='song')return run('song',d.key,'',false,d.record,d.stageRef);
  if(cmd==='set-first')return firstInSet();
  if(cmd==='set-clear'){
   setQuery='';const input=dest.querySelector('#ls-find');input.value='';updateSet();address();input.focus({preventScroll:true});return
  }
  if(cmd==='jump')return $('#lv-set').scrollIntoView({block:'start'});
  if(cmd==='stage')return run('stage',selected,+d.j);
  if(cmd==='prev'||cmd==='next')return move(spotlight+(cmd==='prev'?-1:1));
  if(['clock','stamp','savecue','erase','seek'].includes(cmd))return control(cmd);
  if(cmd==='spread'){
   const all=[...dest.querySelectorAll('.lv-track:not([hidden])')],open=all.some(e=>!e.open);
   all.forEach(e=>e.open=open);el.innerHTML=icon('people',15)+(open?'收起阵容':'展开阵容');return
  }
  if(cmd==='brand'){category=d.val;limit=18}
  if(cmd==='scope'){pairReset();hideFull=false;stageForm='';scope=d.val;kw=search.value='';mode='all';limit=18;year='';category='';joint='both';all();return}
  if(cmd==='hidefull'){hideFull=!hideFull;limit=24;focusRow=''}
  if(cmd==='mode'){mode=d.val;limit=24;focusRow=''}
  if(cmd==='more')limit+=24;
  if(cmd==='add'&&!peoplePick.includes(+d.i)){
   if(!peoplePick.length)pairReset();
   peoplePick.push(+d.i);limit=24;mode='all';hideFull=false;stageForm='';
   if(peoplePick.length>1)joint=recordingMatches(peoplePick).length&&!shows.some(s=>s.tracks.some(t=>peoplePick.every(i=>t[2].includes(i))))?'disc':'sing'
  }
  if(['six','ijigen','cryst'].includes(cmd)){
   pairReset();
   peoplePick=cmd==='six'?[...six]:cmd==='ijigen'?[20084,30034,50016]:[10002,20083,30001,40034,50017];
   hideFull=false;stageForm='';mode='all';limit=24;joint=cmd==='six'?'sing':'disc'
  }
  if(cmd==='drop'){pairReset();stageForm='';peoplePick=peoplePick.filter(i=>i!==+d.i);limit=24;if(joint==='disc'&&peoplePick.length<2)joint='both'}
  if(cmd==='favperson'){profile(+d.i,true,'live');return}
  if(cmd==='joint'){joint=d.val;limit=24}
  if(cmd==='pair-only'){pairOnly=!pairOnly;limit=24}
  if(cmd==='pair-clear'){pairReset();limit=24;mode='all';hideFull=false;stageForm=''}
  if(cmd==='history'){historyMode=d.val;limit=24}
  if(cmd==='unpick')opened=[];
  if(cmd==='choose')opened=opened.includes(d.ref)?opened.filter(e=>e!==d.ref):[...opened.slice(-1),d.ref];
  if(cmd==='auto'){if(d.old&&d.new)opened=[d.old,d.new];else{const a=songs.get(selected).filter(({r})=>confirmed(r)&&!r.external);if(a.length>1)opened=[a.at(-1),a[0]].map(t=>t.s.id+':'+t.j)}}
  const expanded=route==='song'||cmd==='more'?[...dest.querySelectorAll('details')].map(t=>t.open):null;
  render();
  if(expanded&&cmd!=='history'&&cmd!=='hidefull')dest.querySelectorAll('details').forEach((t,i)=>{if(i<expanded.length)t.open=expanded[i]});
  if(cmd==='add'){$('#lv-find')?.focus({preventScroll:true});suggestions()}
  if(['auto','choose'].includes(cmd)&&opened.length===2)dest.querySelector('.lv-compare')?.scrollIntoView({block:'start'});
  if(['mode','brand','history','genre'].includes(cmd))dest.querySelector(`button[data-l="${cmd}"][aria-pressed=true]`)?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function init(){
  restore();
  dest.addEventListener('toggle',ev=>{
   const row=ev.target;
   // A details toggle is queued. A new fragment may already be visible before
   // hashchange renders it. The previous view must not replace the new URL.
   if(active&&(route==='show'||route==='song')&&row.matches('.lv-track,.mu-variant')&&
      location.hash!==path())return;
   if(active&&route==='song'&&row.matches('.mu-variant')&&dest.contains(row)){
    expandedRows=Array.from(dest.querySelectorAll('.mu-variant[open]'),x=>+x.dataset.version);
    address();return
   }
   if(!active||route!=='show'||!row.matches('.lv-track')||!dest.contains(row))return;
   if(row.hidden)return;
   if(row.open)focusRow=+row.dataset.track;
   else if(focusRow===+row.dataset.track)focusRow='';
   const spread=dest.querySelector('[data-l=spread]');
   if(spread)spread.innerHTML=icon('people',15)+(dest.querySelector('.lv-track:not([hidden]):not([open])')?'展开阵容':'收起阵容');
   address()
  },true);
  for(const event of ['input','compositionend'])document.addEventListener(event,ev=>{if(ev.target.id==='cr-query'&&!ev.isComposing)updateCreators('q',ev.target.value)});
  document.addEventListener('input',ev=>{if(ev.target.id==='lv-find')suggestions()});
  for(const kind of ['input','compositionend'])dest.addEventListener(kind,ev=>{
   if(ev.target.id==='ls-find'&&!ev.isComposing&&route==='show'){
    setQuery=ev.target.value;updateSet();address()
   }
  });
  dest.addEventListener('keydown',ev=>{
   if(ev.target.id==='ls-find'&&!ev.isComposing&&ev.key==='Enter'){
    ev.preventDefault();firstInSet()
   }
  });
  document.addEventListener('change',ev=>{
   const t=ev.target,v=t.value;
   if(t.dataset.cr)return updateCreators(t.dataset.cr,v);
   if(['pairYear','pairBrand'].includes(t.dataset.lsel)){
    if(t.dataset.lsel==='pairYear')pairYear=v;else pairBrand=v;
    limit=24;render();dest.querySelector('[data-lsel="'+t.dataset.lsel+'"]')?.focus({preventScroll:true});return
   }
   if(t.dataset.lsel==='order'){order=v;limit=18;render()}
   if(['stagepick','reference'].includes(t.dataset.lsel)){
    if(t.dataset.lsel==='stagepick')stagePick=+v;else reference=+v;
    updateComparison();
    dest.querySelector('[data-lsel="'+t.dataset.lsel+'"]')?.focus({preventScroll:true})
   }
   if(t.dataset.lsel==='stageform'){stageForm=t.value;limit=24;focusRow='';render();dest.querySelector('[data-lsel=stageform]')?.focus({preventScroll:true})}
   if(t.dataset.lsel==='year'){year=v;limit=18;render()}
   if(t.dataset.lsel==='track')move(+v);
   if(t.dataset.lsel==='py'){const p=personal[cur]??={yr:'',m:'all',n:8};p.yr=v;p.n=8;drawPersonal()}
  });
  if(typeof window.addEventListener==='function')window.addEventListener('hashchange',()=>{
   if(!/^#(live|songs|relations)(?:$|\/)/.test(location.hash))return;
   if(modal.open)hide();
   reset();document.body.classList.remove('search-open');kw=search.value='';restore();
   NaviHistory.renderHash(location.hash,pageTop);
   if(route==='show'&&focusRow!=='')scrollTrack()
  });
  if(route==='show'&&focusRow!=='')scrollTrack()
 }
 function key(e){
  if(!active||e.target.closest('input,select,textarea'))return false;
  if(page==='relations')return false;
  if(e.key==='Escape'&&route!=='home'){goUp();return true}
  if(route!=='stage'||!['ArrowLeft','ArrowRight'].includes(e.key))return false;
  e.preventDefault();move(spotlight+(e.key==='ArrowRight'?1:-1));return true
 }
 return {render,handle,leave,twinLink,snapshot,restoreSnapshot,isRoot,path,network:{docs,songKey,music,rowToken,filterMusic,actor,actorIds,actorMatches,recordActorMatches,confirmed,discKeys,vocalKeys,trackMeta,roleName,cover,filterIds,isFull,fullName,name,songButton,trigger,run,address,goUp,hasReturn},reset,key,init,clearRoute,count,link,moreSongs,profileHTML,searchHints,isFavorites:()=>scope==='fav',get active(){return active}}
}
