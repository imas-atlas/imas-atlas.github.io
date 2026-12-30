# iM@S Navi 更新手册

后续只需交代「把 iM@S Navi 补到某日」。先读 [上次发布快照](UPDATE-STATUS.json)、[待核清单](PENDING.md) 与 [变更记录](CHANGELOG.md)。定期更新由维护者发起。候选发现、资料审校、打包和发布分开执行，自动检查不会直接更新线上网站。

## 1. 从上次截止日继续

使用 Python 3.10 以上、curl，浏览器测试另用 Node 和 Playwright，图像边界检查用 Python 的 Pillow。先在干净的工作副本中确认线上版本和本地提交一致。保留回退分支。设置核对日期，按日本当地日期记录游戏、唱片和公演。下例日期可替换。

```sh
python3 tools/maintain.py check
start=$(python3 -c 'import json;print(json.load(open("UPDATE-STATUS.json"))["checkedThrough"])')
end=2026-12-30
review="$HOME/imas-private/$end"
mkdir -p "$review"
python3 tools/maintain.py diff --since "$start" --through "$end"
python3 tools/watch_sources.py --since "$start" --through "$end" --output "$review/news" --refresh
python3 tools/compare_idols.py "$review/people"
```

- `diff` 列出站内已收录记录和未确认的编号变动。首尾日都保留，避免遗漏当天晚些时候的公告。
- `watch_sources.py` 收集目录里的候选，合并重复网址。返回码 2 表示仍有缺口，继续看报告中其他来源，并人工查看失败页。详见[公告工具说明](tools/WATCH.md)。长间隔要检查旧目录、临时公告、撤回与更正。跨年不要只查首页。
- `compare_idols.py` 在私有目录生成名鉴页面缓存和 `report.json`。新一轮使用新目录。逐项区分确实变化、原文特殊写法、未列入统一名鉴和网页不可读。查不到资料时保留原记录。
- 结合[来源表](SOURCES.md)检查六大企划、其他作品和跨企划。按公告日、发售日、公演日分别归档。预定出演写进人物预告，演后核对才转入歌单。过期预告会阻止发布快照更新。

## 2. 审校并落库

按[字段说明](DATA-SCHEMA.md)修改。新证据与旧结论不一致时记录双方来源和涉及版本，核实后再改。人物、作品、组合、唱片、署名、公演分别核对，禁止用相同声优或原唱推断出演。补录别名时同时测试简体、日文和原艺名。保留原始署名和变更前后的名字。

签名、Logo、立绘均须有可核验的出处。按[素材维护说明](MARKS.md)处理。只使用已发布的原始官方素材，允许传统格式转换、等比缩放、透明通道分离与界面展示裁切。禁止生成式绘制、仿签名、AI 抠图、补全、修复和超分。来源存疑则留空。完整画布与预览分开，原图查看器不能叠加背景标识、站点装饰或签名。新增媒体前核对官方使用指引。

立绘增删或更换后，在站点根目录执行 `python3 tools/check_gallery.py --write` 生成 bounds.js。只读取图像透明度，写入坐标表。对照官方原文件检查人物和配件是否全部可见。海报、合影、介绍卡等需要保留原排版。

### 月历与日期

按[日历维护流程](tools/calendar/README.md)对照名鉴、生日表、公演档案和年表。确认生日与待查 ID 各自存入基准，检查遗漏及重复。同日不同企划、连续两日、同日多场、谈话嘉宾与实际演唱者分别核对。同步更新依据与待查项。例行更新复用现有图标。

### 曲名与多语言别名

歌曲、公演、游戏或署名有变化时，运行 [曲名维护流程](tools/titles/README.md)。用 `python3 tools/maintain_titles.py "$review/titles"` 导出本次实际曲库，按新旧键检查别名变化，离线复建三套来源并执行全量反查。待核候选放在工作目录。只在证据核实后更新源表，`--write` 生成网页检索表。审阅碰撞增量后才可带 `--reviewed`。别名不参与歌曲归并。

### 录音与演唱会

按 [人物入口](tools/PROFILE.md)、[公演与别名](tools/shows/README.md) 和 [数据字段](DATA-SCHEMA.md) 分别核对。发行、游戏及舞台不能互补缺少的歌手。首发与首演分开判断，只有演唱署名、曲序和原始来源都与该录音相符时才写入 `origins.js`。新厂牌需先确认官网归属，再扩充 `tools/audit_versions.py` 的来源名单。检查同名作品、同日多场、冠名变化、合并署名和仅列团体名的例外。

执行 `python3 tools/audit_versions.py` 查看逐盘和逐场变化，含演唱人员、顺序和原唱证据。根据实际差异逐条比对厂牌、企划公告或公演资料，再运行 `python3 tools/audit_versions.py --approve album/编号 live/场次`，替换为本轮已复核的实际键。没有变更时无需确认。不能删除已发布基线重建。`node tools/shows/check.cjs` 会单独拦截遗漏和未经核查的别名变化。

首页及签名素材有变更时，安装 ImageMagick 7 并运行 `node tools/site_media.cjs --write`。检查预览图大小与六企划实际排布，随后运行不带 `--write` 的检查。只对首页预览作常规缩放，原大图保持不变。标识和签名按原字节分发。

## 3. 检查差异与版本

```sh
python3 tools/maintain.py diff --since "$start" --through "$end"
python3 tools/check_gallery.py
python3 tools/audit_versions.py
node tools/shows/check.cjs
node tools/calendar/check.cjs
node tools/site_media.cjs
python3 tools/maintain.py bump --version 2.4.1
python3 tools/maintain.py record --through "$end"
python3 tools/maintain.py check
python3 build.py "$review/offline.html"
```

`record` 只在本轮审校完成后运行，生成编号表、统计、文件摘要和网页版本信息。旧编号冲突会阻止覆盖。若只是更正姓名，要先核对所有引用和历史链接，再用记录所提示的单个键，如 `--reviewed author/123`。逐条留痕。不可批量忽略。更新 `CHANGELOG.md` 和 `PENDING.md`，列清新增、纠错、删除原因和未查到的来源。检查 Git 差异，不要提交私有缓存、测试截图及离线大文件。

## 4. 回归与上线

在站点根目录运行 `bash tools/acceptance.sh "$review"` 可依次执行静态校验、曲名重建检查、离线打包、各页回归和完整双端图像检查。报告目录需在站点外。脚本不会执行上线或写入基线。单独排查时使用以下命令。

```sh
node tools/calendar/flows.cjs 320 390 844 1440
node tools/smoke.cjs 320 390 844 1440
node tools/navigation.cjs 390 1440
node tools/songs.cjs 390 1440
node tools/check_titles.cjs
node tools/title_flows.cjs 320 390 844 1440
WIDTHS=320,390,844,1440 node tools/guide.cjs
node tools/version_links.cjs
node tools/profile23.cjs 320 390 844 1440
node tools/search23.cjs 320 390 844 1440
node tools/shows.cjs 320 390 844 1440
node tools/collection.cjs 320 390 844 1440
node tools/check_gallery_touch.cjs
SHOTS="$review/screens" node tools/profiles.cjs
```

Playwright 使用自带 Chromium 或 `CHROMIUM` 环境变量指定的浏览器。`SITE` 可替换测试网址，`WIDTHS=390,1440` 控制逐人检查宽度。完整检查不要设置 `QUICK`、`GALLERY_ONLY` 或 `FAST`。资源受限时可以把 profiles.cjs 分两次运行，分别设置 GALLERY_ONLY=1 和 QUICK=1，两项都要通过。另在浏览器测试签名切换、缩放复位、横竖屏、长姓名、标签返回、时间线筛选和低速网络重试。抽查有同名异曲、旧艺名、多人合唱、同声优不同角色的案例。断网打开打包页，检查脚本和图像。

通过后按原有 GitHub Pages 发布流程，将已测提交快进到 main。发布前重读远程 HEAD，发现外部变更先合并重测。上线后比对入口、版本、脚本、样式和变更图片，实际打开人物、时间线和歌曲深链接。若出错，用反向提交恢复上一版，避免覆盖后续提交或重写远程历史。
