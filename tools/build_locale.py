"""Generate the in-browser tables from an unpacked opencc-js 1.4.2 release."""
from pathlib import Path
import json,sys
root=Path(__file__).resolve().parents[1]
dist=Path(sys.argv[1])/'dist/esm-lib/dict'
def table(n):
    return dict(p.split(' ',1) for p in json.loads((dist/(n+'.js')).read_text().removeprefix('export default ').rstrip(';\n')).split('|'))
f=table('STCharacters')
r=table('TSCharacters')
# Keep only contextual phrases actually used by Atlas. Preserve the sources separately.
corpus='\n'.join(p.read_text() for base in (root,root/'links',root/'js',root/'data') for ext in ('*.js','*.html') for p in sorted(base.glob(ext)) if p.relative_to(root).as_posix() not in ('data/variants.js','js/site-pins.js','data/marks.js') and not p.name.startswith('signs'))
def slices(n):
    return {s[i:i+n] for s in (corpus,) for i in range(len(s)-n+1) if '\u3400'<=s[i]<='\u9fff'}
def reduce(n):
    terms=table(n)
    result={}
    for length in sorted(set(map(len,terms))):
        if length>9:continue
        selected={w:v for w,v in terms.items() if len(w)==length}
        found=slices(length)
        result.update((w,v) for w,v in selected.items() if w in found)
    return result
# '里' in Chinese character names needs special handling in the renderer.
data=dict(to=f,back=r,phrases=reduce('STPhrases'),reverse=table('TSPhrases'))
out='// OpenCC data, subset for iM@S Atlas. See tools/OpenCC-LICENSE.md.\nwindow.ATLAS_VARIANTS='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'
(root/'data/variants.js').write_text(out,encoding='utf-8')
print(len(out),len(data['phrases']))
