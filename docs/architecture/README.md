# 改哪一处、检查哪些地方

根目录是 GitHub Pages 的静态发布目录。主站从 [index.html](../../index.html) 加载本地样式与脚本。第二入口是 [站点与社群](../../links/index.html)。[tools/build.py](../../tools/build.py) 负责数据一致性与离线打包。[离线打包脚本](../../tools/package_offline.py)将单文件、说明和许可封装为版本化 ZIP。维护工具和下列文档不由页面加载。

## 根目录与工具

| 位置 | 用途 |
| --- | --- |
| `index.html`、`links/` | 图鉴和站点目录两个入口，路径不变 |
| `js/`、`css/`、`data/`、`assets/` | 交互逻辑、样式、结构资料、媒体。HTML 引用从各入口解析，数据中的图片从页面解析 |
| `tools/`、`reviews/` | 构建、生成、检查、原始核查表，逐项队列和有依据的历史纠错 |
| `docs/`、`.github/` | 规范、来源、提示词、报告与视觉参照，贡献说明、模板和自动化 |
| 根目录其他文件 | README 与交接文件、更新记录、三种 Agent 入口、发布元数据、Git 和 Pages 配置 |

`python3 tools/check_layout.py` 检查两处入口、延迟分片、缓存版本、CSS 资源和遗留副本。`python3 tools/build.py ../offline.html` 在仓库外构建单文件。人物原图以约 2 MiB 的编码块读入，再通过仅在当前页面有效的 Blob URL 复用，原有 WebP 字节不变。每个读取块处理完立即移除，避免界面重绘时反复复制长字符串。`node tools/offline.cjs ../offline.html` 禁网实测。`tools/songs252.cjs` 与 `tools/live252.cjs` 分别检查曲目证据和场次。离线版与网站都应从同一文件树构建。历史引用以[迁移说明](../releases/maintenance-v1.1.md)为准。

## 从读者操作找到源文件

表中脚本路径相对仓库根目录，测试路径相对 `tools/`。修改原始数据之前先读 [docs/DATA-SCHEMA.md](../DATA-SCHEMA.md)。部分早期实现说明见[历史字段笔记](../guide/fields.md)。

| 操作或路由 | 数据与界面 | 必须复验的关联与测试 |
| --- | --- | --- |
| 首页、`#guide/map/main`、`#guide/start` | `js/sky.js`、`data/guide-data.js`、`js/guide.js`、`js/app.js` | 地图切页与缩放、入坑路线、默认展示公平性。`guide.cjs`、`fair_guide.cjs` |
| `#guide/history`、`#guide/calendar` | `data/guide-data.js`、`data/calendar-data.js`、`js/calendar.js`、`js/dayindex.js` | 生日、公演、跨日事件和来源。`calendar/check.cjs`、`calendar/flows.cjs` |
| `#idols/as`、`#idols/st`、人物详情 | `data/catalog.js`、`data/people-data.js`、`data/genders.js`、`js/directory.js`、`js/profile.js` | 多身份、企划阵容、档案、组合、返回。`profiles.cjs`、`fair_profiles.cjs`、`interface251.cjs` |
| 人物详情的延伸阅读 | `reviews/reading.json` → `tools/reading.py` → `data/reading.js`，展示用 `js/reading-panel.js`、`css/reading.css` | 对照人物 ID、重定向、语言和身份记录，检查新标签页与断网提示。`reading.py --check`、`reading.cjs 320 390 768 1440` |
| 立绘、标识、签名 | `data/art-sources.json`、`data/gallery-data.js`、`js/gallery.js`、`data/marks.js`、`data/signs*.js`、`assets/` | 生成 `data/bounds.js`，预览来自 `assets/ui/home-*.webp`。`check_gallery.py`、`site_media.cjs`、`check_gallery_touch.cjs` |
| `#relations`、分组详情 | `data/stories.js`、`data/catalog.js`、`js/relations.js` | 双向称谓、作品关系、组合成员和录音依据。`fair_profiles.cjs`、`music251.cjs` |
| `#songs`、歌曲及创作者 | `data/discs*.js`、`data/variants.js`、`data/origins.js`、`data/credits.js`、`data/creators-data.js`、`js/creators.js` | 原署名、版本和分工与录音行号对应。`audit_versions.py`、`songs.cjs`、`version_links.cjs` |
| `#live`、场次与曲序 | `data/archive.js`、`js/live.js`、`js/shows.js` | 场次、地点、嘉宾、支援与歌曲反查。`shows/check.cjs`、`shows.cjs`、`music251.cjs` |
| 综合搜索、联想、简繁 | `js/search.js`、`js/suggest.js`、`js/locale.js`、`js/title-search.js`、`data/titles*.js` | 原题与别名不得合并实体。`maintain_titles.py`、`title_flows.cjs`、`search23.cjs`、`interface251.cjs` |
| `/links/`、`#favs`、分享与返回 | `links/data.js`、`js/site-pins.js`、`js/library.js`、`js/navigation.js` | 旧编号、导出、合并、刷新。`directory_links.cjs`、`directory251.cjs`、`collection.cjs`、`navigation.cjs` |

## 检查分享地址和浏览历史

- [导航](../../js/navigation.js)统一保存人物、立绘、标签和历史记录。另查 [图鉴和全景图](../../js/guide.js)、[歌曲与 Live](../../js/live.js) 和 [主入口](../../js/app.js) 的加载顺序。
- [就绪检查](../../tools/profile_ready.cjs)同时核对页面和历史记录。[地址回归](../../tools/route_stability.cjs)还会捕捉切换途中错误的历史写入，正式检查见 [V1.5](../releases/maintenance-v1.5.md)。

## 从网站版本找到离线包

- [页脚与版本窗口](../../js/sky.js)按 `release.js` 中的网站版本链接到对应 Release 的 ZIP。保留版本号、大小写和扩展名，防止旧页面下载错版。
- [候选验证](../../.github/workflows/verify.yml)只读检查。获准快进 main 后，[Atlas release](../../.github/workflows/ship.yml) 按本次提交构建 ZIP，发布带校验文件的正式版，按标签复建并复验后清理本轮候选。历史附件补缺见 [Offline ZIP](../../.github/workflows/offline.yml)。公开下载与复验见[更新手册第 5.3 节](../MAINTENANCE.md)。

## 一条资料从哪里来

1. 将原始出处与适用版本对应。按[待核摘要](../PENDING.md)和[逐项记录](../../reviews/README.md)选取对象。查明是新增、别名、分工还是原文更正，再更新对应源文件。
2. 具体关联可沿 `人物 ID → 分组 / 录音行 → 署名与曲目键 → 场次 ID + 曲序` 追踪。关系只在有证据的两项之间成立。相同姓名、相同成员或相同曲名都不足以建立下一条关系。
3. [曲名表](../../tools/titles/README.md)、[公演别名](../../tools/shows/README.md)、[日历](../../tools/calendar/README.md)各有源表和生成流程。先审增量，再生成。不得把生成物直接当作证据。`tools/registry.json`、`js/site-pins.js`、`UPDATE-STATUS.json` 和 `release.js` 由维护流程同步。勿单独手改计数、缓存或 registry 来使测试通过。
4. 检查 `git diff`，按[更新手册](../MAINTENANCE.md)运行全量回归。静态页面、完整打包、浏览器交互与线上地址分别核对。测试失败时先留存复现与原始差异，再修复。

## V2.6.5 入口与回归

[首页和专区](../../js/guide.js) · [声优沿革](../../js/directory.js) · [搜索词与联想](../../js/suggest.js) · [实际署名](../../js/live.js) · [全站结果](../../js/search.js) · [目录筛选](../../links/links.js) · [日历分享](../../js/calendar.js)

[专项命令和多端要求](../releases/maintenance-v1.5.md)同时适用于网页版和解压文件。目录页面单独通过站点测试。

## V2.7.0 作品库与分集

从 `#works` 进入目录，`#works/V004` 与 `#works/V004/1` 分别指向作品与分集。列表筛选使用地址参数，人物浮层由浏览历史恢复。

- [作品资料](../../data/works.js)与[界面](../../js/works-view.js)随完整资料延迟载入。分集、人物、歌曲、场次和时间线从同一组编号建立双向链接。
- [作品样式](../../css/works.css)使用全站导航。离线打包将作品图片放入 HTML，外站来源和商店仍需联网。
- [来源与版本](../releases/maintenance-v1.6.md)说明正式目录与待核清单的界限。先跑[资料检查](../../tools/check_works.py)，再用[跨端检查](../../tools/works.cjs)验证作品与原有栏目。
