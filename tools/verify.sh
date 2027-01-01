#!/usr/bin/env bash
# Run from a checkout. Nothing in this wrapper publishes, records or accepts changes.
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-}" in
  docs|site|ci) mode=$1 ;;
  *) echo '用法 bash tools/verify.sh docs|site|ci BASE OUTSIDE_DIRECTORY [EXCEPTIONS_JSON]' >&2; exit 2 ;;
esac
base=$(git rev-parse --verify --end-of-options "${2:?请提供上次已验收的提交}^{commit}")
git merge-base --is-ancestor "$base" HEAD || { echo '请先同步基准提交' >&2; exit 2; }
out=$(python3 - "${3:?请指定仓库外报告目录}" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1]).resolve()
if p.is_relative_to(Path.cwd()):
    sys.exit("报告目录不得在仓库内")
p.mkdir(parents=True, exist_ok=True)
if any(p.iterdir()):
    sys.exit("请使用新的空报告目录，避免与旧报告混淆")
print(p)
PY
)
export NODE_PATH="$PWD/tools/qa/node_modules${NODE_PATH:+:$NODE_PATH}"
unset QUICK FAST GALLERY_ONLY SITE TEST_PROXY
flags=()
if [[ "$mode" == docs ]]; then flags=(--docs-base "$base"); fi
python3 tools/project_docs.py --check "${flags[@]}"
python3 tools/maintain.py check
python3 tools/check_fonts.py
python3 tools/check_layout.py
python3 tools/reading.py --check --base "$base"
python3 tools/test_preservation.py
changes=()
if [[ -n "${4:-}" ]]; then
  changes=(--exceptions "$4")
elif [[ -f "reviews/corrections/$base.json" ]]; then
  changes=(--exceptions "reviews/corrections/$base.json")
fi
python3 tools/check_preservation.py --base "$base" --json "$out/preservation.json" "${changes[@]}"
if git cat-file -e "$base:reviews/idols.json" 2>/dev/null; then
  node tools/review_queue.cjs --base "$base"
else
  node tools/review_queue.cjs
fi
node tools/check_readme.cjs "$out/readme"
if [[ "$mode" == site ]]; then
  bash tools/acceptance.sh "$out/release"
  node tools/visual_baseline.cjs --output "$out/visual" --check
else
  python3 tools/audit_versions.py
  node tools/shows/check.cjs
  node tools/songs252.cjs
  node tools/live252.cjs
  node tools/calendar/check.cjs
  node tools/site_media.cjs
  node tools/check_atlas.cjs
  node tools/interface251.cjs 390 768 1440
  node tools/reading.cjs 390 768 1440
  node tools/visual_baseline.cjs --output "$out/visual" --check --quick
fi
echo "已完成 $mode 自动检查。继续人工查看 $out 的截图，并核实变更范围。"
