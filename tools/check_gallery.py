#!/usr/bin/env python3
"""Validate the original gallery images and their transparent margins (Pillow).

Run after importing illustrations. Only --write changes data/bounds.js. Never writes
image files. One small static lookup also works offline and with file:// URLs.
"""
import argparse
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / 'data/bounds.js'


def load(name):
    body = (ROOT / name).read_text(encoding='utf-8')
    return json.loads(body.split('=', 1)[1].strip().rstrip(';'))


def measure(frame):
    key = frame['key']
    with Image.open(ROOT / 'assets' / 'art' / f'{key}.webp') as image:
        w, h = image.size
        if frame['size'] != [w, h]:
            raise ValueError(f'{key}: official canvas dimensions changed')
        if 'A' not in image.getbands():
            return None
        # Even alpha=1 counts. Never reuse a portrait thumbnail's crop here.
        bounds = image.getchannel('A').getbbox()
    if not bounds:
        raise ValueError(f'{key}: empty image')
    l, t, r, b = bounds
    if (l, t, r, b) == (0, 0, w, h):
        return None
    return [l, t, r - l, b - t]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true', help='regenerate data/bounds.js')
    args = parser.parse_args()
    records = [*load('data/gallery-data.js').values(), *load('data/people-data.js')['images'].values()]
    frames = {}
    count = 0
    for group in records:
        for f in group:
            if f.get('previewOnly'):
                continue
            count += 1
            if frames.setdefault(f['key'], f)['size'] != f['size']:
                raise ValueError(f"conflicting size: {f['key']}")
    result = {}
    for key, f in sorted(frames.items()):
        box = measure(f)
        if box:
            result[key] = box
    content = 'window.NAVI_BOUNDS={\n' + ',\n'.join(
        json.dumps(k) + ':' + json.dumps(v, separators=(',', ':'))
        for k, v in result.items()
    ) + '\n};\n'
    if args.write:
        TARGET.write_text(content, encoding='utf-8')
    elif not TARGET.exists() or TARGET.read_text(encoding='utf-8') != content:
        raise SystemExit('Outdated data/bounds.js. Please run python3 tools/check_gallery.py --write')
    print(f'{count} frames, {len(frames)} unique assets, {len(result)} with transparent margins')


if __name__ == '__main__':
    main()
