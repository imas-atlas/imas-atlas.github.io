#!/usr/bin/env python3
"""Build searchable readings without networking or modifying any song identities.

Run with a JSON catalog [{i,key,name}, ...] and an output path. TSV files use
stable catalog keys, never row numbers. See readings/README.md for review rules.
"""
from pathlib import Path
import argparse
import collections
import json
import re
import unicodedata

TABLES = Path(__file__).with_name('readings')
BASE = {
    **dict(zip('あいうえおかきくけこがぎぐげごさしすせそざじずぜぞ',
               'a i u e o ka ki ku ke ko ga gi gu ge go sa shi su se so za ji zu ze zo'.split(), strict=True)),
    **dict(zip('たちつてとだぢづでどなにぬねのはひふへほばびぶべぼぱぴぷぺぽ',
               'ta chi tsu te to da ji zu de do na ni nu ne no ha hi fu he ho ba bi bu be bo pa pi pu pe po'.split(), strict=True)),
    **dict(zip('まみむめもやゆよらりるれろわゐゑをんゔぁぃぅぇぉゃゅょゎ',
               'ma mi mu me mo ya yu yo ra ri ru re ro wa wi we wo n vu a i u e o ya yu yo wa'.split(), strict=True)),
}
PAIRS = {
    f'{first}{second}': stem + ending
    for first, stem in zip('きぎしじちぢにひびぴみり', 'ky gy sh j ch j ny hy by py my ry'.split(), strict=True)
    for second, ending in zip('ゃゅょ', 'auo', strict=True)
}
PAIRS.update({
    'いぇ':'ye', 'うぃ':'wi', 'うぇ':'we', 'うぉ':'wo',
    'ゔぁ':'va', 'ゔぃ':'vi', 'ゔぇ':'ve', 'ゔぉ':'vo', 'ゔゅ':'vyu',
    'ふぁ':'fa', 'ふぃ':'fi', 'ふぇ':'fe', 'ふぉ':'fo', 'ふゅ':'fyu',
    'しぇ':'she', 'ちぇ':'che', 'じぇ':'je', 'つぁ':'tsa', 'つぃ':'tsi',
    'つぇ':'tse', 'つぉ':'tso', 'てぃ':'ti', 'てゅ':'tyu', 'でぃ':'di',
    'でゅ':'dyu', 'とぅ':'tu', 'どぅ':'du', 'すぃ':'si', 'ずぃ':'zi',
    'くぁ':'kwa', 'くゎ':'kwa', 'くぃ':'kwi', 'くぇ':'kwe', 'くぉ':'kwo',
    'ぐぁ':'gwa', 'ぐゎ':'gwa', 'きぇ':'kye', 'にぇ':'nye',
})
KANA = re.compile('[ぁ-ゖー]+')
JP = re.compile('[ぁ-ゖァ-ヶ一-鿿々]')
READING = '校读:按题名及原曲读音核对的检索写法'
LOAN = '校读:外来语题名的日语检索音'
ORIGINAL = '校读:题名外来语与原词对应'
MIXED = '校读:保留外来词拼写、数字或日文混合转写'
SOURCES = {'read': READING, 'loan': LOAN}


def identity(value):
    return unicodedata.normalize('NFC', value)


def roman(kana, flags=(), *, long=True, phonetic=False, particle_o=False):
    """Search forms. Distinguish particles from ordinary は and へ by review."""
    if phonetic:
        if 'e' in flags:
            kana = kana.replace('へ', 'え', 1)
        idx = 0
        for position, c in enumerate(kana):
            if c == 'は':
                idx += 1
                if (idx == 1 and 'wa' in flags) or (idx == 2 and 'wa2' in flags) or (
                        idx in (1, 3) and 'wa3' in flags):
                    kana = kana[:position] + 'わ' + kana[position + 1:]
    if particle_o:
        kana = kana.replace('を', 'お')
    syllables = []
    geminate = False
    i = 0
    while i < len(kana):
        ch = kana[i]
        pair = kana[i:i + 2]
        i += 1
        if ch == 'っ':
            geminate = True
            continue
        if ch == 'ー':
            if long and syllables and syllables[-1][-1] in 'aiueo':
                syllables.append(syllables[-1][-1])
            continue
        if pair in PAIRS:
            syllable = PAIRS[pair]
            i += 1
        else:
            syllable = BASE[ch]
        if geminate and syllable[0] in 'kgscjztpdbf':
            syllables.append('t' if syllable.startswith('ch') else syllable[0])
        geminate = False
        syllables.append(syllable)
    return ''.join(syllables)


def source(ref):
    if ref in SOURCES:
        return SOURCES[ref]
    if re.fullmatch(r'db/[1-9][0-9]*', ref):
        return 'https://imas-db.jp/song/detail/' + ref[3:] + '.html'
    if ref == '876/reloading' or re.fullmatch(r'(?:as|cg|ml|sidem|sc|gakuen|876|joint|cover|remix)/[1-9][0-9]*', ref):
        return 'https://fujiwarahaji.me/music/' + ref
    if re.fullmatch(r'https://[a-zA-Z0-9.-]+/[^\s<>]+', ref):
        return ref
    raise ValueError('Unrecognized reading source ' + ref)


def build(catalog):
    db = {identity(d['key']): d for d in catalog}
    if len(db) != len(catalog) or len({d['i'] for d in catalog}) != len(db):
        raise ValueError('Duplicate song ID or key')
    rows = []
    used = set()
    unresolved = []
    for file in sorted(TABLES.glob('*.tsv')):
        for number, line in enumerate(file.read_text(encoding='utf8').splitlines(), 1):
            label = f'{file.name}:{number}'
            if not line or line.startswith('# '):
                continue
            fields = line.split('\t')
            if not 2 <= len(fields) <= 7:
                raise ValueError(f'{label} invalid column count')
            key, name, kana, ref, loans, codes, extra = fields + [''] * (7-len(fields))
            key = identity(key)
            if (key not in db or db[key]['name'] != name or key in used or
                    db[key].get('brand', file.stem) != file.stem):
                raise ValueError(f'{label} recheck duplicate, retired or renamed song {name}')
            used.add(key)
            d = db[key]
            seen = set()

            def add(kind, value, evidence):
                if not value or value.strip() != value or re.search(r'[<>\x00-\x1f]', value):
                    raise ValueError(f'{label} invalid {kind} for {name}')
                if (kind, value) not in seen:
                    rows.append([d['i'], kind, value, evidence])
                    seen.add((kind, value))

            flags = codes.split(',') if codes else []
            if set(flags) - {'wa', 'wa2', 'wa3', 'e'}:
                raise ValueError(f'{label} unknown particle flag')
            if not kana and (ref or loans or codes or extra):
                raise ValueError(f'{label} missing kana')
            if kana:
                readings = [(kana, ref)]
                if extra:
                    readings.extend(pair.split(':', 1) for pair in extra.split('|'))
                for yomi, citation in readings:
                    if not KANA.fullmatch(yomi) or any(c not in BASE and c not in 'ーっ' for c in yomi):
                        raise ValueError(f'{label} invalid kana {yomi}')
                    proof = source(citation)
                    add('kana', yomi, proof)
                    if not JP.search(name) and name != '1/3':
                        # Don't re-romanize English titles via katakana.
                        continue
                    for phonetic in (False, True) if flags else (False,):
                        for particle_o in (False, True) if 'を' in yomi else (False,):
                            for long in (True, False) if 'ー' in yomi else (True,):
                                spelling = roman(yomi, flags, long=long, phonetic=phonetic,
                                                 particle_o=particle_o)
                                if len(spelling) >= 3:
                                    add('romaji', spelling, proof)
            else:
                unresolved.append(name)
            if loans:
                mixed = loans.startswith('~')
                for text in loans.removeprefix('~').split('|'):
                    if not re.search('[A-Za-z]', text):
                        raise ValueError(f'{label} no Latin letters')
                    if mixed:
                        add('romaji', text, MIXED)
                    else:
                        add('loan', text, ORIGINAL)
    missing = set(db) - used
    if missing:
        raise ValueError('New titles need review: ' + ', '.join(db[k]['name'] for k in sorted(missing)))
    stats = collections.Counter(r[1] for r in rows)
    print(len(db), 'songs;', dict(stats), 'awaiting reading review:', len(unresolved))
    return sorted(rows, key=lambda r:r[0])


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('catalog', type=Path)
    p.add_argument('output', type=Path)
    args = p.parse_args()
    rows = build(json.loads(args.catalog.read_text(encoding='utf8')))
    args.output.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf8')


if __name__ == '__main__':
    main()
