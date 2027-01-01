"""Compare two Atlas screenshot runs. Read-only, including on a mismatch."""

import argparse
from hashlib import sha256
import json
from pathlib import Path

from PIL import Image, ImageChops


def manifest(directory):
    metadata = json.loads((directory / "index.json").read_text(encoding="utf8"))
    entries = {item["filename"]: item for item in metadata["captures"]}
    if not entries or len(entries) != len(metadata["captures"]) or metadata["failures"]:
        raise ValueError(f"Incomplete or duplicate entries in {directory}")
    if entries.keys() != {path.name for path in directory.glob("*.png")}:
        raise ValueError(f"PNG inventory does not match {directory / 'index.json'}")
    return metadata, entries


def read(directory, item):
    path = directory / item["filename"]
    if sha256(path.read_bytes()).hexdigest() != item["sha256"]:
        raise ValueError(f"SHA-256 does not match {path}")
    with Image.open(path) as im:
        if im.size != (item["width"], item["height"]):
            raise ValueError(f"Unexpected dimensions in {path}")
        return im.convert("RGB")


def measure(before, after):
    # Ignore small rasterization differences. Also catch local changes such as a missing icon.
    red, green, blue = ImageChops.difference(before, after).split()
    mask = ImageChops.lighter(ImageChops.lighter(red, green), blue).point(lambda n: 255 if n > 24 else 0)
    width, height = mask.size
    total = mask.histogram()[255] / (width * height)
    if not total:
        return 0, 0, None
    peak = 0
    for y in range(0, height, 96):
        for x in range(0, width, 96):
            # Shift edge tiles inward so a few pixels on a partial tile don't dominate.
            left, top = min(x, width - 96), min(y, height - 96)
            tile = mask.crop((left, top, left + 96, top + 96))
            peak = max(peak, tile.histogram()[255] / (96 * 96))
    return total, peak, mask.getbbox()


def compare(reference, current):
    meta_a, refs = manifest(reference)
    meta_b, results = manifest(current)
    for key in ("fixed", "locale", "timezoneId", "scale"):
        if meta_a[key] != meta_b[key]:
            raise ValueError(f"Different capture settings for {key}")
    for key in ("browser", "playwright"):
        if meta_a[key] != meta_b[key]:
            print(f"NOTE {key} differs: {meta_a[key]} vs {meta_b[key]}")
    failed = []
    for name, ref in refs.items():
        if name not in results:
            raise ValueError(f"Missing {name}")
        current_item = results[name]
        for key in ("target", "width", "height"):
            if ref[key] != current_item[key]:
                raise ValueError(f"Changed {key} for {name}")
        total, peak, bounds = measure(read(reference, ref), read(current, current_item))
        if total >= 0.005 or peak >= 0.15:
            failed.append(name)
        if total:
            print(f"{name} changed {total:.3%}, max tile {peak:.3%}, bounds {bounds}")
    print(f"Compared {len(refs)} references, {len(results) - len(refs)} additional captures")
    if failed:
        raise SystemExit("Visual review needed: " + ", ".join(failed))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path)
    parser.add_argument("current", type=Path)
    args = parser.parse_args()
    compare(args.reference, args.current)
