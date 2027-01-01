#!/usr/bin/env bash
# Local, read-only release verification. Reports are written outside of the public site.
set -eu
cd "$(dirname "$0")/.."
review=$(python3 - "${1:?请指定站点以外的验收目录}" <<'PY'
from pathlib import Path
import sys
out=Path(sys.argv[1]).resolve()
if Path.cwd() == out or Path.cwd() in out.parents:
    sys.exit("验收目录必须在站点之外")
out.mkdir(parents=True,exist_ok=True)
print(out)
PY
)
unset QUICK GALLERY_ONLY FAST SITE TEST_PROXY
python3 tools/maintain.py check
python3 tools/audit_versions.py
node tools/site_media.cjs
node tools/shows/check.cjs
node tools/songs252.cjs
node tools/live252.cjs
node tools/calendar/check.cjs
python3 tools/maintain_titles.py "$review/titles"
python3 tools/check_gallery.py
python3 tools/build.py "$review/offline.html"
SHOTS="$review/atlas" node tools/check_atlas.cjs
SHOTS="$review/directory" node tools/directory_links.cjs
SHOTS="$review/guide" node tools/fair_guide.cjs
node tools/directory251.cjs 320 390 760 761 768 1024 1440
FULL_READING=1 SHOTS="$review/reading" node tools/reading.cjs 320 390 768 1440
node tools/music251.cjs 320 390 768 1440
SHOTS="$review/interface" node tools/interface251.cjs 320 390 760 761 768 844 1024 1440
node tools/fair_profiles.cjs 320 390 768 1440
SHOTS="$review/calendar" node tools/calendar/flows.cjs 320 390 768 844 1440
node tools/version_links.cjs
node tools/navigation.cjs 390 1440
node tools/songs.cjs 390 1440
WIDTHS=320,390,768,844,1440 node tools/guide.cjs
for suite in smoke title_flows profile23 search23 shows collection; do
  SHOTS="$review/$suite" node "tools/$suite.cjs" 320 390 768 844 1440
done
node tools/check_gallery_touch.cjs
REPORT="$review/art" WIDTHS=390,1440 node tools/profiles.cjs
SITE="file://$review/offline.html" node tools/title_flows.cjs 390
SITE="file://$review/offline.html" node tools/calendar/flows.cjs 390
SITE="file://$review/offline.html" node tools/reading.cjs 390 768 1440
node tools/offline.cjs "$review/offline.html"
echo "本地验收通过。上线前核对变更和分支，上线后复验实际地址。"
