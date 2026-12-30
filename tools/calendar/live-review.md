# V2.4 日历的公演核查

2026-12-30 复查站内 494 场，时间从 2006-07-23 至 2026-12-27。原库 253 个活动组，分布在 410 个完整日期。每个日期按活动组收拢后得到 425 条，展开后仍须能逐场打开。计数包含线上节目和放映首日。

## 覆盖范围

- 有 `f` 的 456 场，对照[アイマスDB 活动总表](https://imas-db.jp/song/event/)及其中 348 个对应的分场页。跨日活动按具体场次核对，如 [SideM 2017 巡演七站](https://imas-db.jp/song/event/sidem_greeting_tour_2017.html)。发现分场标题或链接与日程冲突时回查主办方。外站与站内可能同源。
- 其余 38 场对照 `source`、`proof` 和补充报道。早期资料可查 [2011 巡演](https://columbia.jp/idolmaster/news/110701news.html)、[2012 横滨第二天](https://www.famitsu.com/news/201208/04018903.html)。[闪耀色彩上海站](https://www.sina.cn/news/detail/5187889732258424.html)为 2025-07-13 昼夜两场。[灯里愛夏的生日直播](https://www.youtube.com/watch?v=eyzR-qIRNo0)在 2024-06-30，角色生日仍在 07-01。
- 全库 11,187 行歌单的演出人员编号与本场名单交叉检查。企划筛选按当场出演身份，歌曲推荐另看该曲演唱者。此核查范围不涵盖逐首独立考证所有演唱者。

## 日期冲突处理

下表列出核查时外站八个分场页标题与日程冲突的十场。保留站内日期。

| 场次 | 采用日期与来源 |
| --- | --- |
| 灰姑娘 5th 石川两场、大阪第二天 | [2017-05-27、05-28、06-10](https://idolmaster.jp/event/cinderella5th/information.php)。同页确认福冈 07-30，外站目录第二天链接重复指向第一天 |
| 765PRO PRODUCER MEETING 第二天 | [2018-08-05](https://idolmaster.jp/event/765pm2018.php) |
| 百万现场 HPF2 第二天 | [2025-03-30](https://idolmaster-official.jp/live_event/hpf2/) |
| 灰姑娘 星光舞台 10th 东京第二天 | [2025-04-27](https://idolmaster-official.jp/live_event/cg_ss10th/information/tokyo.php) |
| 学园 初阵追加昼夜 | [2025-07-04](https://idolmaster-official.jp/live_event/gkmas_debutlivehajime/information/uijin_addition.php) |
| 学园 标 福冈两场 | [2026-09-05、09-06](https://idolmaster-official.jp/live_event/gkmas_livetour_shirube/information/fukuoka.php) |

## 更新时保留的回归样本

- 玲音以嘉宾身份参加 [2014-10-05](https://news.mynavi.jp/article/20141005-idolmaster/) 和 [2017-01-29](https://webnewtype.com/report/cast/99583.html)。旧编号 `-36` 在这两场归入「其他」。[2017-01-28](https://www.famitsu.com/news/201701/29125805.html) 秋月涼以 876 偶像出演，使用角色 ID `40004` 时需按场区分。
- 765PRO PRODUCER MEETING 2017 最后一首《THE IDOLM@STER》据[第一天逐人曲表](https://www.famitsu.com/news/201701/29125805.html)和[第二天逐人曲表](https://www.famitsu.com/news/201701/29125804.html)，均为 12 位 765PRO 声优与当日偶像嘉宾一人。赤羽根健治在场担任谈话嘉宾，不能因曲表简写「全员」计入第 9 曲演唱者。
- 百万现场 [2020-05-23](https://idolmaster.jp/blog/?p=81754)、[05-24](https://idolmaster.jp/blog/?m=20200524) 为特别直播。[7th Reburn](https://idolmaster-official.jp/live_event/million7th/information/) 实际在 2021-05-22、05-23。灰姑娘 [2022-01-29、01-30 冲绳场](https://idolmaster-official.jp/live_event/cinderella10th/information/okinawa.php?p=show) 保留原活动名，异地无观众播出。
- 异次元歌合战 [2023-12-08 纪念节目](https://www.ijigen-fes.jp/utagassen/special.php) 只有闪耀色彩参加。[12-09、12-10 东京巨蛋两场](https://www.ijigen-fes.jp/utagassen/) 收录灰姑娘、百万现场、闪耀色彩。翻唱本家歌曲不增加本家阵容。同理 [MaiNote 2025](https://imas-db.jp/song/event/mnf2025.html) 保留灰姑娘与百万现场。
- [M@STER EXPO](https://idolmaster-official.jp/live_event/master_expo/area/live.php) 2024-12-14 与 12-15 各收六场，以副题区分。当日收录的 Side P@SSION!!! 在 14 日，MILLION STAGE 在 15 日。不同组的同日活动仍分列，如 [SideM HEARTMAKER](https://idolmaster-official.jp/live_event/sidem_fclive_hm/) 的两种节目。
- [876 PRODUCTION FES.](https://idolmaster-official.jp/news/01_16103) 2026-02-21、22、23 分别一、一、两场。涼在此代表 Dearly Stars。只有 [22 日](https://panora.tokyo/archives/133022) 有兜大吾及九十九一希作为嘉宾，嘉宾名单不推定为歌唱名单。
- [SideM 剧场版](https://idolmaster-official.jp/live_event/sidem_fbfes_wgf/movie/) 仅在 2026-11-20 首映日收录，放映期内不逐日生成公演。新条目遇到取消、延期、补演或仅有公告时，应查举办报告和实际日程再纳入历史。
