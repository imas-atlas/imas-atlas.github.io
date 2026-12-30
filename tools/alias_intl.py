#!/usr/bin/env python3
"""Rebuild verified overseas song title metadata. No external requests."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import quote

TABLE = Path(__file__).with_name('intl_titles')


def norm(s):
    return ''.join(ch for ch in unicodedata.normalize('NFKC', s).casefold() if ch.isalnum())


def bare(s):
    version = r'(?:m@ster version|game version|original (?:mix|version)|game ver\.?|short ver\.?|tv size|game size|tv version|アニメサイズ|m@ster ver\.?|[A-Za-z. ]+ solo (?:mix|ver\.?|version))'
    s = unicodedata.normalize('NFKC', s)
    return re.sub(r' *[\(\[] *' + version + r' *[\)\]] *$', '', s, flags=re.I).strip()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def make(catalog, target):
    data = json.loads(catalog.read_text(encoding='utf-8'))
    lookup = {s['key']: s for s in data}
    require(len(data) == len(lookup), 'Duplicate song keys')
    result, checked, tracks = [], set(), {}
    counts = Counter()
    for table in sorted(TABLE.glob('titles-*.json')):
        for key, title, brand, wiki, apple in json.loads(table.read_text(encoding='utf-8')):
            song = lookup.get(key)
            require(song and (title, brand) == (song['name'], song['brand']),
                    f'Recheck title or artist mapping for {title} ({key})')
            require(key not in checked and (wiki or apple), f'Repeated or empty row {key}')
            checked.add(key)
            def add(kind, value, link):
                require(isinstance(value, str) and value.strip() == value and
                        1 < len(norm(value)) and len(value) <= 160 and
                        not re.search(r'\{\{|\}\}|\[\[|\]\]|<ref|\||https?://|\(wiki\)|\(official\)|[\x00-\x1f]', value, re.I),
                        f'Review {title}: {value}')
                require(norm(value) != norm(title), f'Redundant original title: {title}')
                result.append([song['i'], kind, value, link])
            for region, album, track, localized, japanese, *full in apple:
                # Keep Japanese and overseas printed titles apart. Do not infer a
                # new track, performer or version from the suffix-free alias.
                require(len(full) <= 1 and (not full or bare(full[0]) == localized),
                        f'Unexpected localized version suffix: {title}')
                jp = bare(japanese)
                jp = {'目が逢う瞬間(とき)': '目が逢う瞬間', 'OωOver!!': 'ØωØver!!'}.get(jp, jp)
                require(norm(jp) == norm(title), f'Apple Japanese title mismatch: {title}')
                require(region in ('us', 'jp') and isinstance(album, int) and isinstance(track, int)
                        and min(album, track) > 0, f'Invalid Apple Music identifiers: {title}')
                require(tracks.setdefault(track, key) == key, f'Track {track} mapped to distinct songs')
                link = f'https://music.apple.com/{region}/song/{track}' + ('?l=en-US' if region == 'jp' else '')
                add('intl', localized, link)
            if wiki:
                page, page_title, original, evidence, aliases = wiki
                require(page > 0 and page_title and evidence and aliases, f'Missing evidence: {title}')
                require('checked' in evidence or norm(original) == norm(title), f'Japanese mismatch: {title}')
                require(set(evidence) & (set(song['brands']) | {'cast', 'release', 'checked', 'reference'}),
                        f'Brand mismatch: {title}')
                link = 'https://project-imas.wiki/' + quote(page_title.replace(' ', '_'), safe='-_.!~():,/')
                for kind, name in aliases:
                    require(kind in ('en', 'romaji'), f'Invalid community metadata class: {kind}')
                    add(kind, name, link)
            counts[brand] += 1
    require(result and any(row[2] == 'Step!' and row[3] == 'https://music.apple.com/us/song/1670044136'
                           and data[row[0]]['name'] == 'ステップ!' for row in result), 'Missing Step! mapping')
    result.sort()
    target.write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print('Entries', dict(sorted(counts.items())), 'Songs', len(checked),
          'Aliases', dict(Counter(t for _, t, _, _ in result)))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('catalog', type=Path)
    cli.add_argument('output', type=Path)
    args = cli.parse_args()
    make(args.catalog, args.output)
