# 参与 iM@S Atlas

作品改动先按[维护规范 V1.7](../docs/releases/maintenance-v1.7.md)记录正文、图像、应用身份与检索回归。只读图标任务不能替代候选与发布工作流。

**想反馈问题**　可直接提交[资料纠错](https://github.com/imas-atlas/imas-atlas.github.io/issues/new?template=01-data.yml)、[页面或功能问题](https://github.com/imas-atlas/imas-atlas.github.io/issues/new?template=02-bug.yml)、[改进建议](https://github.com/imas-atlas/imas-atlas.github.io/issues/new?template=03-suggestion.yml)或[站点与社群推荐](https://github.com/imas-atlas/imas-atlas.github.io/issues/new?template=04-links.yml)。发帖前请搜索已有记录，隐去私人信息。

**准备修改仓库**　先看[接手指南](../HANDOFF.md)、[展示原则](../docs/PROJECT-PRINCIPLES.md)和[模块表](../docs/architecture/README.md)。提交建议请按[PR 模板](PULL_REQUEST_TEMPLATE.md)列出变更、来源、回归和遗留问题。仅作审阅时无需修改或发布。外部参与者在自己的工作副本准备补丁，通过 PR 交给维护者。

## 本地浏览与验收环境

浏览只需打开 `index.html`。也可在干净的仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 [本机首页](http://127.0.0.1:8000/)。这个本地服务器会暴露仓库内容，请勿绑定公网。读者可从[正式版](https://github.com/imas-atlas/imas-atlas.github.io/releases/latest)下载 `-offline.zip`，完整解压后打开 HTML。开发时可用 `python3 tools/build.py ../offline.html` 单独构建页面。

维护规范 V1.7 的复验环境采用 Bash、Git、curl、Python 3.12.16、Node.js 24.24.0、npm 11，浏览器与图像库见[依赖锁](../tools/qa/package-lock.json)和 [Python 依赖](../tools/qa/requirements.txt)。Linux 需要中文和日文字体，建议安装 Noto CJK。Windows 可用 WSL。以下命令在仓库根目录和同一终端执行，依赖不进入网页。

```bash
python3 -m venv ../atlas-venv
source ../atlas-venv/bin/activate
python3 -m pip install -r tools/qa/requirements.txt
npm ci --prefix tools/qa --ignore-scripts --no-audit --no-fund
export NODE_PATH="$PWD/tools/qa/node_modules"
tools/qa/node_modules/.bin/playwright install chromium
```

系统如已安装兼容 Chromium，可跳过最后一行并设置 `CHROMIUM` 为其绝对路径。Linux 缺少系统库时在允许安装系统包的环境运行 `tools/qa/node_modules/.bin/playwright install --with-deps chromium`。仅在重新生成媒体时需要 ImageMagick 7，重建简繁词库时另见[更新手册](../docs/MAINTENANCE.md)。

## 从干净基准开始

在组织仓库副本核对远程、工作区和线上状态。已有改动请保留并隔离。新任务可以这样准备工作分支。

```bash
git remote -v
git status --short --branch
git fetch --no-tags https://github.com/imas-atlas/imas-atlas.github.io.git refs/heads/main
base=$(git rev-parse FETCH_HEAD)
git switch -c "review/atlas-$(date +%Y%m%d-%H%M%S)" "$base"
review=$(mktemp -d)
python3 tools/maintain.py check
python3 tools/project_docs.py --check
```

只长期维护 `main`，不创建日常备份分支。演练和离线审查使用指定的本地基准，记录未联网核实的项目。不要在做完修改后把 `base` 改成自己的新提交。需要分工时预先约定文件归属，生成与发布只由一位整合者执行。

## 人物外链与离线包

- 人物链接请给出人物 ID、最终 URL、声优或作品等身份依据、核查日期及访问限制。按[字段说明](../docs/DATA-SCHEMA.md)修改 `reviews/reading.json` 后执行 `python3 tools/reading.py --write`、`python3 tools/reading.py --check` 和 `node tools/reading.cjs 320 390 768 1440`。不要仅拼接姓名或手改生成表。
- 正式版另建空目录 `package=$(mktemp -d)`，用 `python3 tools/package_offline.py "$package"` 构建。按[更新手册第 4、5 节](../docs/MAINTENANCE.md)检查解压、禁网使用及下载复验。网站变更与核查记录一并走网站验收。

## 如何验收

先看 [V1.7 操作顺序](../docs/releases/maintenance-v1.7.md)和[核查进度](../docs/evidence.md)。纯维护改工具或工作流时同时跑 docs 和 site，网站混合改动跑 site，调整验收体系另做同站新旧对照。正式上传候选前按记录完成本地 release-check，快进前补做远端检查。

纯维护允许改交接说明、Markdown、测试与指定依赖、核查说明和工作流。网站文件、原始资料、打包器、纳入快照的生成器受保护。按 `tools/project_docs.py` 的范围核对改动。`docs` 模式禁止删除旧文件。核查台账、生成器及视觉参照原件受保护。

| 目标 | 命令与要求 |
| --- | --- |
| 文档、交接或工具 | `bash tools/verify.sh docs "$base" "$review"`。核对范围，逐字节检查其他原文件，复验资料、队列、仓库首页与网站电脑、手机与平板布局。不可改网站版本、快照或核查日 |
| 日常集成检查 | `bash tools/verify.sh ci "$base" "$review"`。适用于混合改动的快速反馈，不含全量打包和逐人回归 |
| 网站正式发布候选 | `bash tools/verify.sh site "$base" "$review"`。包含 [完整验收脚本](../tools/acceptance.sh)、离线包、逐人检查和六种视口实拍。完整验收后按[更新手册](../docs/MAINTENANCE.md)检查并发布 |
| 对照视觉参照 | `python3 tools/compare_visual.py docs/visual-baseline "$review/visual"`。先核对[环境和时间](../docs/visual-baseline/README.md)，对任何差异人工复核。环境不一致时用同一环境重拍基准与候选 |

- 三种模式都默认检查字体并自动比较 24 份视觉参照，不会部署、刷新快照或接受差异。`docs` 和 `ci` 拍摄两种视口。报告目录需在站外，每次用新的空目录。仓库首页用本地 Markdown 渲染预检，提交后还应核实 GitHub 实际界面。
- [防丢失检查](../docs/preservation.md)发现差异时优先恢复误改。确属纠错时逐项提交公开依据，文件名为 `reviews/corrections/<基准完整提交号>.json`，脚本只取本次基准对应的记录。私下演练可用第 4 个参数传入外部文件。内容须人工审查，不能批量放行。历史核查清单保留结案记录。
- [自动检查](workflows/verify.yml)面向 `release-verify/**` 候选、主分支、指向主分支的 PR 和手动运行，仅读仓库。不要将它当作 Pages 发布开关。依照[维护规范 V1.7](../docs/releases/maintenance-v1.7.md)先在本地完成对应验收，再检查候选分支通过，核实远程没有前进。
- 交付前用 `git diff --check` 和 `git status --short` 核对范围。保留当前已验提交或完整文件树的标识。提交后核对实际树、Pages 成功记录和线上页面。工作区、分支或基准改变时重验。
- [Atlas release](workflows/ship.yml) 在组织仓库 main 快进后核对部署。网站升版时自动发版、验证附件，纯维护保持版本。核对[执行记录](https://github.com/imas-atlas/imas-atlas.github.io/actions/workflows/ship.yml)，按[第 5 节](../docs/MAINTENANCE.md)复查实站、下载和分支清理。候选和 PR 不运行此写入任务。
