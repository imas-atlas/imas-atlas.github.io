"""校验图鉴数据并打包单文件网页。只需要 Python 3.9 以上的标准库。"""
import base64
import json
from pathlib import Path
import re
import sys
from datetime import date
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]

def read(name):
    return (ROOT / name).read_text(encoding="utf8")

def check(value, message):
    if not value:
        raise ValueError(message)

def online_directory_links(source):
    # The directory is a separate website page, absent from the single-file copy.
    # Handle both anchor markup and location.href, preserving dynamic query strings.
    source=source.replace("location.protocol==='file:'?'links/index.html':'links/'","'links/'")
    return re.sub(r"""(\bhref\s*=\s*['"])links/""", r'\1https://imas-atlas.github.io/links/', source)

def inline_art(images):
    """Keep the original WebP bytes, freeing encoded chunks as the parser advances."""
    # A single ~230 MiB JS literal survives in V8's script source and in the DOM.
    # Embedding data URLs in rendered cards also duplicates them on every rerender.
    init = """<script>
window.EMBED = Object.create(null);
function atlasOfflineImages(){
 const script=document.currentScript;
 const source=script.previousElementSibling;
 const entries=JSON.parse(source.textContent);
 source.remove();
 for(const [key,url] of entries){
  const base64=url.slice(url.indexOf(',')+1);
  const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(base64)
    : Uint8Array.from(atob(base64), c=>c.charCodeAt(0));
  window.EMBED[key]=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
 }
 script.remove();
}
</script>"""
    def block(rows):
        data = json.dumps(rows, separators=(',', ':')).replace('<', r'\u003c')
        return '<script type="application/json">' + data + '</script><script>atlasOfflineImages()</script>'
    fragments = [init]
    group, size = [], 0
    for key, value in images.items():
        if group and size + len(value) > 2 * 1024 * 1024:
            fragments.append(block(group))
            group, size = [], 0
        group.append((key, value))
        size += len(value)
    if group:
        fragments.append(block(group))
    return '\n'.join(fragments)


def build(output):
    sys.dont_write_bytecode = True
    from maintain import release
    from audit_versions import check_contexts
    release()
    data = read("data/catalog.js")
    check(data.startswith("window.IMAS="), "data/catalog.js 缺少 window.IMAS=")
    db = json.loads(data[len("window.IMAS="):].strip().rstrip(";"))
    people = db["idols"]
    ids = {p["i"] for p in people}
    check(len(ids) == len(people), "有重复人物编号")
    refs = json.loads(read("data/art-sources.json"))
    for p in people:
        check(p["art"] in refs and p["cn"] and p["bio"], f'缺少图像出处、名字或简介 {p["i"]}')
    for g in db["groups"]:
        members = set(g["members"])
        check(members and members <= ids and len(members)==len(g["members"]), f'成员重复或缺失 {g["name"]}')
        check(g["url"].startswith("https://"), "缺少组合来源")
    for p in people:
        check(p.get("roman") and p.get("notes"), f'缺少罗马字或人物印象 {p["i"]}')
        check(all(len(n) == 4 and all(n[:3]) for n in p["notes"]), f'人物印象格式异常 {p["i"]}')
    for title, label, singers, ref, *guests in db["tracks"]:
        check(title and label and singers and set(singers) <= ids and len(set(singers)) == len(singers), f"合唱信息异常 {title}")
    images = {}
    dimensions = {}
    for k, url in refs.items():
        check(Path(k).name == k and url.startswith("https://"), "请检查来源表")
        raw = (ROOT / "assets" / "art" / (k + ".webp")).read_bytes()
        check(raw[:4] == b"RIFF" and raw[8:12] == b"WEBP", "图片格式异常 " + k)
        if raw[12:16] == b"VP8X":
            dimensions[k] = [int.from_bytes(raw[j:j+3], "little")+1 for j in (24, 27)]
        images[k] = "data:image/webp;base64," + base64.b64encode(raw).decode("ascii")
    gallery = json.loads(read("data/gallery-data.js").strip().split("=", 1)[1].rstrip(";"))
    check(set(map(int, gallery)) == ids, "大图索引与人物清单不一致")
    seen_images = set()
    for owner, versions in gallery.items():
        check(versions, "没有可用的立绘 " + owner)
        for art in versions:
            key = art["key"]
            check(key in refs and refs[key] == art["url"], "立绘来源不匹配 " + key)
            check(not key.startswith("hd-") or key[3:].split("-")[0].split("_")[0] == owner, "立绘编号不匹配 " + key)
            check(key not in seen_images and art["label"].strip(), "立绘重复或无标题 " + key)
            seen_images.add(key)
            x, y, w, h = art["box"]
            iw, ih = art["size"]
            check(key not in dimensions or dimensions[key] == [iw, ih], "立绘的原始尺寸已变化 " + key)
            check(0 <= x < x+w <= iw and 0 <= y < y+h <= ih, "人物可视范围异常 " + key)
    check(all(k in seen_images for k in refs if k.startswith("hd-")), "存在未使用的高清立绘")
    print(f"已校验 {len(gallery)} 位偶像的 {len(seen_images)} 条画面记录（含预览）。")
    shows = read("data/archive.js")
    live = json.loads(shows.split("=", 1)[1].strip().rstrip(";"))
    ids_live = ids | set(map(int,live["guests"]))
    check(len(set(g["id"] for g in live["shows"])) == len(live["shows"]), "公演编号重复")
    def is_url(link):
        u = urlparse(link)
        return u.scheme in ('https', 'http') and bool(u.netloc)
    guide_src = read("data/guide-data.js").strip()
    check(guide_src.startswith("window.NAVI="), "导航数据格式错误")
    guide = json.loads(guide_src.split("=", 1)[1].rstrip(";"))
    nodes, events, terms = (guide[k] for k in ('nodes', 'events', 'terms'))
    guide_urls = set()
    def check_ref(title, url):
        check(title.strip() and is_url(url) and not any(c.isspace() for c in url), f"导航来源错误 {title}")
        guide_urls.add(url)
    known = {n['id']: n for n in nodes}
    needed = {'main','as','cg','ml','sm','sc','gk','ds','va','765','876','961','346','315','283','100','school','stella','moiw','pj7','voy'}
    check(len(known) == len(nodes) and needed <= known.keys(), "地图节点有重复或遗漏")
    for n in nodes:
        check(all(n[k] for k in ('name','jp','kind','lead','body','q','a','refs','links')), n['id'])
        check(set(n['links']) <= known.keys() and n['id'] not in n['links'], n['id'])
        for pair in n['refs']:
            check_ref(*pair)
    reached = set()
    todo = ['main']
    while todo:
        item = todo.pop()
        if item not in reached:
            reached.add(item)
            todo.extend(known[item]['links'])
    check(reached == known.keys(), "地图存在不可到达的节点")
    check(len({t['term'] for t in terms}) == len(terms), "有重复词条")
    for t in terms:
        check(t['type'] in ('官方术语','日本社区','中文社区','网络梗') and t['body'] and t['term'] and isinstance(t['aliases'], list), t['term'])
        check_ref(t['source'], t['url'])
    shows_by_id = {s['id']:s for s in live['shows']}
    event_dates = [date.fromisoformat(e['date']) for e in events]
    check(sorted(event_dates) == event_dates and set(range(2005, 2027)) <= {d.year for d in event_dates}, "请检查时间线顺序与年份")
    check(len({(e['date'],e['title']) for e in events}) == len(events), '时间线存在重复事件')
    for e in events:
        check(e['type'] in ('企划','动画','音乐','Live','游戏','合作','周年','人物','幕后') and e['title'] and e['body'], e['title'])
        check(e['brands'] and set(e['brands']) <= {'all','as','cg','ml','sm','sc','gk','va','ds','rival','st'}, e['title'])
        if 'show' in e:
            check(shows_by_id.get(e['show'], {}).get('d') == e['date'], '公演与时间线不符 ' + e['title'])
        check_ref(e['source'], e['url'])
    print(f"地图 {len(nodes)} 节点，时间线 {len(events)} 条，辞典 {len(terms)} 条，共 {len(guide_urls)} 个引用网址。")
    raw_stories = read("data/stories.js").strip()
    check(raw_stories.startswith("window.REL_STORIES="), "手记数据前缀有误")
    stories = json.loads(raw_stories.split("=", 1)[1].rstrip(";"))
    covered, seen_cards, urls = set(), set(), set()
    for item in stories:
        names = item["ids"]
        check(2 <= len(names) <= 6 and len(set(names)) == len(names) and set(names) <= ids, f"关系人物异常 {names}")
        check(item["kind"] in ("official", "story", "fan", "cv"), "关系类型未知")
        check(all(isinstance(item.get(k), str) and item[k].strip() for k in ("title", "body", "source")), "手记内容缺失")
        check(isinstance(item.get("spoiler", False), bool), "剧透标记异常")
        for label, url in [(item["source"],item["url"]), *item.get("extra", [])]:
            check(label and is_url(url) and not any(c.isspace() for c in url), f"关系来源异常 {url}")
            urls.add(url)
        key = (tuple(sorted(names)), item["title"])
        check(key not in seen_cards, f"重复手记 {key}")
        covered.update(names)
        seen_cards.add(key)
    check(covered == ids, f"缺少人物手记 {ids - covered}")
    print(f"已检查 {len(stories)} 条手记，覆盖 {len(covered)} 人，引用 {len(urls)} 个不同网址。")
    for e in live["shows"]:
        date.fromisoformat(e["d"])
        check(all(e.get(k) for k in ["id","n","b","g","v","day"]), e["id"])
        check(e.get("f","").endswith(".html") or is_url(e.get("source","")), "缺少歌单来源 "+e["id"])
        check(all(is_url(a[0]) for a in e.get("proof",[])), "对照来源 "+e["id"])
        check(not e.get("art") or e["art"] in live["art"], e["id"])
        check(len(e["cast"])==len(set(e["cast"])), "场次重复署名 "+e["id"])
        check(set(e['cast']) <= ids_live and e["tracks"], e["id"])
        for i, number in e.get('visual',{}).items():
            check(int(i) in ids_live and int(i) not in e["cast"] and any(r[0]==number and len(r)>4 for r in e["tracks"]), "特别影像记录 "+e["id"])
        for row in e['tracks']:
            check(3<=len(row)<=6 and row[0] and (row[2] or (len(row)>3 and row[3])), "请核对曲序与署名 "+e['id'])
            check(row[1] and set(row[2]) <= set(e["cast"]) and len(set(row[2]))==len(row[2]), str(row[:2]))
    files = sorted(ROOT.glob("data/discs*.js"))
    check(files, "找不到歌曲图鉴")
    tracks = []
    albums = []
    for j, file in enumerate(files, 1):
        check(file.name == f"discs{j}.js", "数据文件编号不连续")
        text = read(file)
        if j == 1:
            prefix = "window.DISCS={albums:"
            check(text.startswith(prefix), "未找到唱片来源表")
            raw, text = text[len(prefix):].split(",tracks:[]};\n", 1)
            albums = json.loads(raw)
        prefix = "window.DISCS.tracks.push(...[\n"
        check(text.startswith(prefix) and text.endswith("]);\n"), "歌曲数据格式异常")
        for line in text[len(prefix):-4].splitlines():
            tracks.append(json.loads(line.rstrip(",")))
    for title, issued, serial, source, *more in albums:
        check(title and is_url(source) and all(is_url(u) for u in more), f"发行来源缺失 {title}")
        if issued:
            date.fromisoformat(issued)
    used, seen = set(), set()
    records = games = 0
    for song, variant, album, number, brand, kind, lineup, extra, artist, *flags in tracks:
        check(song and artist and 0 <= album < len(albums), f"发行或署名缺失 {song}")
        check(set(lineup) <= ids_live and len(set(lineup)) == len(lineup), f"歌手编号异常 {song}")
        check(len(set(extra)) == len(extra) and all(extra), f"附加署名异常 {song}")
        check(brand in ("as","ml","sm","sc","cg","gk","mix","ot"), f"企划异常 {song}")
        check(kind in ("cd","solo","cover","arrange","short","digital","game","gamecast"), f"版本异常 {song}")
        used.add(album)
        if kind in ("game","gamecast"):
            games += 1
        else:
            records += 1
            if number and albums[album][2]:
                unique = (albums[album][2], re.sub(r'(^|-)0+(\d)', r'\1\2', number.lstrip('D')))
                check(unique not in seen, f"盘号及曲序重复 {unique} {song}")
                seen.add(unique)
    check(len(used) == len(albums), "存在未引用的唱片")
    check_contexts(live, db, albums, tracks)
    print(f"已校验 {records} 条正式发行、{games} 条游戏资料及 {len(albums)} 组来源。")

    # Source signatures and chosen roles are kept apart. Disputed fields may
    # remain visible in the source list but must not enter the search index.
    authors, signs, sources, stats = json.loads(read("data/creators-data.js").split("=", 1)[1].strip().rstrip(";"))
    credits = json.loads(read("data/credits.js").split("=", 1)[1].strip().rstrip(";"))
    check(all(is_url(x) for x in sources) and len(set(sources)) == len(sources), "创作资料来源重复或缺失")
    for name, aliases, keys, kana, roman, proofs, group in authors:
        check(name and all(is_url(x) for x in proofs) and group in (0, 1), f"创作者资料异常 {name}")
    for raw, members in signs:
        check(raw and members and len(members) == len(set(members)) and
              all(0 <= i < len(authors) for i in members), f"创作署名异常 {raw}")
    role_keys = "lcars"
    works = {role: set() for role in role_keys}
    active_authors, linked_tracks, count = set(), set(), 0
    for key, entries in credits.items():
        check(key and entries and len({e[0] for e in entries}) == len(entries), f"创作版本重复 {key}")
        for title, track_ids, fields, evidence, disputes in entries:
            check(len(fields) == len(role_keys) and evidence, f"创作分工缺失 {key}")
            check(bool(title) == bool(track_ids) and all(0 <= i < len(tracks) for i in track_ids), f"发行版本关联异常 {key}")
            check(not linked_tracks.intersection(track_ids), f"发行版本重复关联 {key}")
            linked_tracks.update(track_ids)
            for source, *raw in evidence:
                check(0 <= source < len(sources) and len(raw) == len(role_keys) and
                      all(-1 <= i < len(signs) for i in raw), f"创作出处缺失 {key}")
            for j, sign in enumerate(fields):
                if sign == -1:
                    continue
                check(j not in disputes and 0 <= sign < len(signs) and any(e[j + 1] == sign for e in evidence),
                      f"创作分工与来源不符 {key} {role_keys[j]}")
                active_authors.update(signs[sign][1])
                works[role_keys[j]].add(key)
            count += 1
    check(all(len(keys) == stats[role] for role, keys in works.items()), "分工统计与版本记录不符")
    check(count == stats["versions"] and len(active_authors) == stats["people"] and len(credits) == stats["mapped"], "创作统计与曲库不符")
    print(f"已核对 {len(active_authors)} 位创作者及团队、{count} 组版本署名和 {len(sources)} 个创作资料链接。")

    # Organizations and supporting profiles can refer back to idols, but must
    # never silently expand their game, concert or disc rosters.
    directory = json.loads(read('data/people-data.js').split('=', 1)[1].strip().rstrip(';'))
    staff, other, real, organizations = [directory[k] for k in ('staff', 'other', 'real', 'org')]
    group_keys = {g['name'] for g in db['groups']}
    profiles = staff + other + real
    extra_ids = {p['id'] for p in profiles}
    org_ids = {p['id'] for p in organizations}
    check(len(profiles) == len(extra_ids) and len(organizations) == len(org_ids)
          and not org_ids & extra_ids, '机构或人物代号重复')
    brands = {'as', 'cg', 'ml', 'sm', 'sc', 'gk', 'ds', 'va', 'rival', 'st'}
    guest_index = {}
    creators = {a[0] for a in authors}
    names = ids | extra_ids
    for p in profiles + people:
        pid = p.get('id',p.get('i'))
        check(p.get('cn') and p['jp'] and p['bio'] and p['b'] in brands, f'姓名、简介或企划异常 {pid}')
        check(all(a and is_url(u) for a,u in p.get('links', [])), f'人物出处不正确 {pid}')
        if pid in extra_ids:
            check(p['job'] and p['work'] and p['links'] and set(p['org']) <= org_ids
                  and set(p['brands']) <= brands, f'人物身份或资料不完整 {pid}')
            check(not p.get('credit') or p['credit'] in creators, f'创作者没有对应署名 {pid}')
            if p['id'] in {v['id'] for v in real}:
                check(not p.get('guests') and not p['org'], '请区分现实人员与作品身份')
            for key in p.get('guests', []):
                check(str(key) in live['guests'] and key not in guest_index, f'特别嘉宾对应不明 {pid}')
                guest_index[key] = pid
        for target, label in p.get('related', []):
            check(target != pid and target in names and label, f'无法解析人物关系 {pid} {target}')
    for o in organizations:
        check(o['node'] in known and set(o['groups']) <= group_keys and set(o['brands']) <= brands, f'机构关联错误 {o["id"]}')
        check(not o['stage'] or o['stage'] in shows_by_id, '公演关联错误')
        for label, members in o['roster']:
            check(label and members and len(members) == len(set(members)) and set(members) <= ids, f'机构阵容错误 {o["id"]}')
    portraits = directory['images']
    check(set(portraits) == {p['id'] for p in profiles if p.get('art')}, '角色大图索引缺失')
    for p in profiles:
        for item in portraits.get(p['id'], []):
            k = item['key']
            check(refs.get(p['art']) == p['artUrl'] and refs.get(k) == item['url'], '角色大图来源异常 '+k)
            x,y,w,h = item['box']
            iw,ih = item['size']
            check(0 <= x < x+w <= iw and 0 <= y < y+h <= ih, '角色大图范围异常 '+k)
            check(k not in dimensions or dimensions[k] == item['size'], '角色大图尺寸变化 '+k)
    print(f'已核对 {len(staff)} 位工作人员、{len(other)} 个相关角色、{len(real)} 位幕后人员、{len(organizations)} 家机构和 {len(guest_index)} 个特别嘉宾署名。')

    posters = {}
    for key in live['art']:
        check(Path(key).name==key and is_url(live["art"][key]), key)
        raw = (ROOT/"assets"/"live"/key).read_bytes()
        check(raw[:4] == b"RIFF" and raw[8:12] == b"WEBP", "公演图片格式异常 "+key)
        posters[key]='data:image/webp;base64,'+base64.b64encode(raw).decode('ascii')
    print(f"""已校验 {len(live["shows"])} 个场次、{sum(len(e["tracks"]) for e in live["shows"])} 条曲目及 {len(posters)} 张公演图片。""")
    page = online_directory_links(read("index.html"))
    # The online edition delays the larger indexes. Embed them in the same
    # order for the fully disconnected copy so it never requests local scripts.
    manifest = re.search(r'<template id="extra-bundles" data-version="[^"]+" data-files="([^"]+)"></template>', page)
    check(manifest, '缺少资料清单')
    deferred = manifest.group(1).split()
    check(deferred == ["data/archive.js", *[f.relative_to(ROOT).as_posix() for f in files], "data/origins.js", "js/live.js", "js/shows.js", "data/creators-data.js", "data/credits.js", "js/creators.js", "data/stories.js", "js/relations.js", *sorted(f.relative_to(ROOT).as_posix() for f in ROOT.glob("data/titles[0-9][0-9].js")), "js/title-search.js", "js/search.js", "data/gallery-data.js", "data/bounds.js", "js/gallery.js", "data/works.js", "js/works-view.js"], "核对延迟加载顺序")
    def inline_script(name):
        body = online_directory_links(read(name))
        check(body.strip(), name + " 不能为空")
        if name == "data/ui-index.js":
            body = read("data/marks.js")+"\n"+"\n".join(read(f) for f in sorted(ROOT.glob("data/signs*.js")))
        prefix = inline_art(images) if name == "data/catalog.js" else ""
        if name == "data/works.js":
            art = {f.stem: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode("ascii")
                   for f in sorted(ROOT.glob("assets/works/*.webp"))}
            body = "window.WORK_ART=" + json.dumps(art, separators=(",", ":")) + ";\n" + body
        if name == "data/archive.js":
            body = "window.POSTERS=" + json.dumps(posters, separators=(",", ":")) + ";\n" + body
        return prefix + '<script>' + body.replace('</script>', '<\\/script>') + '</script>'
    def inline_icon(m):
        blob=(ROOT / m.group(1)).read_bytes()
        check(blob.startswith(b'\x89PNG\r\n\x1a\n'), '图标格式错误')
        return 'href="data:image/png;base64,'+base64.b64encode(blob).decode('ascii')+'"'
    page = re.sub(r'href="(assets/icons/[a-z0-9/-]+\.png)\?v=[^"]+"',inline_icon,page)
    page = page.replace(manifest.group(0), '\n'.join(inline_script(name) for name in deferred))
    page = re.sub(r'<link rel="stylesheet" href="([a-z0-9/-]+\.css)\?v=[^"]+">', lambda m: '<style>'+read(m.group(1))+'</style>', page)
    page = re.sub(r'<script src="([a-z0-9/-]+\.js)\?v=[^"]+"></script>', lambda m: inline_script(m.group(1)), page)
    check('<script src=' not in page and '<link rel="stylesheet"' not in page, "仍有外部脚本或样式")
    for key in ('s-teru', 'ml-mirai', 'ml-haruka', 'mano2', 'cgh-rin', 'gk-saki'):
        check(key in refs and (ROOT/'assets'/'lead'/(key+'.webp')).is_file(), '缺少首页缩略图 '+key)
    output = Path(output).resolve()
    check(output != ROOT/"index.html" and output.suffix == ".html", "输出文件需为独立的 HTML")
    output.write_text(page, encoding="utf8")
    print(f"已检查 {len(ids)} 位人物、{len(db['groups'])} 个分组和 {len(images)} 张图片。已生成 {output.name}。")

if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv)>1 else ROOT.parent / "iMAS-Atlas_偶像图鉴.html")
