# V2.5.1 歌曲、组合与演出署名核查

以发行方、活动主办方和逐曲歌单为依据。区分组合名义、同阵容录音、部分成员演唱、现场翻唱及非演唱出演。未找到全员演唱资料时保留组合和成员档案。作品数与可选版本数分开计算。

## 发行和演唱阵容

- 31 条原有记录保留原行号、唱片代码、曲序、版本、歌手及出处，企划由 as 更正为 cg。逐行复核范围为 2151–2153、2259–2273、2280–2283、2313–2317、2322–2325。依据见 [346Pro IDOL selection 1–4 厂牌资料](https://columbia.jp/idolmaster/imasnews/151211.html)、[SACX-1034](https://imas-db.jp/song/cd/410.html) 和 [GES-15138](https://imas-db.jp/song/cd/433.html)。
- 增补动画特典 346Pro IDOL selection 第 4、5 辑共八个版本。唱片 2553、2554 和曲目行 11089–11096 均从末尾追加。第 5 辑按[动画官网](https://imas-cinderella.com/package/09.html)及[唱片目录](https://imas-db.jp/song/cd/446.html)核对，第 4 辑见[唱片目录](https://imas-db.jp/song/cd/421.html)。六条改编版创作署名单列，另对照[系列分曲署名](https://music765plus.com/346Pro_IDOL_selection_%E3%82%B7%E3%83%AA%E3%83%BC%E3%82%BA)。印刷签名与来源网址只追加。
- 五辑首曲 Nocturne、shabon song、あいくるしい、Lunatic Show、Flip Flop 均区分双人首发和后续五人版，五项首发证据写入 data/origins.js。同步校正四首歌的检索企划，保留所有歌曲键、标题别名和历史分享编号。
- 58 条版本只列整体署名，包括 42 条游戏固定阵容记录、11 条改编和 5 条 CD。保留原文，暂不按组合拆分到个人。五个人物入口保留不同阵容的版本选择。

## 组合与人物

- 对照上版 104 个未设代表曲的分组。初星学园学生会补《SEARCH RIGHT》，见[主办方说明](https://www.atpress.ne.jp/news/2686301)、[数字版](https://gakuen-label.idolmaster-official.jp/discography/wmrq_vl1lgj)和[现场版曲序](https://gakuen-label.idolmaster-official.jp/discography/hapfxhb3mtfj)。トロピカル☆スターズ补《Orange Sapphire》，见[活动](https://cinderella-library.idolmaster-official.jp/history/detail/?p=20151120_2)、[游戏阵容](https://gamerch.com/imascg-slstage-wiki/519255)和[唱片署名](https://columbia.jp/idolmaster/cinderella/COCX-38252.html)。同一唱片第七曲属于共通曲。
- 共 22 组补充版本说明，含上述两组。data/catalog.js 的 groups[].musicLinks.versions 指向实际录音行，stages 使用公演编号和本场唯一的印刷曲序。相关录音与舞台均保留实际演唱者，列表不会向个人添加演唱署名。其余 102 组未设代表曲，涵盖零散同阵容、部分成员、学校分组和未见全组署名等情形。
- 以[唱片公司 2026 年 11 月 27 日的公告](https://columbia.jp/idolmaster/imasnews/261127.html)为准，七位相关人物均补个人专辑计划。预告不计入已发行曲目。原先缺少演唱记录的 88 位与本轮更正支援身份的 7 位均保留人物档案和可核实的出演信息，目前 91 位灰姑娘女孩、4 位学园偶像大师角色没有个人歌曲记录。

## 非演唱出演

- [Pop’n ToyBox!! 官方分工](https://idolmaster-official.jp/live_event/cg_ptb/)、[逐曲资料](https://imas-db.jp/song/event/cinderella_cg_ptb.html)及[现场报道](https://www.gamer.ne.jp/news/202608180030/)共同核对六场 48 个曲序。126 人次转为非演唱身份，其中 94 人次是七位支援成员，另有兼任支援的其他出演者、体操指导和体操表演。保留全部原有曲序和出演者的可查入口。夜场按官网排除明确缺席的六位角色，池袋晶叶保留影像出演。昼场单列主持支援。
- ブルーナポレオン对照 [2017 年歌单](https://cinderella-library.idolmaster-official.jp/history/detail/?p=20170813_1)、[2022 年歌单](https://cinderella-library.idolmaster-official.jp/history/detail/?p=20220402_1)和[现场报道](https://www.gamer.ne.jp/news/202204030002/)。2022 年《咲いてJewel》四位声优合唱，另列松本沙理奈的屏幕出演。
- data/archive.js 的 shows[].roles 表示场次分工，parts 以场内唯一印刷曲序列出该节目非演唱者，visual 记录曲中的影像出演。上述身份不写入演唱者数组。个人 Live、单场歌单、歌曲舞台、场内查找和认人模式可查分工，合唱检索只计算可确认演唱者。场内编号重复时不可用该编号指向分工。

## 验证

在站点根目录运行下列命令。外部 Chromium 可通过 CHROMIUM 指定。

```sh
python3 tools/audit_versions.py
node tools/version_links.cjs
node tools/music251.cjs 320 390 1440
node tools/profile23.cjs 390 1440
node tools/calendar/check.cjs
node tools/shows/check.cjs
python3 tools/maintain_titles.py ../title-review
```
