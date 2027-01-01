'use strict';
// Local preflight for repository Markdown. GitHub's own renderer may differ.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {marked} = require('marked');
const {chromium} = require('playwright');
const root = fs.realpathSync(path.resolve(__dirname, '..'));
async function main() {
  assert(process.argv[2], '需要指定仓库外输出目录');
  const dir = path.resolve(process.argv[2]);
  assert(!dir.startsWith(root + path.sep) && dir !== root);
  fs.mkdirSync(dir,{recursive:true});
  const out = fs.realpathSync(dir);
  assert(!out.startsWith(root + path.sep) && out !== root);
  const content = marked.parse(fs.readFileSync(path.join(root,'README.md'),'utf8'));
  const doc = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="'+pathToFileURL(root+'/').href+'"><style>'+
    '*{box-sizing:border-box}body{margin:auto;max-width:900px;padding:clamp(16px,3vw,32px);font:16px/1.6 system-ui,sans-serif;color:#1f2328;overflow-wrap:break-word}img{max-width:100%;vertical-align:middle}a{color:#0969da;text-decoration:none}h1,h2{line-height:1.25;padding-bottom:.3em;border-bottom:1px solid #d1d9e0}h1{font-size:2em}h2{font-size:1.5em}li{margin-bottom:6px}ul{padding-left:1.7em}code{font-size:.86em;background:#eff2f5;padding:.2em .35em;border-radius:5px}summary{cursor:pointer}</style><body>'+content+'</body></html>';
  const file = path.join(out,'preview.html');
  fs.writeFileSync(file,doc);
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  try {
    for (const [width,height] of [[1440,900],[768,1024],[390,844],[320,720]]) {
      const page = await browser.newPage({viewport:{width,height}, isMobile:width<600,hasTouch:width<600});
      await page.route(/^https?:/,route=>route.abort());
      await page.goto(pathToFileURL(file).href);
      assert.equal(await page.locator('h1').count(),1);
      for (const state of ['closed','open']) {
        if(state==='open') await page.locator('summary').click();
        const report = await page.evaluate(async()=>{
          await document.fonts.ready;
          await Promise.all(Array.from(document.images,i=>i.decode()));
          return {w:document.documentElement.scrollWidth,images:document.images.length,
            open:document.querySelector('details').open,links:document.links.length,
            broken:[...document.images].filter(i=>!i.alt&&!i.closest('h1')||!i.naturalWidth).map(i=>i.src)};
        });
        assert(report.w<=width && report.images>=10 && !report.broken.length && report.links>=20 && report.open===(state==='open'),JSON.stringify(report));
        await page.screenshot({path:path.join(out,width+'-'+state+'.png'),fullPage:true});
        console.log('README',width,state,report.links,'links',report.images,'images');
      }
      await page.close();
    }
  } finally {await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1});
