# 角色生日复核 · 2026-12-30

本批核对偶像名录 346 条、剧中工作人员 34 条、其他角色 66 条。在 238 个不同月日确认 362 人的生日，其中偶像 341 人、工作人员 12 人、其他角色 9 人。声优和现实制作人不在范围内。

## 证据和边界

- 用日文姓名和站内 ID 对照项目留存的 339 页[官方名鉴](https://idollist.idolmaster-official.jp/)与 3 页 [vα-liv 官方资料](https://idolmaster-official.jp/va-liv/)，其中 341 页可读出月日。逐人对照 [iM@S DB 生日表](https://calendar.imas-db.jp/birthdays.html)均相符。灰姑娘 190 人另核对[游戏卡库生日表](https://imas.gamedbs.jp/cg/idol/birthday)，无日期冲突。
- 按名录主企划计，765 AS 13、灰姑娘 190、百万 39、SideM 49、闪耀色彩 28、学园 14、876 直属条目 2、vα-liv 3、961 相关 2、《星耀季节》1。秋月凉跨企划只计一次。双海姐妹（5 月 22 日）和苍井兄弟（7 月 7 日）分别保留两人。
- [阿斯兰](https://idollist.idolmaster-official.jp/search/detail/40007)保留原设定纪年，按 [SideM 生日表](https://nijimen.kusuguru.co.jp/articles/581292)取 10 月 9 日。[皮埃尔](https://idollist.idolmaster-official.jp/search/detail/40038)假名日期对应 8 月 1 日。两者的名鉴原文见 `baseline.json` 的 `raw`。
- 21 位剧中工作人员和相关角色按日文姓名或[训练师称号](https://w.atwiki.jp/aniwotawiki/pages/3337.html)对照 iM@S DB，逐条另附角色资料、官号转载或专题来源。两位高木社长都在 7 月 6 日。SideM 六名候选人沿用其他角色分类。
- [961 官网](https://961pro.jp/)将玲音生日标为不明，未采用第三方的 8 月 22 日。[贺阳燐羽](https://www.famitsu.com/article/202412/27398)及[蓝井抚子、白草四音、白草月花](https://www.4gamer.net/games/778/G077853/20241213107/)缺乏确切日期。另有 22 位工作人员、57 位其他角色未获足够证据。未确认清单仅指本批核查结果。

## 下次复核

`baseline.json` 的 `days` 按 MM-DD 存放角色 ID，数字对应名录，字符串对应工作人员或其他角色。`index` 给出官方名鉴链接模板，`override` 按 ID 指定特例，`unconfirmed` 记录待查 ID。更新时按 ID 比较新增、消失及日期变动，逐一查证后再修订基准。每个 ID 只能出现一次，确认和待查两组应完整覆盖名录。对同日多角色、闰日、无资料日期分别回归。
