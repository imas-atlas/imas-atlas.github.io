#!/usr/bin/env python3
"""Compare existing Atlas facts in a Git commit with the working tree. Read-only by default."""
import argparse
from collections import Counter
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT).decode("utf-8")


def insert(table, key, value):
    if key in table:
        raise ValueError(f"重复键或编号 {key!r}")
    table[key] = value


def unique(pairs):
    result = {}
    for key, value in pairs:
        insert(result, key, value)
    return result


def invalid_number(name):
    raise ValueError(f"无效的 JSON 数值 {name}")


def parse(text):
    return json.loads(text, object_pairs_hook=unique, parse_constant=invalid_number)


def encode(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)


def fingerprint(value):
    return hashlib.sha256(encode(value).encode("utf-8")).hexdigest()


def index(rows, field="id"):
    return unique((str(row[field]), row) for row in rows)


def positions(rows):
    return {str(i): row for i, row in enumerate(rows)}


def columns(row, names):
    labels = names.split()
    return {labels[i] if i < len(labels) else str(i): v for i, v in enumerate(row)}


def numbered(rows, names):
    # The printed number is not guaranteed to be unique, even within a single show.
    result, occurrences = {}, Counter()
    for row in rows:
        key = str(row[0])
        occurrences[key] += 1
        insert(result, key + "#" + str(occurrences[key]), columns(row, names))
    return result


def chunks(paths, prefix):
    parts = {}
    for path in paths:
        match = re.fullmatch(prefix + r"(\d+)\.js", path)
        if match:
            insert(parts, int(match.group(1)), path)
    if not parts:
        raise ValueError(f"找不到分卷 {prefix}")
    return sorted(parts.items())


def aliases(read, paths):
    urls, result = [], {}
    for number, path in chunks(paths, "titles"):
        if number == 0:  # generated counts and search folding table
            continue
        chunk = parse(read(path).splitlines()[1].split("=", 1)[1].rstrip(";"))
        if isinstance(chunk, dict):
            urls.extend(chunk["sources"])
        else:
            for key, rows in chunk:
                names = {}
                for kind, name, ref in rows:
                    if ref < -1:
                        raise ValueError(f"{key} 的曲名出处序号无效")
                    refs = names.setdefault(kind, {}).setdefault(name, [])
                    if ref != -1:
                        refs.append(urls[ref])
                insert(result, key, names)
    return result


def discs(read, paths):
    tracks = []
    albums = None
    for number, path in chunks(paths, "discs"):
        text = read(path)
        if number == 1:
            header, text = text.split(",tracks:[]};", 1)
            albums = parse(header.split("albums:", 1)[1])
        rows = parse(text.split("push(...", 1)[1].strip()[:-2])
        tracks.extend(columns(r, "song title album no brand version singers guests credit partial") for r in rows)
    if albums is None:
        raise ValueError("找不到专辑目录")
    return {"albums": positions(map(positions, albums)), "tracks": positions(tracks)}


def rights(rows):
    result = {}
    for title, variants in rows.items():
        versions = {}
        for version, indexes, roles, sources, extra in variants:
            # -1 here denotes unknown creator. It remains a real performer in Live data.
            known = {k: v for k, v in columns(roles, "lyrics music arrange remix other").items() if v != -1}
            insert(versions, version or "(default)", {
                "recordings": indexes, "credits": known, "evidence": sources, "extra": extra
            })
        result[title] = versions
    return result


def gallery(images):
    result = {}
    for person, rows in images.items():
        for image in rows:
            for key in ("size", "box"):
                if key in image:
                    image[key] = positions(image[key])
        result[person] = positions(rows)
    return result


def snapshot(read, paths):
    """Parse JSON payloads, never evaluate JavaScript from the baseline or the candidate."""
    def js(name):
        return parse(read(name + ".js").split("=", 1)[1].strip().rstrip(";"))

    catalog = js("catalog")
    catalog["idols"] = index(catalog["idols"], "i")
    catalog["groups"] = index(catalog["groups"], "uid")
    for key, row in catalog["anchors"].items():
        catalog["anchors"][key] = positions(row)
    # Multiple releases can have the same song and label.
    versions = {}
    for row in catalog["tracks"]:
        versions.setdefault(row[0], []).append(row[1:])
    catalog["tracks"] = {k: numbered(v, "label singers url guests recording") for k, v in versions.items()}

    people = js("people-data")
    for kind in ("staff", "other", "org", "real"):
        people[kind] = index(people[kind])
    for org in people["org"].values():
        org["roster"] = unique(org["roster"])
    people["images"] = gallery(people["images"])
    guide = js("guide-data")
    for kind in ("nodes", "terms", "events"):
        guide[kind] = index(guide[kind], "term" if kind == "terms" else "id")
    stories = {}
    for row in js("stories"):
        if "kin" in row:
            row["kin"] = positions(row["kin"])
            row["ids"] = positions(row["ids"])
        entries = stories.setdefault(row["title"], {})
        entries[str(len(entries))] = row

    live = js("archive")
    live["shows"] = index(live["shows"])
    for show in live["shows"].values():
        show["tracks"] = numbered(show["tracks"], "no song singers credit version")
    live["guests"] = {key: positions(row) for key, row in live["guests"].items()}
    show_keys = parse(read("tools/shows/catalog.json"))
    for rows in show_keys.values():
        for key, value in rows.items():
            rows[key] = value.split("|")

    directory = js("links/data")
    sites = index(directory["sites"])
    links = index(link for site in sites.values() for link in site.pop("links"))
    pins = parse(read("site-pins.js").split("const known=new Set(", 1)[1].split(");", 1)[0])
    gender = parse(read("genders.js").split("Object.freeze(", 1)[1].strip().rstrip(";)"))
    evidence = csv.DictReader(io.StringIO(read("tools/profile-genders.tsv")), delimiter="\t")

    marks = js("marks")
    for _, path in chunks(paths, "signs"):
        for key, signs in parse(read(path).split(",", 1)[1].strip().rstrip(";)")).items():
            insert(marks["signs"], key, signs)
    for items in marks.values():
        for item in items.values():
            for mark in item if isinstance(item, list) else [item]:
                mark["src"] = fingerprint(mark["src"])
    ui = js("ui-index")
    for data in (marks, ui):
        data["signs"] = {key: positions(rows) for key, rows in data["signs"].items()}
    works = js("works") if "works.js" in paths else {"items": [], "episodes": []}
    authors, signatures, urls, _ = js("creators-data")
    return {
        "works": index(works["items"]),
        "workMoments": unique((m.get("id", m["show"]), m) for m in works.get("moments", [])),
        "episodes": unique((str(e["work"]) + "/" + str(e["no"]), e) for e in works["episodes"]),
        "catalog": catalog, "people": people, "guide": guide, "stories": stories,
        "gender": gender, "genderSources": index(evidence, "atlas_id"),
        "birthdays": index(js("calendar-data")["birthdays"]),
        "live": live, "showAliases": show_keys, "disc": discs(read, paths),
        "origins": unique((str(row[0]), columns(row, "id song code no singers url note")) for row in js("origins")),
        "authors": positions(map(positions, authors)), "signatures": positions(map(positions, signatures)),
        "sources": positions(urls), "credits": rights(js("credits")), "titles": aliases(read, paths),
        "sites": sites, "links": links, "pins": pins,
        "gallery": gallery(js("gallery-data")),
        "artSources": parse(read("art-sources.json")), "marks": marks, "ui": ui,
    }


def differences(old, new, path=""):
    """Objects hold identities/positions. Lists hold unordered, duplicate-sensitive evidence."""
    if isinstance(old, dict) and isinstance(new, dict):
        for key, value in old.items():
            part = key.replace("~", "~0").replace("/", "~1")
            yield from differences(value, new.get(key), path + "/" + part)
        return
    if type(old) is type(new) and old == new and not isinstance(old, list):
        return
    if isinstance(old, list) and isinstance(new, list):
        if old == new and encode(old) == encode(new):
            return
        lost = Counter(map(encode, old)) - Counter(map(encode, new))
        if not lost:
            return
        # Display the exact missing entries, even for a same-count replacement.
        added = Counter(map(encode, new)) - Counter(map(encode, old))
        old = [parse(x) for x in sorted(lost.elements())]
        new = [parse(x) for x in sorted(added.elements())]
    elif old is None or old == "":
        return
    change = {"path": path, "before": old, "after": new}
    yield {"id": fingerprint(change), **change}


def review(changes, exceptions):
    if not isinstance(exceptions, list):
        raise ValueError("例外清单必须是数组")
    approvals = {}
    for item in exceptions:
        if not isinstance(item, dict) or not all(isinstance(item.get(k), str) and item[k].strip()
                                                for k in ("id", "reason", "source")):
            raise ValueError("每条例外必须给出 id、reason 和 source")
        url = urlsplit(item["source"])
        if url.scheme != "https" or not url.hostname:
            raise ValueError("例外的 source 必须是可追溯的 HTTPS 网址")
        insert(approvals, item["id"], item)
    for change in changes:
        change.pop("exception", None)
        if change["id"] in approvals:
            change["exception"] = approvals.pop(change["id"])
    if approvals:
        raise ValueError("多余或已失效的例外 " + ", ".join(approvals))
    return [change for change in changes if "exception" not in change]


def compare(base):
    tree = {}
    for line in git("ls-tree", "-rz", base).split("\0"):
        if line:
            info, name = line.split("\t", 1)
            tree[name] = info.split()[2]
    def canonical(read, names):
        # Match logical names across the flat and split layouts. Preserve links/ paths.
        files = {}
        for name in names:
            path = Path(name)
            key = path.name if path.parent.as_posix() in ("data", "js") else name
            if key in files:
                raise ValueError("重复资料路径 " + key)
            files[key] = name
        return snapshot(lambda key: read(files[key]), files)
    old = canonical(lambda p: git("cat-file", "blob", base + ":" + p), tree)
    new = canonical(lambda p: (ROOT / p).read_text(encoding="utf-8"),
                    (p.relative_to(ROOT).as_posix() for pattern in
                     ("*.js","data/*.js","js/*.js","data/art-sources.json","art-sources.json","links/data.js","tools/profile-genders.tsv","tools/shows/catalog.json")
                     for p in ROOT.glob(pattern)))
    old["assets"] = {k: oid for k, oid in tree.items() if k.startswith("assets/")}
    new["assets"] = {}
    for key, oid in old["assets"].items():
        path = ROOT / key
        if path.is_file() and not path.is_symlink() and ROOT in path.resolve().parents:
            data = path.read_bytes()
            digest = hashlib.new("sha1" if len(oid) == 40 else "sha256")
            digest.update(f"blob {len(data)}\0".encode())
            digest.update(data)
            new["assets"][key] = digest.hexdigest()
    return sorted(differences(old, new), key=lambda x: x["path"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", required=True, help="已核实发布版本的 Git 提交")
    parser.add_argument("--json", type=Path, help="仓库外的 JSON 报告路径")
    parser.add_argument("--exceptions", type=Path, help="逐项纠错依据 JSON 清单")
    args = parser.parse_args()
    try:
        base = git("rev-parse", "--verify", "--end-of-options", args.base + "^{commit}").strip()
        changes = compare(base)
        exceptions = parse(args.exceptions.read_text(encoding="utf-8")) if args.exceptions else []
        pending = review(changes, exceptions)
        if args.json:
            path = args.json.resolve()
            if ROOT in path.parents or (args.exceptions and path == args.exceptions.resolve()):
                raise ValueError("报告应输出到仓库外，且不得覆盖例外清单")
            report = {"base": base, "pending": len(pending), "changes": changes}
            path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"基线 {base}  既有资料变动 {len(changes)} 项  附依据 {len(exceptions)} 项  待复核 {len(pending)} 项")
        for item in changes[:30]:
            status = "附依据" if "exception" in item else "待复核"
            print(f"{status} {item['path']}  {item['id']}\n  {encode(item['before'])[:135]} → {encode(item['after'])[:135]}")
        if len(changes) > 30:
            print("仅展示前 30 项，请用 --json 查看全部变动")
        return int(bool(pending))
    except (OSError, ValueError, KeyError, TypeError, IndexError, AttributeError, subprocess.CalledProcessError) as exc:
        print(f"无法完成资料比对，请核对基线、格式与输入文件。{exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
