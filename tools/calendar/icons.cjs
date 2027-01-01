// Recreate the approved star trail from the site's header. Run with Node + sharp.
'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const root=path.resolve(__dirname,'../..');
const sky=fs.readFileSync(path.join(root,'js/sky.js'),'utf8');
const original=sky.match(/const logo=.*?(<svg .*?<\/svg>)/)[1].replace('width="47" height="44" ','xmlns="http://www.w3.org/2000/svg" ');
const svg=(s,b='0 0 64 64')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b}">${s}</svg>`;
const A=(n,dark)=>{
 let highlight=dark?'#82e0ff':'#31c8ff', ink=dark?'#59abff':'#1453d6', body=dark?'#3098ff':'#1680ff';
 if(n>=40)return original.replace('#1680ff',body).replace('#31c8ff',highlight).replace('#1453d6',ink).replace('#fff',dark?'#23252a':'white');
 return svg(`<path fill="${body}" d="M28 6L31 18L44 19L32 27L31 42L20 34L5 41L14 26L6 17L20 16Z"/>
 <path fill="${highlight}" d="M28 6L31 18L44 19L21 27L6 17L20 16Z"/>
 <path d="M7 29C-7 51 40 29 46 12" fill="none" stroke="${dark?'#24252a':'white'}" stroke-width="${n<24?7:5.8}"/>
 <path d="M7 29C-7 51 40 29 46 12" fill="none" stroke="${ink}" stroke-width="${n<24?4.3:3.6}"/>
 <path fill="#ffb300" d="M43 0Q45 7 52 9Q45 11 43 18Q41 11 34 9Q41 7 43 0"/>${n<24?'':'<path fill="#ff628c" d="M8 2L10 7L15 9L10 11L1 9L6 7Z"/>'}`,'0 -5 52 52')
};

async function run(){
 const dir=path.join(root,'assets/icons');fs.mkdirSync(dir,{recursive:true});
 for(const n of [16,32,180,192,512]){
  for(const dark of (n>32?[false]:[false,true])){
   const touch=n>=180,side=touch?Math.round(n*.80/2)*2:n,pad=(n-side)/2;
   let im=sharp(Buffer.from(A(n,dark)),{density:1200}).resize(side,side,{fit:'contain',background:touch?'#ffffff':'#00000000'});
   if(touch)im=im.extend({top:pad,bottom:pad,left:pad,right:pad,background:'#ffffff'}).flatten({background:'#ffffff'});
   const dest=path.join(dir,'star-'+(dark?'dark-':'')+n+'.png');
   await im.png({compressionLevel:9}).toFile(dest);
  }
 }
}
run().catch(err=>{console.error(err);process.exitCode=1});
