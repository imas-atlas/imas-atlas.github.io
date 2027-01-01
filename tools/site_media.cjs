// Create cacheable, on-demand files by unpacking the exact WebP bytes.
// Only the twelve home previews are resized. The full gallery stays untouched.
const fs=require('node:fs'),path=require('node:path'),hash=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'),base='assets/ui/',write=process.argv.includes('--write');
const read=k=>fs.readFileSync(path.join(root,k),'utf8').trim();
const digest=b=>hash.createHash('sha256').update(b).digest('hex').slice(0,16);
const keys=['hd-10002-td','hd-20084','hd-30004-td','hd-40034','hd-50011-2','gk-saki','hd-10005-td','hd-20083','hd-30001-td','hd-40015','hd-50009-3','gk-kotone'];
function save(k,b){
 const dest=path.join(root,k);
 if(write)fs.writeFileSync(dest,b);
 else if(!fs.readFileSync(dest).equals(Buffer.from(b)))throw Error('Outdated media '+k)
}
if(write)fs.mkdirSync(path.join(root,base),{recursive:true});
const marks=JSON.parse(read('data/marks.js').split(/=(.*)/s)[1].slice(0,-1));
for(const f of fs.readdirSync(path.join(root,'data')).filter(x=>/^signs\d+\.js$/.test(x)).sort())
 Object.assign(marks.signs,JSON.parse(read('data/'+f).split('signs,')[1].slice(0,-2)));
const files=new Set();
for(const group of Object.values(marks))for(const m of Object.values(group).flat()){
 if(!m.src.startsWith('data:image/webp;base64,'))throw Error(m.label);
 const b=Buffer.from(m.src.split(',')[1],'base64');
 if(b.toString('ascii',8,12)!=='WEBP')throw Error(m.label);
 const file=base+digest(b)+'.webp';save(file,b);m.src=file;files.add(file)
}
const thumbs={},prior=write?{}:JSON.parse(read('tools/home-previews.json'));
for(const k of keys){
 const src=path.join(root,'assets/art',k+'.webp'),source=digest(fs.readFileSync(src)),file=base+'home-'+k+'.webp';
 if(write){
  const hero=keys.indexOf(k)<6;
  execFileSync('magick',[src,'-resize',hero?'980x1420>':'650x995>','-quality',hero?'90':'86',path.join(root,file)])
 }
 const preview=digest(fs.readFileSync(path.join(root,file)));
 if(!write&&(prior[k]?.source!==source||prior[k]?.preview!==preview))throw Error('Check home preview '+k);
 thumbs[k]={source,preview};files.add(file)
}
save('tools/home-previews.json',JSON.stringify(thumbs,null,2)+'\n');
save('data/ui-index.js','window.NAVI_MARKS='+JSON.stringify(marks)+';\n');
console.log(files.size,'validated files,',Object.keys(marks.signs).length,'signatures');
