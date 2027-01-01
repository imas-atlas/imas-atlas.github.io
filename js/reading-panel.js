'use strict';
// The review ledger is deliberately not shipped to the browser.
function readingPanel(id){
 const links=window.ATLAS_READING?.entries[id];
 if(!links)return '';
 const sections=[
  ['官方资料',['official','valiv','gakumas','special','roster','crew','story','letter','talk']],
  ['民间百科',['moegirl','nico','pixiv','project-imas','jawiki','kin']],
  ['人物专题',['profile','interview','report','credits']]
 ];
 const body=sections.map(([title,keys],i)=>{
  const rows=keys.filter(key=>links[key]).map(key=>{
   const [label,lang]=ATLAS_READING.sites[key];
   const detail=links[key].includes('#')?({'jawiki':' · 人物段落',nico:' · 相关段落',moegirl:' · 人物段落','project-imas':' · 人物段落'}[key]||''):'';
   return `<a data-reading="${key}" href="${safe(links[key])}" target="_blank" rel="noopener noreferrer" hreflang="${lang}"><span>${safe(label+detail)}</span><small>${{zh:'中文',ja:'日文',en:'英文'}[lang]}</small>${icon('out',14)}</a>`;
  }).join('');
  return rows?`<div class="read-group${i===0?' read-official':''}"><strong>${title}</strong><div>${rows}</div></div>`:'';
 }).join('');
 return `<section class="atlas-reading" aria-label="延伸阅读"><h3>${Sky.ic('book',20)}延伸阅读</h3>${body}<div class="read-note">${window.EMBED?'站外链接需要联网，':''}链接在新标签页打开。</div></section>`;
}
