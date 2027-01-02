'use strict';
const {monitor,identity,state,works,picture}=require('./store_icons.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const catalog=require('../reviews/store-icons.json');
for(const w of works.filter(w=>w.stores)){
 const {appStore:a,googlePlay:g}=catalog[w.id];
 const s=w.stores;
 const item={sellerName:a.publisher,trackName:a.name,trackViewUrl:s.appStore,currency:'JPY',trackId:s.appleId,bundleId:'jp.co.bandainamcoent.BNEI'+({G020:'0242',G025:'0310',G028:'0354',G036:'0416',G037:'0421'})[w.id],artworkUrl512:a.source};
 const apple=(x={},y={})=>identity({...w,stores:{...s,...y}},'appStore',JSON.stringify({results:[{...item,...x}]}));
 assert.equal(apple().source,a.source);
 for(const x of [{trackId:0},{sellerName:'Unknown'},{trackName:'wrong'},{currency:'USD'},{bundleId:'another'},{artworkUrl512:'https://example.org/icon.png'}])assert.throws(()=>apple(x));
 assert.throws(()=>apple({},{region:'TW'}));
 const play=(x={})=>identity(w,'googlePlay','<html lang="ja"><script type="application/ld+json">'+JSON.stringify({'@type':'SoftwareApplication',url:s.googlePlay,image:g.source,author:{name:g.publisher},name:g.name,offers:[{priceCurrency:'JPY'}],...x})+'</script>');
 assert.equal(play().source,g.source);
 assert.throws(()=>play({url:'https://play.google.com/?id=other'}));
 assert.throws(()=>play({offers:[{priceCurrency:'KRW'}]}));
 assert.equal(state(a,{...a,source:'new-url'}),'same');
 assert.equal(state(a,{...a,raw:'new'}),'encoding');
 assert.equal(state(a,{normalized:'other'}),'review');
 assert.equal(state(a,{normalized:'old'},['old']),'restored');
 assert.notEqual(a.key,g.key);
}
const workflow=fs.readFileSync(__dirname+'/../.github/workflows/store-icons.yml','utf8');
assert.match(workflow,/contents: read/);
assert.doesNotMatch(workflow,/push:|contents: write|git push|ship\.py|gh release|deploy-pages/);
(async()=>{
 await assert.rejects(picture(Buffer.from('not an image')));
 const dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'atlas-store-'));
 try{
  const report=await monitor(dir,()=>{throw Error('network')});
  assert.equal(Object.keys(report.items).length,5);
  for(const [id,platforms] of Object.entries(report.items)){
   for(const [platform,check] of Object.entries(platforms)){
    const prior=catalog[id][platform];
    assert.deepEqual(check,{status:'failed',error:'network',retained:prior.sha256});
    assert.deepEqual(fs.readFileSync(dir+'/'+id+'-'+platform+'-old.webp'),
                     fs.readFileSync(__dirname+'/../assets/works/'+prior.key+'.webp'));
    assert(!fs.existsSync(dir+'/'+id+'-'+platform+'-new.webp'))
   }
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 console.log('Store identity, failure, normalization, change, restoration and workflow checks passed')
})();
