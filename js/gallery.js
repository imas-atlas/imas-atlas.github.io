'use strict';
// Fit only the occupied rectangle of transparent art. Both modes render the
// same complete source file. Signatures and printed layouts stay on canvas.
function viewArt(id,kind='art',initial=0){
 const p=people.get(id)||Directory.lookup(id);
 if(!p||document.querySelector('.art-pop[open]'))return;
 const frames=window.NAVI_ART?.[id]||Directory.images[id]||[];
 const artList=frames.filter(a=>!a.previewOnly),signs=window.NAVI_MARKS?.signs[id]||[];
 if(!signs.length)kind='art';
 let list=kind==='sign'?signs:artList,multi=list.length>1,tone='paper';
 if(!list.length)return;
 let lastArt=Math.max(0,artList.indexOf(frames[initial]));
 const owner=modal.open&&dmode==='detail'&&cur===id?modal.querySelector('.sn-stage'):null;
 let viewed=initial;
 const panel=document.createElement('dialog');
 const button=(op,label,inside,cls='')=>'<button type="button" data-view="'+op+'" aria-label="'+label+'" title="'+label+'" class="'+cls+'">'+inside+'</button>';
 const zoomSymbol=plus=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14'+(plus?'M12 5v14':'')+'"/></svg>';
 panel.className='art-pop';
 panel.setAttribute('aria-label',p.cn+' · 原图查看器');
 panel.style.setProperty('--tint',p.color||brands[p.b]?.[3]||'#1678ee');
 panel.innerHTML='<div class="av-bar"><div class="av-title"><b>'+safe(p.cn)+'<small></small></b><span></span></div>'+
  '<a class="av-src" target="_blank" rel="noopener noreferrer" title="在新窗口打开图片出处">出处 '+icon('out',15)+'</a>'+
  button('close','关闭查看器',icon('x',21),'close')+
  '<div class="av-options">'+(signs.length?button('art','官方原图','原图')+button('sign','官方角色签名','签名'):'')+
  '<div class="av-fit" role="group" aria-label="显示范围">'+button('person','适应人物','适应人物')+button('canvas','完整画布','完整画布')+'</div>'+
  button('paper','白色背景','')+button('mist','灰色背景','')+button('ink','深色背景','')+'</div></div>'+
  '<div class="av-stage" role="group" aria-label="立绘，双击或双指缩放，放大后拖动查看'+(multi?'，查看全图时可左右滑动切换':'')+'">'+
   '<div class="av-status" role="status"></div></div>'+
  '<div class="av-dock"><div class="av-tabs">'+button('prev','上一张立绘',icon('back',20))+'<span aria-live="polite"></span>'+button('next','下一张立绘',icon('next',20))+ '</div>'+
  '<div class="av-tools">'+button('out','缩小',zoomSymbol(false))+button('reset','恢复全图','100%','av-reset')+button('in','放大',zoomSymbol(true))+'</div></div>';
 document.body.appendChild(panel);
 const el=s=>panel.querySelector(s),area=el('.av-stage'),status=el('.av-status'),source=el('.av-src');
 const ctrl=k=>el('[data-view="'+k+'"]');
 const MAX=6,points=new Map();
 let index=0,image,box,w=0,h=0,base=1,zoom=1,x=0,y=0,gesture,tap;
 let mode='person',bounds=null,canvas=null;
 function setMode(next){
  mode=next;
  for(const k of ['person','canvas'])ctrl(k).setAttribute('aria-pressed',k===mode);
  box=canvas&&mode==='person'&&bounds?bounds:canvas;
  fit()
 }
 const clamp=(v,b)=>Math.min(b,Math.max(-b,v));
 function paint(){
  if(!box)return;
  const [l,t,bw,bh]=box,scale=base*zoom;
  // At fit, no part of the silhouette can be moved out of view.
  x=clamp(x,Math.max(0,(bw*scale-w)/2));
  y=clamp(y,Math.max(0,(bh*scale-h)/2));
  const left=w/2+x-(l+bw/2)*scale,top=h/2+y-(t+bh/2)*scale;
  image.style.transform='translate3d('+left+'px,'+top+'px,0) scale('+scale+')';
  area.classList.toggle('av-pannable',zoom>1);
  ctrl('reset').textContent=Math.round(zoom*100)+'%';
  ctrl('out').disabled=zoom===1;ctrl('in').disabled=zoom===MAX
 }
 function fit(){
  if(!box)return;
  w=area.clientWidth;h=area.clientHeight;
  if(!w||!h)return;
  const gutter=Math.max(6,Math.min(18,Math.min(w,h)*.035));
  base=Math.min((w-2*gutter)/box[2],(h-2*gutter)/box[3]);
  zoom=1;x=y=0;tap=null;gesture=null;points.clear();area.classList.remove('av-grabbing');paint()
 }
 function focus(level,fromX=0,fromY=0,toX=fromX,toY=fromY){
  if(!box)return;
  const next=Math.min(MAX,Math.max(1,level)),factor=next/zoom;
  x=toX-(fromX-x)*factor;y=toY-(fromY-y)*factor;zoom=next;paint()
 }
 function load(n){
  list=kind==='sign'?signs:artList;multi=list.length>1;
  el('.av-tabs').hidden=!multi;panel.dataset.kind=kind;
  for(const k of ['art','sign'])ctrl(k)?.setAttribute('aria-pressed',k===kind);
  background(tone);
  index=(n+list.length)%list.length;
  if(kind==='art')lastArt=index;
  panel.dataset.frame=String(Math.max(0,frames.indexOf(artList[lastArt])));
  if(window.NaviHistory?.has('art'))window.NaviHistory.save();
  const art=list[index];
  el('.av-title small').textContent='';
  points.clear();gesture=null;tap=null;box=canvas=null;
  bounds=kind==='art'&&!/合影|介绍卡|签名立绘/.test(art.label||'')?window.NAVI_BOUNDS?.[art.key]:null;
  el('.av-fit').hidden=!bounds;
  setMode(mode);
  area.classList.remove('av-grabbing','av-pannable');
  image?.remove();
  el('.av-title span').innerHTML=safe(brands[p.b]?.[0]||'相关人物')+(art.label?'<i> · </i><em>'+safe(art.label)+'</em>':'');
  if(multi)el('.av-tabs span').textContent=(index+1)+' / '+list.length;
  source.hidden=!art.url;if(art.url)source.href=art.page||art.url;
  if(el('.av-tools').contains(document.activeElement))ctrl('close').focus({preventScroll:true});
  for(const k of ['out','reset','in'])ctrl(k).disabled=true;
  ctrl('reset').textContent='100%';
  area.setAttribute('aria-busy','true');
  status.hidden=false;status.textContent='正在加载图片…';
  const img=image=new Image();
  img.draggable=false;img.alt=p.cn+' · '+(art.label||'立绘');
  img.hidden=true;
  img.onload=()=>{
   if(img!==image||!panel.open)return;
   const iw=img.naturalWidth,ih=img.naturalHeight;
   if(kind==='art')viewed=frames.indexOf(art);
   canvas=[0,0,iw,ih];
   if(bounds){
    const [left,top,bw,bh]=bounds;
    if(art.size?.[0]!==iw||art.size?.[1]!==ih||!(left>=0&&top>=0&&bw>0&&bh>0&&left+bw<=iw&&top+bh<=ih)){
     bounds=null;el('.av-fit').hidden=true
    }
   }
   el('.av-title small').textContent=iw+' × '+ih;
   status.hidden=true;area.setAttribute('aria-busy','false');ctrl('reset').disabled=false;
   setMode(mode);img.hidden=false
  };
  img.onerror=()=>{
   if(img!==image||!panel.open)return;
   area.setAttribute('aria-busy','false');
   status.innerHTML='暂时无法载入这张图片'+button('retry','重试','重试')
  };
  area.appendChild(img);img.src=art.src||src(art.key)
 }
 function background(shade){
  panel.dataset.tone=tone=shade;
  for(const k of ['paper','mist','ink'])ctrl(k).setAttribute('aria-pressed',k===tone)
 }
 function action(k){
  switch(k){
   case 'art':case 'sign':if(kind!==k){kind=k;load(k==='sign'?0:lastArt)}break;
   case 'ink':case 'mist':case 'paper':background(k);break;
   case 'person':case 'canvas':setMode(k);break;
   case 'prev':if(multi)load(index-1);break;
   case 'next':if(multi)load(index+1);break;
   case 'in':focus(zoom*1.5);break;
   case 'out':focus(zoom/1.5);break;
   case 'reset':fit();break;
   case 'retry':load(index);break;
   case 'close':panel.close();break
  }
 }
 // A quick tap just after a pan may have pointer events but no browser click.
 // Handle the toolbar on touch release, keeping native keyboard and mouse clicks.
 let press=null,handled=null;
 const dock=el('.av-dock');
 dock.addEventListener('pointerdown',e=>{
  const target=e.target.closest('[data-view]');
  if(e.pointerType==='touch'&&e.isPrimary&&target&&!target.disabled){
   press={target,id:e.pointerId,x:e.clientX,y:e.clientY};
   target.setPointerCapture(e.pointerId)
  }
 });
 dock.addEventListener('pointercancel',()=>{press=null});
 dock.addEventListener('pointerup',e=>{
  if(!press||press.id!==e.pointerId)return;
  const {target,x,y}=press;press=null;
  handled={target,time:e.timeStamp};
  if(!target.disabled&&Math.hypot(e.clientX-x,e.clientY-y)<16)action(target.dataset.view)
 });
 panel.addEventListener('click',e=>{
  const control=e.target.closest('[data-view]');
  if(control){
   if(handled?.target===control&&e.detail>0&&Math.abs(e.timeStamp-handled.time)<650){handled=null;return}
   action(control.dataset.view);return
  }
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 });
 function keys(e){
  if(!panel.open)return;
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.key;
  const op={'+':'in','=':'in','-':'out','0':'reset',Home:'reset',ArrowLeft:'prev',ArrowRight:'next'}[key];
  if(key==='Escape'){e.preventDefault();e.stopImmediatePropagation();panel.close();return}
  if(op||key.startsWith('Arrow'))e.stopImmediatePropagation();
  if(zoom>1&&key.startsWith('Arrow')){
   e.preventDefault();x+=key==='ArrowLeft'?60:key==='ArrowRight'?-60:0;y+=key==='ArrowUp'?60:key==='ArrowDown'?-60:0;paint()
  }else if(op){e.preventDefault();action(op)}
 }
 document.addEventListener('keydown',keys,true);
 const position=e=>{const r=area.getBoundingClientRect();return {x:e.clientX-r.left-w/2,y:e.clientY-r.top-h/2}};
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function pair(){
  const [a,b]=points.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(2,dist(a,b))}
 }
 area.addEventListener('wheel',e=>{
  if(!box)return;
  e.preventDefault();const pt=position(e);
  focus(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),180)*.0027),pt.x,pt.y)
 },{passive:false});
 area.addEventListener('pointerdown',e=>{
  if(!box||e.button!==0||points.size>=2)return;
  area.setPointerCapture(e.pointerId);
  const pt=position(e);points.set(e.pointerId,pt);
  if(points.size===2){gesture={pair:pair(),multitouch:true};tap=null}
  else gesture={start:pt,last:pt,time:e.timeStamp,moved:false};
  area.classList.add('av-grabbing')
 });
 area.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId)||!gesture)return;
  const pt=position(e);points.set(e.pointerId,pt);
  if(points.size===2){
   const old=gesture.pair,now=pair();
   focus(zoom*now.d/old.d,old.x,old.y,now.x,now.y);gesture.pair=now
  }else{
   if(dist(pt,gesture.start)>8)gesture.moved=true;
   if(zoom>1){x+=pt.x-gesture.last.x;y+=pt.y-gesture.last.y;paint()}
   gesture.last=pt
  }
 });
 function end(e){
  if(!points.delete(e.pointerId))return;
  const prev=gesture;
  if(points.size){
   const pt=points.values().next().value;
   gesture={start:pt,last:pt,multitouch:true};return
  }
  gesture=null;area.classList.remove('av-grabbing');
  if(!prev||prev.multitouch||e.type!=='pointerup'){tap=null;return}
  const pt=position(e),dx=pt.x-prev.start.x,dy=pt.y-prev.start.y;
  if(zoom===1&&multi&&Math.abs(dx)>Math.max(36,Math.min(w*.14,75))&&Math.abs(dx)>Math.abs(dy)*1.45){
   load(index+(dx<0?1:-1));return
  }
  if(prev.moved||dist(pt,prev.start)>9||e.timeStamp-prev.time>400){tap=null;return}
  if(tap&&e.timeStamp-tap.time<340&&dist(pt,tap)<30){
   focus(zoom>1?1:2.5,pt.x,pt.y);tap=null
  }else tap={...pt,time:e.timeStamp}
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(event,end);
 const resize=()=>{if(area.clientWidth!==w||area.clientHeight!==h)fit()};
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
 panel.addEventListener('close',()=>{
  document.removeEventListener('keydown',keys,true);
  observer?.disconnect();window.removeEventListener('resize',resize);
  points.clear();image=null;panel.remove();
  // Do not update a different profile after Back or a route change.
  if(owner?.isConnected&&modal.open&&cur===id&&viewed!==initial&&artList.length>1){
   swapLook(viewed);window.NaviHistory?.save()
  }
 },{once:true});
 panel.showModal();observer?.observe(area);window.addEventListener('resize',resize);
 load(kind==='sign'?0:lastArt);
 return panel
}
