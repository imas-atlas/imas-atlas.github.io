'use strict';
// Read-only monitor. The output must be outside the checkout. No changes are auto-approved.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {execFileSync}=require('node:child_process'), sharp=require('sharp'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), read=file=>fs.readFileSync(path.join(root,file),'utf8');
const works=JSON.parse(read('data/works.js').split(/^window\.ATLAS_WORKS=/)[1].trim().replace(/;$/,'')).items;
const ids={G020:'0242',G025:'0310',G028:'0354',G036:'0416',G037:'0421'};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const expect=(ok,key)=>{if(!ok)throw Error(key)};
function get(url){
 const data=execFileSync('curl',['--silent','--show-error','--fail','--max-time','40','--max-filesize','6000000','--proto','=https',url],{maxBuffer:6100000,stdio:['ignore','pipe','pipe']});
 return data
}
function identity(w,platform,text){
 const s=w.stores,apple=platform==='appStore',page=s[platform];
 const publisher='Bandai Namco Entertainment Inc.';
 expect(s.region==='JP'&&page===(apple?'https://apps.apple.com/jp/app/id'+s.appleId:'https://play.google.com/store/apps/details?id='+s.packageId+'&hl=ja&gl=JP'),'region-or-product');
 let name,version,source;
 if(apple){
  const a=JSON.parse(text).results;
  expect(a?.length===1,'listing-missing');
  const x=a[0],view=new URL(x.trackViewUrl);
  expect(view.origin==='https://apps.apple.com'&&view.pathname.startsWith('/jp/app/')&&view.pathname.endsWith('/id'+s.appleId)&&x.currency==='JPY','region');
  expect(String(x.trackId)===s.appleId&&x.bundleId==='jp.co.bandainamcoent.BNEI'+ids[w.id]&&x.sellerName===publisher,'identity');
  name=x.trackName;version=x.version;source=x.artworkUrl512
 }else{
  const x=Array.from(text.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),m=>JSON.parse(m[1])).find(i=>i['@type']==='SoftwareApplication');
  expect(x,'listing-missing');
  const link=new URL(x.url);
  expect(link.origin==='https://play.google.com'&&link.searchParams.get('id')===s.packageId&&x.author?.name===publisher,'identity');
  expect(x.offers?.some(o=>o.priceCurrency==='JPY')&&/<html[^>]+lang="ja"/.test(text),'region');
  name=x.name;source=x.image;const versions=[...new Set(Array.from(text.matchAll(/\["(\d+\.\d+\.\d+)"\]/g),m=>m[1]))];
  version=versions.length===1?versions[0]:null
 }
 const norm=s=>s.normalize('NFKC').replace(/\s/g,'');
 expect(norm(name)===norm(w.title),'wrong-title');
 const icon=new URL(source);
 expect(icon.protocol==='https:'&&!icon.username&&!icon.password&&!icon.port&&(apple?/^is\d+-ssl\.mzstatic\.com$/.test(icon.hostname):icon.hostname==='play-lh.googleusercontent.com'),'non-store-cdn');
 return {page,source,version,name,publisher,region:'JP'}
}
async function picture(buf){
 const im=sharp(buf,{limitInputPixels:4194304,failOn:'error'}),m=await im.metadata();
 expect(['jpeg','png','webp','avif'].includes(m.format)&&m.width===m.height&&m.width>=96&&m.width<=2048,'invalid-image');
 const pixels=await im.clone().resize(128,128).ensureAlpha().raw().toBuffer();
 const preview=await im.clone().resize({width:192,withoutEnlargement:true}).webp({quality:92}).toBuffer();
 return {raw:sha(buf),normalized:sha(pixels),sha256:sha(preview),preview}
}
function state(old,now,history=[]){
 if(!old)return 'new';
 if(old.normalized===now.normalized)return old.raw===now.raw?'same':'encoding';
 return history.includes(now.normalized)?'restored':'review'
}
async function monitor(out,request=get){
 const dir=path.resolve(out);
 fs.mkdirSync(dir,{recursive:true});
 expect(!fs.realpathSync(dir).startsWith(root+path.sep)&&fs.realpathSync(dir)!==root&&!fs.readdirSync(dir).length,'use a new external directory');
 const recorded=JSON.parse(read('reviews/store-icons.json')),report={checkedAt:new Date().toISOString(),items:{}};
 const write=(name,data)=>fs.writeFileSync(path.join(dir,name),data);
 for(const w of works.filter(w=>w.stores)){
  report.items[w.id]={};
  for(const platform of ['appStore','googlePlay']){
   const key=w.id+'-'+platform,old=recorded[w.id]?.[platform];
   if(old)write(key+'-old.webp',fs.readFileSync(path.join(root,'assets/works/'+old.key+'.webp')));
   try{
    const api=platform==='appStore'?'https://itunes.apple.com/lookup?id='+w.stores.appleId+'&country=jp':w.stores.googlePlay;
    const meta=identity(w,platform,request(api).toString());
    const {preview,...image}=await picture(request(meta.source));
    write(key+'-new.webp',preview);
    report.items[w.id][platform]={...meta,...image,status:state(old,image,old?.history),previous:old?.normalized}
   }catch(e){
    const error=e.status?(e.status===22?'unavailable':'network-'+e.status):e.name==='SyntaxError'?'parse':e.message.match(/^[a-z-]+$/)?.[0]||'parse-or-image';
    report.items[w.id][platform]={status:'failed',error,retained:old?.sha256||null}
   }
  }
 }
 write('review.json',JSON.stringify(report,null,2)+'\n');
 return report
}
module.exports={identity,state,picture,monitor,works};
if(require.main===module)monitor(process.argv[2]).then(r=>{
 let failed=false;
 for(const [k,v] of Object.entries(r.items))for(const [p,x] of Object.entries(v)){
  console.log(k,p,x.status,x.error||x.version);if(x.status==='failed')failed=true
 }
 if(failed)process.exitCode=1
});
