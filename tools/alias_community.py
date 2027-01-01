"""Compile reviewed community names offline. Only the primary URL is published in the index."""
from datetime import date, datetime, timedelta, timezone
import json
import re
from urllib.parse import unquote, urlsplit


FIELDS = set('key title brand kind alias url other proof checked'.split())
# Use exact hosts, including the author on multi-tenant blog services. An
# official track list can confirm identity without attesting to fan usage.
PRIMARY = set("""
    bangumi.tv bgm.tv llwiki.org moegirl.icu moegirl.uk wiki.biligame.com
    w.atwiki.jp wikiwiki.jp gamerch.com www.bilibili.com www.ptt.cc www.pttweb.cc
    detail.chiebukuro.yahoo.co.jp note.com mirishita.2chblog.jp greemas.doorblog.jp
    gnn.gamer.com.tw www.animatetimes.com stor-age.zhiding.cn imasnews765.com
    hydro-komugiblog.com okazuniikaga.com smallp331.pixnet.net tksc.blog.fc2.com
    katana2015.hatenadiary.org 0x0-y.hatenablog.com brocko.hatenablog.com
    k-iruka417.hatenablog.com production-298.hatenablog.com skypowder.hatenablog.com
    yuzuminato.hatenablog.com
""".split())
SUPPORT = PRIMARY | set("""
    catalog.bandainamcomusiclive.co.jp pylonport.bandainamcomusiclive.co.jp
    idolmaster-official.jp gakuen-label.idolmaster-official.jp shinycolors.lantis.jp
    columbia.jp www.lantis.jp imas-db.jp originalnews.nico prtimes.com www.famitsu.com
    ameblo.jp mixi.jp www.namu.moe zh.wikipedia.org wapa.hatenablog.jp
    medicham-jp.hatenablog.com mkkrpocoapoco.hatenablog.com nezumitori.hatenablog.com
""".split())
# Permit only the article selectors and pagination needed by these sources.
QUERIES = {
    'llwiki.org': r'title=[^&=?#]+&variant=zh-hans',
    'gamerch.com': r'comment_page=\d+',
    'www.famitsu.com': r'page=\d+',
    'imasnews765.com': r'p=\d+',
    'www.animatetimes.com': r'id=\d+&p=\d+',
    'gnn.gamer.com.tw': r'sn=\d+',
    'mirishita.2chblog.jp': r'id=\d+',
    'mixi.jp': r'id=\d+&view_mode=main',
}


def unique(pairs):
    row = dict(pairs)
    if len(row) != len(pairs):
        raise ValueError('community.json 字段重复')
    return row


def source(url, hosts, tag):
    error = tag + ' 需要可复核的 HTTPS 文章链接'
    if not url.isascii() or re.search(r'[\s<>"\\]|%(?![0-9a-fA-F]{2})', url):
        raise ValueError(error)
    parts = urlsplit(url)
    host = parts.netloc
    path = unquote(parts.path, errors='strict')
    decoded = unquote(url, errors='strict')
    if (parts.scheme != 'https' or host not in hosts or not decoded.isprintable()
            or re.search(r'[<>"\\%]|/search(?:[/?#]|$)|(?:/|=)(?:special|特殊|特別):', decoded, re.I)
            or any(s in ('.', '..') for s in path.split('/')) or '//' in path
            or not (path.strip('/ ') or (host == 'imasnews765.com' and parts.query))
            or (parts.query and not re.fullmatch(QUERIES.get(host, ''), parts.query))
            or (host == 'www.bilibili.com' and not re.fullmatch(r'/(video/BV[A-Za-z0-9]{10}|opus/\d+)/?', path))):
        raise ValueError(error)
    # Fragments, host aliases and mirrors of the same article are not
    # independent evidence. Keep the original address in the emitted row.
    canonical = {'bangumi.tv': 'bgm.tv', 'moegirl.uk': 'moegirl.icu'}.get(host, host)
    return canonical, path.rstrip('/'), unquote(parts.query)


def collect(path, by_key, seen, identity):
    entries = json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=unique)
    if not isinstance(entries, list) or not entries:
        raise ValueError(f'{path.name} 须为非空数组')
    today = datetime.now(timezone(timedelta(hours=8))).date()
    rows = []
    for n, item in enumerate(entries, 1):
        tag = f'{path.name} 第 {n} 条'
        if not isinstance(item, dict) or item.keys() != FIELDS:
            raise ValueError(tag + ' 字段缺失或多余')
        for field, value in item.items():
            if (not isinstance(value, str) or (not value and field != 'other')
                    or value != value.strip() or not value.isprintable() or re.search(r'[<>]', value)):
                raise ValueError(f'{tag} {field} 为空或含非法内容')
        key, kind, alias = item['key'], item['kind'], item['alias']
        song = by_key.get(key)
        if not song or (song['name'], song['brand']) != (item['title'], item['brand']):
            raise ValueError(tag + ' 复核歌曲键、原题和企划')
        if kind not in ('zhAlt', 'fan') or (kind == 'zhAlt' and not re.search(r'[\u3400-\u9fff]', alias)):
            raise ValueError(tag + ' 社区译名或通称类型不符')
        if (len(alias) > 256 or '  ' in alias or not any(c.isalnum() for c in alias)
                or re.search(r'//|(?:javascript|data):', alias, re.I)):
            raise ValueError(tag + ' 别名不合法')
        pair = key, identity(alias)
        if pair in seen or pair[1] == identity(song['name']):
            raise ValueError(tag + ' 同曲别名或原题重复')
        proof = item['proof']
        if len(proof) < 8 or proof in (alias, song['name']) or '://' in proof:
            raise ValueError(tag + ' 须说明出处与本曲的对应关系')
        try:
            checked = date.fromisoformat(item['checked'])
        except ValueError as exc:
            raise ValueError(tag + ' 核查日无效') from exc
        if checked.isoformat() != item['checked'] or checked > today:
            raise ValueError(tag + ' 核查日须为不晚于今天的 YYYY-MM-DD')
        primary = source(item['url'], PRIMARY, tag + ' url')
        if item['other'] and source(item['other'], SUPPORT, tag + ' other') == primary:
            raise ValueError(tag + ' 佐证与来源重复')
        seen.add(pair)
        rows.append([song['i'], kind, alias, item['url']])
    return rows
