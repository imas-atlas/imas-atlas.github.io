# iM@S Atlas 更新手册

按[作品维护第 4 节](releases/maintenance-v1.7.md)加入商店预查、分季回归及同站对照。旧工具失败保留原证据，逐项比对所有受保护资料和产物，再交独立审查。站外阶段包保存基准、增量、素材、台账、校验及尚未执行的步骤。

[维护规范 V1.7](releases/maintenance-v1.7.md) · [接手指南](../HANDOFF.md) · [交接单](releases/handoff-template.md)

正式网址为 [https://imas-atlas.github.io/](https://imas-atlas.github.io/)。只在组织仓库 [imas-atlas/imas-atlas.github.io](https://github.com/imas-atlas/imas-atlas.github.io) 维护和发布。GitHub Pages 使用 `Deploy from a branch`，来源为 `main` 分支的 `/ (root)`。保留根目录的 `.nojekyll`，站内链接使用根网址加 `#` 路由。不要更新个人仓库或其 Pages 设置。

**先选任务类型。** 仅维护文档、仓库首页和验证工具时，按[贡献指南](../.github/CONTRIBUTING.md)执行 `docs` 检查，工具或工作流变更还须在同一提交完成 `site`。验收体系变更执行[新旧对照](releases/maintenance-v1.5.md)。纯维护跳过网站采集、`bump` 和 `record`，不得改动快照或站点文件。第 1 至 4 节用于网站更新。纯维护获准合入时也执行第 5 节的候选检查、主分支与部署复核和临时分支清理，跳过网站版本发布。

先读[上次发布快照](../UPDATE-STATUS.json)、[待核清单](PENDING.md) 与[变更记录](../CHANGELOG.md)。网站版本和主资料截止日以快照为准。站点与社群的整理日期单列在目录数据中。后续按“把 iM@S Atlas 补到某日”的目标继续。候选发现、资料审校、打包和发布分开执行，常规验证不会发布网站。在获准快进 main 后，Atlas release 核对实际部署，先构建并测试离线包，再连同校验文件一起发布。

### 站点与社群及公共展示

维护规范 V1.5 的目录细则见[五类用途与实例](audits/links-2.6.2.md)和[字段说明](DATA-SCHEMA.md)。按具体链接的主要用途选一个主类，有独立内容才加兼属。官方身份用绿色文字标识和来源筛选，媒体、发行商和活动方单独核实。混合平台按入口分开展示，检索平台名仍能找到全部子项。

每个分类保留一句简短提示，每个链接另写一句介绍，说明能查什么或能做什么。保留作品、年代、地区、停更和必要的使用限制。原名、旧称、简称放入合适字段。避免制作过程用语、主观推荐和随意指定代表人物。原站受限时对照站方公告、公开索引或人工记录，不能据一次失败删项。逐条记录证据和限制，核对公告日期与所属场次。

检查主类覆盖、各筛选结果、原平台集合、简繁搜索、旧数字地址、同名入口、原始收藏 ID、导入导出、新标签页及定向提醒。运行 `python3 tools/maintain.py check` 和 `WIDTHS=320,390,768,844,1440 node tools/directory_links.cjs`，随后执行完整 site 验收。核准视觉变化后只更新受影响的参照图。

同站点、同平台保留一个主目录。账号须有可核实的资讯、翻译、协作、公共交流或活动用途。按具体入口核对企划、语言、运营主体、有效范围及内容提醒，不按关注数排序。优先保留可复查的原始网址。改动目录后同步收藏编号，复验备份兼容性。根页面和目录页面一起更新缓存版本，单文件离线包将外部目录入口指向在线页面。

全站示例按检索目的选择。企划、关系和作品展示沿用有依据的名单及顺序，人物卡不按手记篇数确定亲疏。增加旧作品资料后复核代表曲和同阵容录音的版本、跨企划搜索和返回路径。新增确认的收录可扩充测试基准，保留旧链接的回归用例。

### 人物延伸阅读

1. 逐一对照 `data/catalog.js` 和 `data/people-data.js` 的人物 ID。偶像、职员、其他角色和幕后人员采用相同标准。逐人逐站记录状态与依据，注明本次核对日期，保留可追溯的历史差异。
2. 看最终页面的主体、标题及上下文。姓名或别名之外，交叉核对作品、所属、声优、生日、职务或相关人物。遇同名、改名、不同作品的制作人、角色与演员同页时要能区分身份。优先人物专页和独立小节。资料分散时可链接到可复核的人物介绍、剧情或署名位置，标明材料类型。搜索结果、消歧页和同名曲目不能代替人物资料。
3. 重定向后复核目标和锚点。使用文本定位时检查目标文字在正文中是否唯一，保留编码，并检查不支持定位的浏览器打开整页时的可读性。遇限流、登录、验证页或超时，按站点规则稍后重试，交叉查看公开接口、站内索引或可访问的浏览器页面。仅有 HTTP 200、拼出的 URL 或单次访问失败都不足以判断。新候选未确认时留待核。旧链接暂不可读时保留原证据，确认错链或迁址后再更正。已发布的链接如需更换或撤下，在原站点记录中用 `previous` 保存旧地址，`reason` 记录原因。
4. 修改 `reviews/reading.json`，按[核查记录](audits/reading-2.6.0.md)区分官方资料、民间百科及人物专题。仅展示有身份依据的链接，不按热度或链接数量排序。链接核查日与 `checkedThrough`、站点目录整理日分开记录。
5. 审完变更后运行 `python3 tools/reading.py --write` 生成 `data/reading.js`，再用 `python3 tools/reading.py --check` 比对。人工核对各企划及人员类别的新增、减少、重复目标与空值。脚本通过不能代替阅读目标页。
6. 按实际入口检查所有变动的外链、语言与官方标记。人物链接使用 `target="_blank"` 与 `rel="noopener noreferrer"`，保留原档案、所选标签和返回路径。离线版提示外站需要联网。站点目录还要复查旧收藏、入口用途和内容提醒。

### 语言、检索和档案

- 语言切换只处理展示文字。日文原题、作者与唱片原署名用 `lang="ja"` 或 `translate="no"` 保护。新增需要按词转换的内容时，用 `python3 tools/build_locale.py /path/to/unpacked/opencc-js/package` 从 opencc-js 1.4.2 的解包目录生成简繁字典。保留[许可说明](../tools/OpenCC-LICENSE.md)，检查日文原名、简繁检索、切换还原和旧收藏。静态站点运行时不请求外部转换服务。
- 入口只在用户输入后展示匹配结果。首页联想的动作沿用站内路由，检查中文输入法、键盘、触屏、同名曲、声优多角色和无结果时的全站搜索。关系和入坑路线不得默认指定一位偶像。星耀横幅按日本日期轮换当前阵容。
- 新增人物时同步核查[档案字段](../tools/PROFILE-GENDERS.md)，多人版本及舞台分工参照[署名核查](../tools/MUSIC-251.md)。外部目录核查依据写入[维护记录](../tools/directory_links.md)，在每个具体入口判断是否需要提醒，保留旧收藏。
- `tools/acceptance.sh` 包含 `directory251.cjs`、`music251.cjs`、`interface251.cjs`。新版型测试需同时覆盖简体、繁体、手机横竖屏和桌面。

## 1. 从上次截止日继续

按[贡献指南](../.github/CONTRIBUTING.md)准备 Python 3.12.16、curl、Git，浏览器测试另用 Node 和 Playwright，图像边界检查用 Python 的 Pillow。先检查 `git remote -v` 中的拉取与推送地址，确定指向上述组织仓库。确认工作区干净，读取远程 `main`，核对 Pages 最近成功的部署提交、线上 `release.js` 与本地版本。记录当前提交以备回退，从该提交开本地工作分支。只长期维护 `main`，日常不建 `backup/` 分支。重大版本另见第 5.5 节。

以下示例使用仓库全址，需在同一终端执行。远端与线上不一致时先查明原因。资料更新时将 `end` 改为本次核对目标日，按日本当地日期记录游戏、唱片和公演。只改网站界面或品牌时保留 `end="$start"`，跳过来源采集。

```sh
repo=https://github.com/imas-atlas/imas-atlas.github.io.git
git fetch --no-tags "$repo" refs/heads/main
base=$(git rev-parse FETCH_HEAD)
git switch -c "review/atlas-$(date +%Y%m%d-%H%M%S)" "$base"
python3 tools/maintain.py check
start=$(python3 -c 'import json;print(json.load(open("UPDATE-STATUS.json"))["checkedThrough"])')
end="$start"  # 资料更新时改成目标日，例如 2027-01-31
mkdir -p "$HOME/imas-private"
review=$(mktemp -d "$HOME/imas-private/atlas-$end-XXXXXXXX")
python3 tools/maintain.py diff --since "$start" --through "$end"
```

资料更新时继续采集来源。

```sh
python3 tools/watch_sources.py --since "$start" --through "$end" --output "$review/news" --refresh
python3 tools/compare_idols.py "$review/people"
```

- `diff` 列出站内已收录记录和未确认的编号变动。首尾日都保留，避免遗漏当天晚些时候的公告。
- `watch_sources.py` 收集目录里的候选，合并重复网址。无论退出码如何都要检查报告中的 check_older_pages、时间跨度和内容完整性。返回码 2 表示仍有缺口，继续看报告中其他来源，并人工查看失败页。详见[公告工具说明](../tools/WATCH.md)。长间隔要检查旧目录、临时公告、撤回与更正。跨年不要只查首页。
- `compare_idols.py` 在私有目录生成名鉴页面缓存和 `report.json`。新一轮使用新目录。缓存按编号命中不能证明时效，缺字段时不得按资料相同结案。逐项区分确实变化、原文特殊写法、未列入统一名鉴和网页不可读。查不到资料时保留原记录。
- 结合[来源表](SOURCES.md)检查六大企划、其他作品和跨企划。按公告日、发售日、公演日分别归档。预定出演写进人物预告，演后核对才转入歌单。过期预告会阻止发布快照更新。

## 2. 审校并落库

按[字段说明](DATA-SCHEMA.md)修改。新证据与旧结论不一致时记录双方来源和涉及版本，核实后再改。人物、作品、组合、唱片、署名、公演分别核对，禁止用相同声优或原唱推断出演。补录别名时同时测试简体、日文和原艺名。保留原始署名和变更前后的名字。

签名、Logo、立绘均须有可核验的出处。按[素材维护说明](MARKS.md)处理。只使用已发布的原始官方素材，允许传统格式转换、等比缩放、透明通道分离与界面展示裁切。禁止生成式绘制、仿签名、AI 抠图、补全、修复和超分。来源存疑则留空。完整画布与预览分开，原图查看器不能叠加背景标识、站点装饰或签名。新增媒体前核对官方使用指引。

立绘增删或更换后，在站点根目录执行 `python3 tools/check_gallery.py --write` 生成 data/bounds.js。只读取图像透明度，写入坐标表。对照官方原文件检查人物和配件是否全部可见。海报、合影、介绍卡等需要保留原排版。

### 作品、游戏与动画分集

按 [V1.7](releases/maintenance-v1.7.md) 核对标题、首发口径、企划、版本、上下级作品与出处。先查[待核记录](../reviews/works-hold.json)和已有编号，再改[作品数据](../data/works.js)。手游另查平台、地区和实际商店页。按官方集号核对主要人物、剧中情境和用曲，不把组合身份自动拆成个人出演。补图按[作品图来源](../reviews/works-art.json)核对适用版本与整幅画布。

先运行 `python3 tools/check_works.py`，再按 V1.7 第 4 节复验目录、详情、联想、人物、歌曲、Live、时间线与离线返回路径。交接时分列作品和版本、各季分集、用曲、待核和缺图情况，写明新增及更正所据的原始资料。

### 月历与日期

按[日历维护流程](../tools/calendar/README.md)对照名鉴、生日表、公演档案和年表。确认生日与待查 ID 各自存入基准，检查遗漏及重复。同日不同企划、连续两日、同日多场、谈话嘉宾与实际演唱者分别核对。同步更新依据与待查项。例行更新复用现有图标。

### 曲名与多语言别名

按六大企划、跨企划与其他作品统一排查原名、信息框、重定向、社区简称及独立实际用例。有中文译名的歌曲仍可能缺简称。同一稿件的不同镜像只算一个来源。核对作品键、正式署名及版本，保留原官网和既有异名。个人玩梗、仅一次提及的歧义词、自动翻译或截取首字母都不能直接入库。按[证据流程](evidence.md)登记未确认项，核对简繁、大小写、全半角、首页联想、全站和歌曲页命中、原曲与改编、同名冲突及离线结果。

歌曲、公演、游戏或署名有变化时，运行 [曲名维护流程](../tools/titles/README.md)。用 `python3 tools/maintain_titles.py "$review/titles"` 导出本次实际曲库，按新旧键检查别名变化，离线复建三套来源并执行全量反查。待核候选放在工作目录。只在证据核实后更新源表，`--write` 生成网页检索表。审阅碰撞增量后才可带 `--reviewed`。别名不参与歌曲归并。

### 录音与演唱会

按 [人物入口](../tools/PROFILE.md)、[公演与别名](../tools/shows/README.md) 和 [数据字段](DATA-SCHEMA.md) 分别核对。发行、游戏及舞台不能互补缺少的歌手。首发与首演分开判断，只有演唱署名、曲序和原始来源都与该录音相符时才写入 `data/origins.js`。新厂牌需先确认官网归属，再扩充 `tools/audit_versions.py` 的来源名单。检查同名作品、同日多场、冠名变化、合并署名和仅列团体名的例外。

执行 `python3 tools/audit_versions.py` 查看逐盘和逐场变化，含演唱人员、顺序和原唱证据。根据实际差异逐条比对厂牌、企划公告或公演资料，再运行 `python3 tools/audit_versions.py --approve album/编号 live/场次`，替换为本轮已复核的实际键。没有变更时无需确认。不能删除已发布基线重建。`node tools/shows/check.cjs` 会单独拦截遗漏和未经核查的别名变化。

首页及签名素材有变更时，安装 ImageMagick 7 并运行 `node tools/site_media.cjs --write`。检查预览图大小与六企划实际排布，随后运行不带 `--write` 的检查。只对首页预览作常规缩放，原大图保持不变。标识和签名按原字节分发。

## 3. 检查差异与版本

将 `version` 设为本轮确定的网站版本。运行 `record` 前确认 `end` 与实际核查范围一致。不要用发布日期代替 `checkedThrough`。

```sh
python3 tools/maintain.py diff --since "$start" --through "$end"
python3 tools/reading.py --check --base "$base"
python3 tools/check_gallery.py
python3 tools/audit_versions.py
node tools/shows/check.cjs
node tools/calendar/check.cjs
node tools/site_media.cjs
python3 tools/maintain.py bump --version "${version:?先设置本轮网站版本}"
python3 tools/maintain.py record --through "$end"
python3 tools/project_docs.py --write
python3 tools/maintain.py check
python3 tools/build.py "$review/offline.html"
```

`record` 只在本轮审校完成后运行，生成编号表、统计、文件摘要和网页版本信息。旧编号冲突会阻止覆盖。若只是更正姓名，要先核对所有引用和历史链接，再用记录所提示的单个键，如 `--reviewed author/123`。逐条留痕。不可批量忽略。更新 `CHANGELOG.md` 和 `docs/PENDING.md`，列清新增、纠错、删除原因和未查到的来源。同步更新[逐项记录](../reviews/README.md)，用[原始基准](preservation.md)核对纠错和删除。检查 Git 差异，不要提交私有缓存、测试截图及离线大文件。

## 4. 提交与回归

检查差异，在工作分支提交本轮文件，确认 `git status --short` 为空。记录 `tested=$(git rev-parse HEAD)`。在此提交的站点根目录运行 `verification=$(mktemp -d "$review/verification-XXXXXXXX")`，再运行 `bash tools/verify.sh site "$base" "$verification"`。每次复验都用新的空子目录，将采集、初步打包和最终验收结果分开。外层核对交接资料、既有数据、待核清单与仓库首页，调用 `tools/acceptance.sh` 后再实拍六种视口。内层按资源限制调度静态校验、曲名重建检查、离线打包、本地 HTTP 根路径检查、各页回归和完整双端图像检查。报告目录需在站点外。脚本不会执行上线或写入基线。修改后须提交并重新验收。单独排查时使用以下命令。

```sh
python3 tools/check_fonts.py
node tools/songs252.cjs
node tools/live252.cjs
node tools/offline.cjs "$verification"/release/package/extracted/*.html
node tools/check_atlas.cjs
node tools/directory_links.cjs
node tools/reading.cjs 320 390 768 1440
node tools/fair_guide.cjs
node tools/fair_profiles.cjs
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

Playwright 使用自带 Chromium 或 `CHROMIUM` 环境变量指定的浏览器。`SITE` 可替换测试网址，`WIDTHS=390,1440` 控制逐人检查宽度。完整检查不要设置 `QUICK`、`GALLERY_ONLY` 或 `FAST`。开发定位可单跑 profiles.cjs 的分项。正式验收默认 ATLAS_JOBS=3，内存紧张时用 ATLAS_JOBS=1 降低并行度，两个宽度都保留全项。另在浏览器测试签名切换、缩放复位、横竖屏、长姓名、标签返回、时间线筛选和低速网络重试。抽查有同名异曲、旧艺名、多人合唱、同声优不同角色的案例。断网打开打包页，检查脚本和图像。

检查「我的收藏」的导出文件名和数据格式。用旧站 JSON 备份测试合并、重复项处理和刷新后保留。浏览器按来源隔离数据，跨域迁移步骤见[使用说明](../README.md)。

验收体系变化时依照[同站对照步骤](releases/maintenance-v1.5.md)执行。地址回归核实每次历史写入与人物、标签、立绘，等待确切条件并检查失败日志。网站和离线版三个视口各 30 轮，不得用固定延时或重复运行掩盖错误。

### 4.1 离线 ZIP 预验收

完整 site 在干净候选中调用打包器，离线用例都读这份 ZIP 的解压文件。直接使用本轮站外结果，记录生成的 SHA-256 和字节数。核对 `README.txt`、`LICENSES.txt` 和唯一的版本化 HTML。用桌面浏览器禁网打开解压后的 HTML，检查搜索、档案、歌曲、Live、日历、收藏及联网提示。

```bash
version=$(python3 -c 'import json; print(json.load(open("UPDATE-STATUS.json"))["version"])')
package="$verification/release/package"
(cd "$package" && sha256sum -c "iMAS-Atlas-V$version-offline.zip.sha256")
python3 tools/acceptance.py --check "$verification/release"
```

ZIP、校验文件及验证产生的目录不进 Git。离线包随正式版作为 Release 附件分发。读者应下载带 `-offline.zip` 的文件，解压后打开 HTML。GitHub 自动生成的源码压缩包只供获取源码。

网站发版时同步更新 [站内版本摘要](../js/sky.js) 的正文和固定的 `data-news-version`，将旧说明移到「往期更新」。在执行 `record` 前完成这一步，`maintain.py` 会先检查摘要版本。[网页版与离线版检查](../tools/reading.cjs)会打开弹窗，比对摘要版本和 ZIP 下载地址。维护工具单独更新时保持站内摘要不变。

## 5. 发布、线上复核与回退

### 5.1 验收候选与快进主分支

升版时准备 [中文发布说明](releases/v2.6.5.md)，另存为对应版本名，使用 `{commit}` 固定本版更新和核查链接。用 `python3 tools/test_ship.py` 离线验证发布规则。工作流改动须有对应仓库写入权限。确认 [Atlas release](../.github/workflows/ship.yml) 的运行条件、单次快进范围和本次发布授权，不得用候选或 PR 运行带写权限的发布脚本。

先按[发布前核验](releases/maintenance-v1.5.md)填妥站外人工记录、完成本地 release-check。确认本轮有发布授权，再在组织仓库创建新候选分支。以下步骤使用前文的 `repo`、`tested`、`base`，只在有发布授权的任务中执行。每次创建候选时在交接单登记远程分支全名、创建时的完整提交号和检查链接。重试时若创建新分支，另记一行。

```sh
candidate="$tested"
branch="release-verify/$candidate"
git push "$repo" "$candidate:refs/heads/$branch"
```

核对 [Atlas verification](https://github.com/imas-atlas/imas-atlas.github.io/actions/workflows/verify.yml) 的分支、事件、提交和结果。只有本次候选的 `push` 运行成功且文件树一致才进入下一步。用 GitHub 连接器时可直接在已核对父提交和树的远端候选提交上创建分支，以远端完整 SHA 验证与快进。不得在检查后再重建提交。

变量 `candidate` 只存远端完整提交号，`branch` 才带前缀。托管工具重建提交时，按实际远端提交号重新设置这两个变量。候选检查成功后按[发布前核验](releases/maintenance-v1.5.md)执行远端 release-check。上述和下方的 Git 命令适用于本地与远端提交号一致的情形。若托管工具重建提交，须保证文件树和唯一父提交相同，以通过核验的远端完整提交号创建候选、快进和复验，不能推送原本地提交。

重新读取远程 `main`。若它已前进，从新基准重新整理本轮改动，生成仅以新 `base` 为父提交的单一候选，重新审阅和完整验收。以下命令仅在基准未变、工作区干净、当前提交就是已测提交且可快进时发布。推送被拒绝时核对仓库状态，禁止强制推送。

```sh
git fetch --no-tags "$repo" refs/heads/main &&
  test "$(git rev-parse FETCH_HEAD)" = "$base" &&
  test -z "$(git status --porcelain)" &&
  test "$(git rev-parse HEAD)" = "$tested" &&
  git merge-base --is-ancestor "$base" "$tested" &&
  git push "$repo" "$tested:refs/heads/main"
```

1. 确认主分支检查和 Pages 部署均成功，远程 `main`、两项检查的提交号与已通过候选检查的远端完整 SHA 一致。提交号不符时暂停，查清变化并重新验收。记录提交号、部署结果和时间。
2. 运行 `SITE=https://imas-atlas.github.io/ node tools/check_atlas.cjs`。用新浏览器会话核对首页、版本与更新、`release.js` 和 `UPDATE-STATUS.json`，对照已测提交检查缓存版本、脚本、样式和改动的图片。
3. 分别在手机、平板和电脑打开[人物](https://imas-atlas.github.io/#idols/as/view/10002)、[时间线](https://imas-atlas.github.io/#guide/history)、[歌曲](https://imas-atlas.github.io/#songs/song/crystloud)、[Live](https://imas-atlas.github.io/#live) 和[日历](https://imas-atlas.github.io/#guide/calendar)，刷新并检查返回、资源加载和分享链接。部署或实站检查未通过时，记录未完成项。

### 5.2 发布 GitHub Release

主线快进触发 [Atlas release](https://github.com/imas-atlas/imas-atlas.github.io/actions/workflows/ship.yml)。[发布脚本](../tools/ship.py) 使用本次动作的短期令牌，在同一工作流内完成发布和附件上传。候选及主线的 Atlas verification 与 Pages 必须在同一 SHA 成功。另核对实际站点和版本文件。**纯维护**按基准逐字节校验，保持版本、标签和附件。

1. 网站升版先查版本快照、变更记录、发布说明、标签和草稿。只有本次 SHA 可创建对应小写 v 标签的正式版本。核实附件后公开并设为 Latest。回读公开说明、标签实际提交号和版本。需要补发历史版本时另核对原上线 SHA，保留较新的 Latest。
   GitHub 写入后，草稿列表和附件列表可能稍晚才更新。保存返回的编号，每阶段轮询累计休眠上限 90 秒，另计请求用时，只重查读取结果。草稿编号、标签、已上传附件编号或已验证内容发生冲突时立即停止。不得把短暂查不到当成可以重建草稿、重复上传或删除候选的依据。
2. 运行中断时先核实失败步骤、远端引用、当前 main 和草稿。确认同一提交仍适用后可重跑失败任务，或在 main 手动运行 Atlas release 并输入完整 `sha`。仅同一自动草稿可补缺，已有合格正式版仅复验。不要覆盖文件、重打标签、改写不同草稿或另建重试分支。
3. 发布失败保留候选和证据，分别报告 Pages、Release、附件和清理状态。任何步骤失败都要查明原因，禁止直接标为完成。

### 5.3 发布并复验离线附件

1. 正常发布检查 Atlas release 运行摘要中草稿附件、公开入口、标签复建及多端离线记录。不要等待另一个工作流启动。历史版补件保留 [Offline ZIP 工作流](../.github/workflows/offline.yml)和[运行记录](https://github.com/imas-atlas/imas-atlas.github.io/actions/workflows/offline.yml)。
2. 仅在获准修复既有正式版缺失的附件时，先确认标签仍指向已上线的提交。可从 `main` 手动运行该工作流，填入完整标签名。已存在的同名文件若与复建结果不符，保留并排查，禁止直接覆盖。补发 V2.5.2 附件时，工作流只接受 `6759275c55ccd4f0cf5d1152434ab88bdbde21af`，仅从主分支借用打包脚本。
3. 访问公开 Release 和网页的下载入口，核对 URL、版本及文件名。从该标签的干净副本重新下载附件并复验。以下示例用于 V2.6.0 起的标签，沿用第 4.1 节的 `version` 和已设置的 `review`。两项下载都要成功，下载目录初始为空，每次复验都改用新目录。

```bash
(
  set -eu
  tag="v${version:?先核对网站版本}"
  download=$(mktemp -d "$review/download-XXXXXXXX")
  assets="https://github.com/imas-atlas/imas-atlas.github.io/releases/download/$tag"
  archive="iMAS-Atlas-V$version-offline.zip"
  for file in "$archive" "$archive.sha256"; do
    curl --fail --location --show-error "$assets/$file" --output "$download/$file"
  done
  python3 tools/package_offline.py "$download" --verify
  node tools/offline.cjs "$download/extracted/iMAS-Atlas-V$version.html"
)
```

`--verify` 核对 ZIP 的 SHA-256、文件清单及解压内容与本版复建结果。记录下载地址、字节数、实际散列值及禁网结果。若运行环境受限，分别报告工作流、下载入口和本地实测状态。附件缺失或结果冲突时保留现场，修复后重验。

### 5.4 清理本轮临时分支

Atlas release 自动处理本轮 `release-verify/<main 完整 SHA>`。候选必须与 main 相同、未保护、无未完成检查或关联开放 PR。删除只使用精确引用和预期 SHA，比较操作前后的全部分支与标签。其余分支按下列规则单独复核，禁止通配删除。

网站更新须先复核正式站、Release 和离线附件。纯维护须先确认主分支检查、Pages 和实站复核都通过。两类任务都要清理本轮临时分支。未获授权的操作列入交接单。

1. 仅处理本轮登记的 `release-verify/` 分支，包括已被正式版本取代的失败候选和重试分支。确认检查已结束、没有打开的关联 PR、没有独有的待保留工作，且提交可恢复。若检查仍在进行、分支受保护或归属不明，先保留并写明原因。
2. 删除前逐条回读远端全名与完整 SHA，必须与创建记录相同。分支已不存在则记为已清理，提交变化则停止处理该分支。使用支持预期 SHA 校验的客户端时启用该保护。逐条按全名删除，禁止按前缀批量删除，禁止合并旧候选。保留 `main`、标签及清单外分支。
3. 重新列出远端分支与标签。对照清理前清单，确认只少了指定分支，复核主分支、备份、标签和公开 Release。在[交接单](releases/handoff-template.md)列出清理结果、保留项和原因。未完成项不得标成已结案。

**历史备份单独处理。** V2.6.0 发布后，仅对[已登记的四条引用](releases/maintenance-v1.2.md)按当次授权执行。先读最新远程 `main`，逐条比对登记的分支名与完整 SHA。用完整历史执行 `git merge-base --is-ancestor "$backup_sha" "$main_sha"`，确认每个旧提交仍在当前主分支历史中。浅克隆证据不足时补齐历史或用远端比较确认。检查分支保护、关联 PR、活跃工作和未合入提交。删除前再次核对，逐条按预期 SHA 删除。保留任何已变化或无法确认的引用。最后比对远端分支、标签与 Release，在交接单单列结果。

### 5.5 重大版本的独立备份

日常依靠主分支历史、版本标签和 Release 追溯。重大版本、仓库迁移或大规模重构前，可在获准的仓库外位置另存完整 Git 镜像和独立的 Release 附件。使用新的存放目录，保留先前快照。Git 镜像不包含上传的 ZIP、校验文件或 Release 说明，需另行保存。

记录备份时间、版本、标签和完整提交号，复查镜像 `git fsck --full` 结果。从镜像还原临时副本，核对标签提交、附件散列及离线可用性。私有位置和访问凭据不写入公开仓库。

### 5.6 回退

需要回退时，从最新远程 `main` 开修复分支，核对 `$base..$tested` 与后续改动。用 `git revert --no-commit` 逐项反向应用所需变更，复核差异，保留其他人的更新、已核资料和仍有效的发布工作流。网站回退作为更高的补丁版本发布，补全发布说明和快照，不能降低版本、移动旧标签或替换历史附件。纯维护回退保留网站版本。按上述流程重测、快进发布并复验实际网站。不要重写历史，也不要将原站作为回退目标。

## 6. 专项复核

作品改动按 [V1.7](releases/maintenance-v1.7.md) 核对 `#works`、`#works/V004`、`#works/V004/1` 在网页和离线版的直达、刷新、返回。正式上线后另核实作品数据、脚本、样式、首图与时间线旧入口，确认站内条目与候选一致。

按[规范第 1 至 3 节](releases/maintenance-v1.5.md)处理唯一专区入口、旧模式兼容、角色与声优、品番与曲序、跨系列同台、机构和目录筛选。按 [V1.4 第 4 节](releases/maintenance-v1.4.md)保留人工记录和中断恢复要求。不要用新脚本通过取代原任务的范围核对。
