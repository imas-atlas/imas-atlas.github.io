# 中文社区曲名对照

## 逐条核实的社区用名

[community.json](community.json) 与早期 TSV 并存。见[字段说明](../../docs/DATA-SCHEMA.md)与[核查范围](../../docs/audits/aliases-2.6.1.md)。检索外部公开用例时区分通称和个人译名，记录原题、企划、曲目键、出处和核查日。多个别名分别记录，同名歌曲逐首定位。佐证页可用于确认唱片或场次身份。转载与原帖、镜像与本页不能算独立用例。

离线构建同时校验字段、歌曲身份、来源域名、重复写法和日期。新增域名须先人工核对网页内容和链接，再更新 [alias_community.py](../alias_community.py) 的对应来源集合。编译器不判断页面正文。更新后按[全库流程](../titles/README.md)检查冲突和反查，完整验收包括 ZIP 解压版的实际检索。

## 导航与条目对照

核对日为 2026-12-30。收录范围是全站曲目在[萌娘百科《偶像大师系列》收录曲目导航](https://zh.moegirl.org.cn/Template:偶像大师系列收录曲目)及相关音乐条目中的名称。贡献者与历史版本可在各页面的编辑历史中查询。这里收录曲名、条目编号及对应关系，未采集歌词、音频或乐谱。

## 如何查证

每个 TSV 按本站主要企划分类，其他作品和跨企划在 other.tsv。键使用网站的原始歌曲键，保留组合变音符号。编译时同时校验站内歌名和企划，不靠曲目在数组中的位置匹配。第 4 列 zh 表示中文用名，loan 表示可对应的外来词，en 表示拉丁字母别称，fan 表示通称。这些来源均未标记为官方译名。

- 第 6 列为企划代码时，来源见 [sources.json](sources.json)。在导航中找到第 7 列原文，链接指向第 8 列的名称。即使目标条目尚未创建，只要导航中明确列有该对应关系，仍可用作社区检索别名。以导航本身作为证据。每个导航保存了审校时的版本号 oldid。
- 第 6 列以 @ 开头时，数字为 MediaWiki 页面编号。第 8 列为对应的歌曲条目，第 5 列来自该页标题或指向该页的重定向。例如[最后女演员的标题及重定向](https://zh.moegirl.org.cn/api.php?action=query&format=json&pageids=314036&prop=redirects)。删去为区别其他作品而附加的括号说明，保留实际曲名中的副标题。
- 候选先按日文原题找出所有可能条目，再核对版本、企划、专辑或演唱者。两个企划都有《メッセージ》，两条记录分别保留各自导航给出的 Message。《Love Letter》和《ラブレター》也沿用各自的歌曲键。仅有同名重定向、没有相符作品信息时留空，例如不能用同名 VOCALOID 作品为茱莉亚的《プラリネ》作证。
- [excluded.json](excluded.json) 保留未采纳的对应关系和原因，包括去掉 Remix 副标题后指向母曲、歌曲链接指向活动页、仅有重音变化等。新出现的同名条目仍须复核。

## 日常更新

先从现版导出 catalog.json。以下命令在站点根目录执行，review 是站点外的工作目录。

```sh
node tools/song_catalog.cjs "$review/catalog.json"
python3 tools/zh_titles/scan.py --catalog "$review/catalog.json" --review "$review" --refresh
python3 tools/alias_chinese.py --catalog "$review/catalog.json" --out "$review/chinese.json"
```

第二条命令只取曲目导航、页面标题和重定向元数据，未带 --refresh 时重用 zh-sources.json。查看 zh-review.json 中的 changed、removed、candidates 和 excluded。依次核对版本变化、失效证据、候选映射和保留的例外。只将有依据的对应关系写入 TSV。扫描不会自动覆盖对照表，新歌缺少中文用名时还需查看总表的 unmapped.json。第三条为离线构建步骤，不依赖在线服务。打包后再做全库别名反查及同名回归。
