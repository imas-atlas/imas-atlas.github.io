'use strict';
// Local display preference. All canonical data, queries, labels used as keys and URLs
// stay in their original spelling. Revert from the source string, never by guessing.
window.AtlasLocale=(()=>{
 const key='imasAtlas.script.v1',d=window.ATLAS_VARIANTS;
 const lex=pairs=>{
  const table=new Map();
  function put(k,v){if(!k)return;let node=table;for(const c of k){if(!node.has(c))node.set(c,new Map());node=node.get(c)}node.value=v}
  for(const [k,v] of Object.entries(pairs))put(k,v);
  return {put,table}
 };
 const words=lex({...d.phrases,'企划':'企劃','企划名':'企劃名','企划内':'企劃內','制作人':'製作人','作词':'作詞','音乐':'音樂','发展':'發展','日历':'日曆','经历':'經歷','历程':'歷程','详细':'詳細','搜寻':'搜尋','搜索':'搜尋','搜索结果':'搜尋結果','搜索框':'搜尋框','软件':'軟體','出身地':'出身地','登录':'登入','账号':'帳號','加载':'載入','查看':'查看','头发':'頭髮','理发':'理髮','台上':'台上','后台':'後台','绰号':'綽號','图鉴':'圖鑑','收藏夹':'收藏夾','闪耀色彩':'閃耀色彩','团体':'團體','线索':'線索','新手':'新手','一只':'一隻','只有':'只有','里面':'裡面','哪里':'哪裡','这里':'這裡','链接':'連結'});
 const backwards=lex({...d.reverse,'搜尋':'搜索','製作人':'制作人','連結':'链接','載入':'加载','帳號':'账号'});
 const main={...d.to,'里':'里','台':'台','准':'準','后':'後','为':'為','说':'說','内':'內','着':'著','划':'劃','历':'歷','系':'系','签':'簽','线':'線','别':'別','群':'群','启':'啟','闲':'閒'};
 const original=new Map(),raw=new WeakMap(),attrs=['aria-label','alt','title','placeholder','aria-description'];
 let traditional=false,started=false,registered=false,sites=false,music=false;
 try{traditional=localStorage.getItem(key)==='hant'}catch{}
 function remember(s){
  if(typeof s!=='string'||!/[\u3400-\u9fff]/u.test(s))return;
  original.set(s,s);
  if(s.length>1)words.put(s,s)
 }
 function register(){
  if(!sites&&window.ATLAS_SITES){
   sites=true;
   for(const group of ATLAS_SITES.sites)for(const l of group.links)if(l.labelLang==='ja')remember(l.label)
  }
  if(!started&&window.IMAS){
   started=true;
   for(const p of window.IMAS.idols){remember(p.cv);remember(p.yomi);for(const v of p.nickJ||[])remember(v)}
   for(const g of IMAS.groups)if(g.name!=='极月学园')remember(g.name);
   for(const p of window.NAVI?.nodes||[])remember(p.jp);
   for(const k of ['staff','other','real','org'])for(const p of window.NAVI_PEOPLE?.[k]||[]){remember(p.cv);remember(p.yomi)}
  }
  if(!registered&&window.IMAS_CREATORS){registered=true;for(const [n,aliases] of IMAS_CREATORS[0]){remember(n);aliases.forEach(remember)}}
  if(!music&&typeof Live!=='undefined'&&Live?.network?.docs){
   music=true;
   for(const song of Live.network.docs){remember(song.name);for(const t of [...song.records,...song.games]){remember(t.title);remember(t.album)}}
   for(const s of window.LIVE_DB?.shows||[]){remember(s.n);remember(s.v);remember(Live.network.fullName(s));for(const r of s.tracks)remember(r[1])}
  }
 }
 function transliterate(txt,trie,map){
  let result='';
  for(let i=0;i<txt.length;){
   let found=null,end=i,node=trie.table;
   for(let j=i;j<txt.length&&(node=node.get(txt[j]));j++)if(node.value!==undefined){found=node.value;end=j+1}
   if(found!==null){result+=found;i=end}
   else {const c=String.fromCodePoint(txt.codePointAt(i));result+=map[c]||c;i+=c.length}
  }return result
 }
 function fold(txt){return transliterate(String(txt??''),backwards,d.back)}
 function display(txt){return traditional?asTraditional(txt):txt}
 function asTraditional(txt){
  if(!txt||original.has(txt)||!/[\u3400-\u9fff]/u.test(txt))return txt;
  return txt.split(/(https?:\/\/[^\s<>]+)/gu).map(part=>{
   if(part.startsWith('http')||original.has(part))return part;
   return transliterate(part,words,main)
  }).join('')
 }
 const ignored='script,style,template,textarea,code,[lang^="ja"],[translate="no"],.script-choice,.sn-reading,.sn-roman,.sn-track>span,.sn-cv,.sn-copylink,[data-raw]';
 function patch(node,attr=''){
  const val=attr?node.getAttribute(attr):node.data;
  if(!val)return;
  const bag=raw.get(node)||{},last=bag[attr],source=last&&val===last.sent?last.source:val;
  const sent=display(source);
  if(sent===val)return;
  bag[attr]={source,sent};raw.set(node,bag);
  if(attr&&node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=node.textContent;
  if(attr)node.setAttribute(attr,sent);else{
   const parent=node.parentElement;
   if(parent?.tagName==='OPTION'&&!parent.hasAttribute('value'))parent.value=source;
   node.data=sent
  }
 }
 function visit(n){
  if(n.nodeType===3){patch(n);return}
  if(n.nodeType!==1||n.matches(ignored))return;
  for(const a of attrs)if(n.hasAttribute(a))patch(n,a);
  for(let t=n.firstChild;t;t=t.nextSibling)visit(t)
 }
 const toggle=()=>'<div class="script-choice" role="group" aria-label="简体中文 / 繁體中文" translate="no">'+['hans','hant'].map((v,i)=>'<button type="button" data-script="'+v+'" lang="zh-'+v+'" aria-label="'+(i?'繁體中文':'简体中文')+'" aria-pressed="'+(traditional===!!i)+'">'+(i?'繁':'简')+'</button>').join('')+'</div>';
 function sync(){
  document.documentElement.lang=traditional?'zh-Hant':'zh-Hans';
  for(const b of document.querySelectorAll('[data-script]'))b.setAttribute('aria-pressed',String((b.dataset.script==='hant')===traditional));
  if(traditional)register();
  visit(document.body);visit(document.querySelector('title'));observer.takeRecords()
 }
 const observer=typeof MutationObserver==='undefined'?null:new MutationObserver(mutations=>{
  if(!traditional)return;
  register();
  for(const m of mutations){
   const parent=m.target.nodeType===1?m.target:m.target.parentElement;
   if(!parent?.isConnected||parent.closest(ignored))continue;
   if(m.type==='attributes')patch(m.target,m.attributeName);
   else if(m.type==='characterData')patch(m.target);
   else for(const n of m.addedNodes)if(n.isConnected)visit(n)
  }
  observer.takeRecords()
 });
 function insignia(id){
  const item=window.NAVI_MARKS?.logos?.[id==='hatsu'?'school':id];
  const text=id==='100'?'100 PRO':id==='goku'?'極月':id;
  return '<span class="atlas-insignia" aria-hidden="true">'+(item?'<img alt="" src="'+item.src+'">':'<span class="atlas-short" translate="no">'+text+'</span>')+'</span>'
 }
 function statement(){
  const body='<div class="about-body atlas-author"><h2>作者声明</h2><p>iM@S Atlas 是由偶像大师系列爱好者个人策划与维护的非官方中文图鉴。</p><p>希望刚接触这个系列的朋友能从感兴趣的歌曲、舞台或角色出发，逐步认识各个企划。熟悉系列的制作人也可以在这里查阅人物、组合与演出资料。</p><p>本站按作品设定和实际演出记录整理资料，力求平等呈现各企划、组合与角色。如发现遗漏或错误，欢迎联系管理员。</p><p>本站与万代南梦宫娱乐及相关权利方无官方隶属关系。作品、角色、图片和商标的权利归各自权利方所有。</p><div class="atlas-contact"><a target="_blank" rel="noopener noreferrer" href="https://github.com/imas-atlas/imas-atlas.github.io">GitHub 项目仓库 ↗</a><a target="_blank" rel="noopener noreferrer" href="https://x.com/shanghai821">X · @shanghai821 ↗</a></div></div>';
  const dialog=document.createElement('dialog');dialog.className='about atlas-declaration';dialog.setAttribute('aria-label','作者声明');
  dialog.innerHTML='<button class="close" aria-label="关闭" type="button">×</button>'+body;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
  document.body.append(dialog);dialog.showModal()
 }
 function attach(){
  document.querySelector('.sn-header .sn-actions')?.insertAdjacentHTML('afterend',toggle());
  sync();
  observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});
  document.addEventListener('click',e=>{
   const b=e.target.closest('button[data-script],button[data-author]');if(!b)return;
   e.stopPropagation();
   if(b.hasAttribute('data-author'))return statement();
   traditional=b.dataset.script==='hant';try{localStorage.setItem(key,b.dataset.script)}catch{}
   sync()
  },true);
  window.addEventListener('storage',e=>{if(e.key===key){traditional=e.newValue==='hant';sync()}})
 }
 if(observer&&typeof document?.querySelectorAll==='function')document.addEventListener('DOMContentLoaded',attach,{once:true});
 return {toggle,fold,insignia,display,asTraditional,get traditional(){return traditional}}
})();
