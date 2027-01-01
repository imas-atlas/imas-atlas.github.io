"""Validate and compile reviewed Chinese community title metadata, offline.

Use the song keys in a fresh tools/song_catalog.cjs export. Do not rely on
row positions, choose the first duplicate or apply a translation dictionary.
See zh_titles/README.md for editorial rules and source dates.
"""
import argparse
import json
import re
import unicodedata
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent / 'zh_titles'
HEADER = 'key title brand kind alias source_id source_text reference'.split()
TYPES = {'zh', 'loan', 'en', 'fan'}


def verify(test, error):
    if not test:
        raise ValueError(error)


def identity(value):
    return ' '.join(unicodedata.normalize('NFKC', value).casefold().split())


def collect(catalog):
    if __package__:
        from . import alias_community
    else:
        import alias_community

    table = json.loads((ROOT / 'sources.json').read_text(encoding='utf-8'))
    by_key = {row['key']: row for row in catalog}
    verify(len(by_key) == len(catalog), '曲库键不唯一，需重新核对')
    rows = []
    seen = set()
    for file in sorted(ROOT.glob('*.tsv')):
        lines = file.read_text(encoding='utf-8').splitlines()
        verify(lines and lines[0].split('\t') == HEADER, f'{file.name} 表头不匹配')
        for num, line in enumerate(lines[1:], 2):
            tag = f'{file.name} 第 {num} 行'
            cols = line.split('\t')
            verify(len(cols) == len(HEADER) and all(x.strip() for x in cols), tag + ' 缺字段')
            key, title, brand, kind, alias, src, printed, ref = cols
            d = by_key.get(key)
            verify(d and d['name'] == title and d['brand'] == brand, tag + ' 歌曲已变更，复核原曲与企划')
            verify(kind in TYPES, tag + ' 未知类型')
            verify(not re.search(r'[\x00-\x1f<>]', alias), tag + ' 含非法字符')
            verify(identity(alias) != identity(title), tag + ' 与原曲重复')
            pair = (key, identity(alias))
            verify(pair not in seen, tag + ' 此曲已录入该别名')
            seen.add(pair)
            if src.startswith('@'):
                # MediaWiki page IDs stay valid after an article is renamed.
                verify(re.fullmatch(r'@[1-9][0-9]*', src), tag + ' 缺少条目编号')
                url = 'https://zh.moegirl.org.cn/index.php?curid=' + src[1:]
            else:
                meta = table.get(src)
                verify(meta and meta['oldid'] > 0, tag + ' 缺少导航版本号')
                verify(alias == ref or ref.startswith(alias + '('), tag + ' 未对应曲名目标')
                url = meta['url']
            parts = urlsplit(url)
            verify(parts.scheme == 'https' and parts.hostname == 'zh.moegirl.org.cn', tag + ' 未知来源')
            rows.append([d['i'], kind, alias, url])
    verify(rows, '未读到中文曲目对照表')
    rows.extend(alias_community.collect(ROOT / 'community.json', by_key, seen, identity))
    return sorted(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--catalog', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    opts = parser.parse_args()
    data = json.loads(opts.catalog.read_text(encoding='utf-8'))
    rows = collect(data)
    opts.out.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf-8')
    print(f'{len({r[0] for r in rows})} 首歌，{len(rows)} 条中文社区索引')
    for kind, n in sorted(Counter(r[1] for r in rows).items()):
        print(kind, n)


if __name__ == '__main__':
    main()
