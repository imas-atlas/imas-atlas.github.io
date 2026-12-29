"""校验图鉴数据并打包单文件网页。只需要 Python 3.9 以上的标准库。"""
import base64
import json
from pathlib import Path
import sys
from datetime import date
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent

def read(name):
    return (ROOT / name).read_text(encoding="utf8")

def check(value, message):
    if not value:
        raise ValueError(message)

def build(output):
    data = read("catalog.js")
    check(data.startswith("window.IMAS="), "catalog.js 缺少 window.IMAS=")
    db = json.loads(data[len("window.IMAS="):].strip().rstrip(";"))
    people = db["idols"]
    ids = {p["i"] for p in people}
    check(len(ids) == len(people), "有重复人物编号")
    refs = json.loads(read("art-sources.json"))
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
    for k, url in refs.items():
        check(Path(k).name == k and url.startswith("https://"), "请检查来源表")
        raw = (ROOT / "assets" / "art" / (k + ".webp")).read_bytes()
        check(raw[:4] == b"RIFF" and raw[8:12] == b"WEBP", "图片格式异常 " + k)
        images[k] = "data:image/webp;base64," + base64.b64encode(raw).decode("ascii")
    shows = read("archive.js")
    live = json.loads(shows.split("=", 1)[1].strip().rstrip(";"))
    ids_live = ids | set(map(int,live["guests"]))
    check(len(set(g["id"] for g in live["shows"])) == len(live["shows"]), "公演编号重复")
    def is_url(link):
        u = urlparse(link)
        return u.scheme in ('https', 'http') and bool(u.netloc)
    for e in live['shows']:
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
    for title, credit in live.get('recordings',{}).items():
        check(any(title == t[0] for t in db['tracks']) and is_url(credit['url']), "录音来源 "+title)
        check(any(e["id"]==credit["show"] and any(r[1]==title for r in e["tracks"]) for e in live["shows"]), "演出对照 "+title)
    posters = {}
    for key in live['art']:
        check(Path(key).name==key and is_url(live["art"][key]), key)
        raw = (ROOT/"assets"/"live"/key).read_bytes()
        check(raw[:4] == b"RIFF" and raw[8:12] == b"WEBP", "公演图片格式异常 "+key)
        posters[key]='data:image/webp;base64,'+base64.b64encode(raw).decode('ascii')
    print(f"""已校验 {len(live["shows"])} 个场次、{sum(len(e["tracks"]) for e in live["shows"])} 条曲目及 {len(posters)} 张公演图片。""")
    page = read("index.html")
    for placeholder, replacement in [
        ('<link rel="stylesheet" href="style.css?v=1.4.1">', '<style>' + read("style.css") + '</style>'),
        ('<script src="catalog.js?v=1.4.1"></script>', '<script>window.EMBED=' + json.dumps(images, separators=(",", ":")) + ';\n' + data.replace('</script>', '<\\/script>') + '</script>'),
        ('<script src="archive.js?v=1.4.1"></script>', '<script>window.POSTERS=' + json.dumps(posters,separators=(",", ":")) + ';'+shows.replace('</script>', '<\\/script>')+'</script>'),
        ('<script src="live.js?v=1.4.1"></script>', '<script>'+read('live.js').replace('</script>', '<\\/script>')+'</script>'),
        ('<script src="app.js?v=1.4.1"></script>', '<script>' + read("app.js").replace('</script>', '<\\/script>') + '</script>')
    ]:
        check(page.count(placeholder) == 1, "请核对首页的资源引用")
        page = page.replace(placeholder, replacement)
    output = Path(output).resolve()
    check(output != ROOT/"index.html" and output.suffix == ".html", "输出文件需为独立的 HTML")
    output.write_text(page, encoding="utf8")
    print(f"已检查 {len(ids)} 位人物、{len(db['groups'])} 个分组和 {len(images)} 张图片。已生成 {output.name}。")

if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv)>1 else ROOT.parent / "iMAS-Navi_偶像图鉴.html")
