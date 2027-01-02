# V2.6.5 人物与历任声优核查

以 V2.6.4 的稳定编号为准。主资料截止日仍为 2026-12-30。声优交接按公告日期、作品和实际署名分别记录。旧唱片重发、游戏替换语音、配音演员改名、同一演员配多个角色，均不能直接推断一次新的演唱。

## 核对范围

逐项扫描 346 位偶像、34 位剧中工作人员与 66 位相关角色，另以 [iM@S DB 角色声优表](https://imas-db.jp/misc/cv.html) 的分企划、起止标注查交接候选。实人创作者与机构没有角色配音身份。网页省略字段和主名鉴未收录的配角继续保留空值。

| 入口 | 偶像档案 | 有 CV 字段值 | 本轮有据的不同人交接 |
| --- | ---: | ---: | --- |
| 765 本家 | 13 | 13 | 萩原雪步 |
| 灰姑娘 | 190 | 99 | 另有四位训练师，计入工作人员 |
| 百万现场 | 39 | 39 | 两个署名变化，均为同一人改名 |
| SideM | 49 | 49 | 九十九一希、姬野花音 |
| 闪耀色彩 | 28 | 28 | 三峰结华 |
| 学园 | 18 | 18 | 未见需补录的交接 |
| DS | 2 | 2 | 秋月凉沿用 SideM 的同一 ID，赛内莉亚计入相关角色 |
| vα-liv | 3 | 0 | 按原有直播身份保留 |
| 对手、星耀季节 | 3 + 1 | 3 + 1 | 未见需补录的交接 |

工作人员和相关角色分别有 33 和 36 条 CV 值。12 份档案增加说明，其中 8 份有换人、4 份仅改名，雪步另有前任改名。全站检索可按历史名字回到角色，歌曲和演出查询只把有依据的同人异名互通。历史名字置于 `js/directory.js` 的 `AtlasCast` 中，主 CV 留在人物资料。增加交接时检查 `names`、`label`、`aliases` 和详情来源。只有同一人的两个名字才进 `aliases`。

## 角色换人

| 编号与范围 | 旧署名、接任者与时间 | 依据与保留范围 |
| --- | --- | --- |
| 10008 萩原雪步 | 落合祐里香后改名長谷優里奈，2010-07-04 宣布浅倉杏美接任，7 月 9 日起启用新声音 | [哥伦比亚改名说明](https://columbia.jp/idolmaster/2009/news/100226.html)、[官方交接与首批语音](https://ameblo.jp/project-imas/entry-10581781180.html)、[长谷本人留言](https://dengekionline.com/elem/000/000/275/275837/index-4.html)。本人希望投入更多时间学习配音，与制作方商定交接。保留 [MASTERPIECE 01](https://columbia.jp/prod-info/COCX-33355/) 和 [BEST OF 765+876](https://columbia.jp/idolmaster/2009/COCX-36190.html) 的两种前任署名。 |
| 40032 九十九一希 | 徳武竜也 → 比留間俊哉 | [2019-12-03 说明](https://idolmaster.jp/blog/?p=74306)因前任结束声优工作宣布换人，[2020-01-28 公布后任](https://idolmaster.jp/blog/?p=77554)及游戏语音分批替换安排。 |
| 40039 姬野花音 | 村瀬歩 → 伊能幸輝 | [2026-08-18 所属事务所说明](https://www.nikkansports.com/m/entertainment/news/amp/202608180000691.html)称双方商定告别角色。[2026-08-28 试音结果与适用范围](https://www.oricon.co.jp/news/2476738/full/)明确保留 MONTHLY THEME SONG 10 もふもふえん、11th STAGE 部分声音的前任署名。部分录音不等于本人登台。 |
| 50021 三峰结华 | 成海瑠奈 → 希水しお | [2021-12-29 官方说明](https://idolmaster-official.jp/news/01_3134.html)因前任退出演艺圈宣布换人。[2022-01-18 官方公布后任](https://idolmaster-official.jp/news/01_3231.html)、[同期报道](https://game.watch.impress.co.jp/docs/news/1381321.html)。2022 年 4 月起分批替换限于 enza 游戏内语音与歌曲。 |
| master、veteran、trainer、rookie | 藤村歩 → 佐倉綾音 | [2022-11-28《星光舞台》报道](https://www.inside-games.jp/article/2022/11/28/142133.html)分别说明四种训练师的变更范围。藤村步自 2019 年 4 月暂停活动，原语音沿用。保留旧 `cvAlt`，不追溯改写 2015 年动画。 |

## 改名与特殊署名

| 编号 | 同人署名 | 依据 |
| --- | --- | --- |
| 30013 茱莉亚 | 寺川愛美 → 愛美 | [2013 年 LACA-15316](https://lantis.jp/imas/release_LACA-15316.html)沿用旧名。[CDJournal](https://artist.cdjournal.com/a/aimi/913585)记载 2013 年统一声优与歌手名义。 |
| 30028 马场木实 | 高橋未奈美 → 髙橋ミナミ | [LACA-15438](https://www.lantis.jp/imas/release_LACA-15438.html)、[2020 年 12 月本人消息转载](https://otakomu.jp/archives/25086456.html)、[Tower Records 人物资料](https://cdfront.tower.jp/artist/info/2165771)。保留「髙」原字。 |
| wwg 内匠P | 内匠靖明 → たくみ靖明 | [俳协 2025-03-10 公告](https://haikyo.co.jp/news/index.php?ActorID=&page=13)。与同姓读音梗分别处理。 |
| cineria 赛内莉亚 | ゆりん → ユリン千晶 | [2021-04-01 改名记录](https://thetv.jp/person/2000065724/)、[青二现名资料](https://www.aoni.co.jp/search/yurin-chiaki.html)、[2026-02-22 朗读剧](https://imas-db.jp/song/event/idolmaster_876pro_fes_day2.html)。主 CV 改为现名，保留旧广播剧署名、同一 guest -18 与旧名检索。 |

[《XENOGLOSSIA》](https://www.sunrise-inc.co.jp/idolmaster/outline/)采用另设世界观和[独立阵容](https://www.sunrise-inc.co.jp/idolmaster/chara/)，避免把另作同名人物当作 765 交接。高木顺一朗与顺二朗是两名角色。双海姐妹合并出演 -1 及茅原实里同场涉及两个角色的 -36 仍按原条目处理。临时休演、活动代班和没有注明演员的旧录音未据此改写。声优在系列之外使用的其他名字未作生平名录收集。

## 人物勘误

- 70002 的「视频里没有歌声」原把后辈写成「仙人掌花」。[4Gamer 序章](https://www.4gamer.net/games/092/G009237/20090917014/)明确写サイネリア及「クイーン」。改为赛内莉亚（サイネリア），正文可进入既有 cineria 档案，原出处保留。错译不进别名。
- 70007 与 kuroi 的原双向关系、诗花原手记均保留，在两个方向及手记增补剧透折叠。[剧情回顾](https://note.com/takokichip/n/n022dd8bcb0f3)仍为资料依据。
- `jobs` 按机构覆盖职衔，旧 `job` 继续支持旧筛选。黑井在[极月学园](https://www.famitsu.com/article/202412/27410)标理事长，在[961](https://961pro.jp/)标社长，个人页并列。补充[十王邦夫](https://gakuen.idolmaster-official.jp/idol/kunio/)的学园长及[美城、今西](https://imas-cinderella.com/character/)的职衔。多机构缺具体职衔时显示相关人员。
- 混用字形「冲縄县」「鹿児岛县」改为「冲绳县」「鹿儿岛县」，神戸改为神户。`placeJa` 保留对应页面的出身地原文。核对 [10003](https://millionlive-theaterdays.idolmaster-official.jp/idol/hibiki/)、[20071](https://cinderellagirls.idolmaster-official.jp/idol/kiyomi/)、[20095](https://cinderellagirls.idolmaster-official.jp/idol/shiori/)、[20185](https://cinderellagirls.idolmaster-official.jp/idol/yoshino/)、[20188](https://cinderellagirls.idolmaster-official.jp/idol/tomoka/)、[20075](https://cinderellagirls.idolmaster-official.jp/idol/momoka/)。灰姑娘官网省略县名后缀，同步保留加「県」的检索写法。
- 人物页「代表歌曲」直接显示个人曲、独唱录音等原分类。独唱重混等发行类型单列 Solo 版。合并署名和仅有关联的歌曲保持原有分支。

## 个人历程

使用现有 `people` 和 `group`，不新增同日重复新闻。23 条事件补入 101 个直接关联，另为 Straylight 成员公开的 h20190322 补组合键。每个编号对应 [guide-data.js](../../data/guide-data.js) 里的日期、标题、原始出处和名单。

| 事件 | 关联范围 |
| --- | --- |
| [h20200323](https://idolmaster.jp/blog/?m=20200323)、[h20210321](https://idolmaster-official.jp/news/01_1320.html)、[h20230723](https://prtimes.jp/main/html/rd/p/000000909.000051316.html) | noctchill 四人、SHHis 二人、CoMETIK 三人。核对公布时组合及成员。 |
| h20161026、h20170930、h20190310、h20220810、h20250322、h20251110 | Legenders 首张组合盘、Jupiter 序章、Straylight 标志与形象预告、ALSTROEMERIA 组合盘、vα-liv 首场专场、I’m a Cutie Finder 初次公开。Straylight 保留 3 月 10 日预告和 22 日歌声公开的区别。 |
| h20050928、h20060409、h20060531、h20100512、h20130410、h20160518、h20181128、h20210218、h20220413、h20240516b | 按原文聚焦的主打曲、主持、具体版本或合作阵容。九人版不扩为所有附录演唱者，十二人版与后来的四人 Live 分开。 |
| h20170629、h20241226、h20250330、h20260327 | 剧场时光新增两人、N.I.A 极月四人、当场第 13 曲四人、OVA 主线三人。 |

同场其他歌曲、仅作背景比较、全企划新闻里举例提及的角色未依字符串批量加入。跨日期登台名单继续以逐场记录为准。

## 复查

`node tools/cv265.cjs 320 390 768 1440` 支持用 `SITE` 指向离线 HTML。逐项核查 446 份角色资料，检查 12 份折叠、外链、新旧名字、历程反查、双向剧透、职务、原文地名、简繁和触屏。V2.6.5 资料中另有 187 个逐场显式 CV 键值（排除 -1、-36 单独核对）和 5,378 次可解析的唱片 CV 字样。脚本检查它们与名录的对应，统计的是出现次数。缺署名时仍须按场次和版本补查，不能用名录倒推。另执行 `node tools/calendar/check.cjs`、`node tools/profile23.cjs 390` 与 `node tools/directory251.cjs 320 390 768 1440`。
