"""Check embedded font files, weights and exact coverage without network access."""
import base64
import io
import re
from pathlib import Path

from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
css = (root / 'css/fonts.css').read_text()
latin = {chr(x) for x in range(32, 127)} | {'·'}
expected = {
    ('Poppins','400','normal'): latin,
    ('Poppins','700','normal'): latin,
    ('Poppins','700','italic'): latin | set('iM@S Atlas'),
    ('Montserrat','700','normal'): latin,
    ('Caveat','700','normal'): set('Hello, Producer! Our History'),
}
for face in re.findall(r'@font-face\s*\{([^}]+)\}', css):
    def prop(key):
        return re.search(key + r':\s*([^;}]+)', face)[1].strip()
    key = (prop('font-family'), prop('font-weight'), prop('font-style'))
    data = base64.b64decode(re.search(r'base64,([\w+/=]+)', face)[1], validate=True)
    with TTFont(io.BytesIO(data)) as font:
        cmap = font.getBestCmap()
        family = font['name'].getDebugName(1)
        wrong = {ch for ch in expected.pop(key) if not cmap.get(ord(ch)) or cmap[ord(ch)] == '.notdef'}
        if wrong or family is None or key[0] not in family or key[1] != str(font['OS/2'].usWeightClass) or (
                bool(font['post'].italicAngle) != (key[2] == 'italic')):
            raise ValueError(f'字体或字形异常 {key} {family} {wrong}')
        print(*key, len(cmap))
if expected:
    raise ValueError(f'缺少字体 {expected.keys()}')
