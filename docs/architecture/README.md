# 改哪一处、检查哪些地方

根目录是 GitHub Pages 的静态发布目录。主站从 [index.html](../../index.html) 加载本地样式与脚本。第二入口是 [站点与社群](../../links/index.html)。[build.py](../../build.py) 负责数据一致性与离线打包。维护工具和下列文档不由页面加载。

## 从读者操作找到源文件

表中脚本路径相对仓库根目录，测试路径相对 `tools/`。修改原始数据之前先读 [DATA-SCHEMA.md](../../DATA-SCHEMA.md)。部分早期实现说明见[历史字段笔记](../guide/fields.md)。

| 操作或路由 | 数据与界面 | 必须复验的关联与测试 |
| --- | --- | --- |
| 首页、`#guide/map/main`、`#guide/start` | `sky.js`、`guide-data.js`、`guide.js`、`app.js` | 地图切页与缩放、入坑路线、默认展示公平性。`guide.cjs`、`fair_guide.cjs` |
| `#guide/history`、`#guide/calendar` | `guide-data.js`、`calendar-data.js`、`calendar.js`、`dayindex.js` | 生日、公演、跨日事件和来源。`calendar/check.cjs`、`calendar/flows.cjs` |
| `#idols/as`、`#idols/st`、人物详情 | `catalog.js`、`people-data.js`、`genders.js`、`directory.js`、`profile.js` | 多身份、企划阵容、档案、组合、返回。`profiles.cjs`、`fair_profiles.cjs`、`interface251.cjs` |
| 立绘、标识、签名 | `art-sources.json`、`gallery-data.js`、`gallery.js`、`marks.js`、`signs*.js`、`assets/` | 生成 `bounds.js`，预览来自 `assets/ui/home-*.webp`。`check_gallery.py`、`site_media.cjs`、`check_gallery_touch.cjs` |
| `#relations`、分组详情 | `stories.js`、`catalog.js`、`relations.js` | 双向称谓、作品关系、组合成员和录音依据。`fair_profiles.cjs`、`music251.cjs` |
| `#songs`、歌曲及创作者 | `discs*.js`、`variants.js`、`origins.js`、`credits.js`、`creators-data.js`、`creators.js` | 原署名、版本和分工与录音行号对应。`audit_versions.py`、`songs.cjs`、`version_links.cjs` |
| `#live`、场次与曲序 | `archive.js`、`live.js`、`shows.js` | 场次、地点、嘉宾、支援与歌曲反查。`shows/check.cjs`、`shows.cjs`、`music251.cjs` |
| 综合搜索、联想、简繁 | `search.js`、`suggest.js`、`locale.js`、`title-search.js`、`titles*.js` | 原题与别名不得合并实体。`maintain_titles.py`、`title_flows.cjs`、`search23.cjs`、`interface251.cjs` |
| `/links/`、`#favs`、分享与返回 | `links/data.js`、`site-pins.js`、`library.js`、`navigation.js` | 旧编号、导出、合并、刷新。`directory_links.cjs`、`directory251.cjs`、`collection.cjs`、`navigation.cjs` |

## 一条资料从哪里来

1. 将原始出处与适用版本对应。按[待核摘要](../../PENDING.md)和[逐项记录](../../reviews/README.md)选取对象。查明是新增、别名、分工还是原文更正，再更新对应源文件。
2. 具体关联可沿 `人物 ID → 分组 / 录音行 → 署名与曲目键 → 场次 ID + 曲序` 追踪。关系只在有证据的两项之间成立。相同姓名、相同成员或相同曲名都不足以建立下一条关系。
3. [曲名表](../../tools/titles/README.md)、[公演别名](../../tools/shows/README.md)、[日历](../../tools/calendar/README.md)各有源表和生成流程。先审增量，再生成。不得把生成物直接当作证据。`tools/registry.json`、`site-pins.js`、`UPDATE-STATUS.json` 和 `release.js` 由维护流程同步。勿单独手改计数、缓存或 registry 来使测试通过。
4. 检查 `git diff`，按[更新手册](../../MAINTENANCE.md)运行全量回归。静态页面、完整打包、浏览器交互与线上地址分别核对。测试失败时先留存复现与原始差异，再修复。
