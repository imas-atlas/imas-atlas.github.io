# 站点与社群维护记录

[V2.6.2 逐项核查](../docs/audits/links-2.6.2.md)沿用下述提醒与收藏规则。现有 199 条出处中，65 条仅供核实，含返回 404 的历史地区公告。

2027 年 1 月 1 日核对了 [V2.5.0 的目录](https://github.com/imas-atlas/imas-atlas.github.io/blob/df4d081326043e3a549c77c7b7a6d490f9c3a634/links/data.js) 中全部 107 个目录、348 个入口的名称、简介、分类和提示。对可能需要提醒的入口另查公开版规、置顶或文章列表。登录限制、邀请状态和地区可用性仍以外站为准。

## 提醒适用范围

按具体入口判断。版规明确允许集中争议话题，或站点以收集这类话题为主要内容时，设置 `notice: true`。页面仅在该条目上显示「⚠ 内容提醒」。匿名、同人投稿、角色玩笑、剧情剧透、需要登录或个别帖子有负面评价，都不足以给同平台的其他入口加提示。

| 保留提示的入口 | 依据 |
| --- | --- |
| 团结紫吧 | [吧内说明](https://tieba.baidu.com/p/10775421703)明确说明讨论范围宽，并提醒读者自行辨别反串及引战帖。 |
| 5ch 偶像大师板 | [板规](https://itest.5ch.io/subback/idolmaster)允许设立针对角色的反对专串。此处指向包含这些专串的整板列表。 |
| したらば アイマス愚痴スレ避難所 | [板头说明](https://jbbs.shitaraba.net/internet/25172/)将本站定位为专门的吐槽板。 |
| 本田未央ちゃん応援まとめ速報 | [文章列表](https://nokuo.blog.jp/)持续汇编运营争议及针对玩家、声优的批评。 |

## 收窄提示的依据

- [Komica 偶像大師分类](https://gaia.komica1.org/00b/pixmicat.php?c=%E5%81%B6%E5%83%8F%E5%A4%A7%E5%B8%AB&load=mod_threadlist&mode=module)收录系列主题讨论。[アイマスBBS](https://imasbbs.com/)也有禁止煽动及中伤的规则。匿名本身不足以判断内容性质。
- DC Inside 逐板判断。参见[综合板](https://gall.dcinside.com/board/view/?id=idolmaster_new1&no=1&page=1)、[本家](https://gall.dcinside.com/mgallery/board/view/?id=765pro&no=940027&page=1)、[星光舞台](https://gall.dcinside.com/mgallery/board/view/?id=starlightstage&no=4858&page=1)、[闪耀色彩](https://gall.dcinside.com/mgallery/board/view/?id=shinycolors&no=1946463&page=1)、[学园](https://gall.dcinside.com/mgallery/board/view/?id=gakumas&no=146471&page=1)及[声优板](https://gall.dcinside.com/mgallery/board/view/?id=theardaysvat&no=286654&page=1)。有的板块明确限制引战。剧情索引、攻略和置顶不会因所在平台自动继承提示。
- [theqoo](https://theqoo.net/idolmaster)、[それからの出来事()](https://sorekarano.blog.jp/)、[もばます！](https://imas-cg.net/)、[シンデレラ速報](https://cinderellagirls.jp/)有日常话题、资讯与玩家讨论。网络梗词典、影像索引、支部记录、同人展日程也按所链接页面的用途介绍。

## 资料和收藏兼容

V2.5.1 时，348 个主入口的 ID 及原有 199 个 `source_url` 均保留。64 条仅供核对的出处标为 `referenceOnly`，包括个别讨论串、频道编号以及特定角色的梗条目。原有攻略、分类目录、活动公告等实用导航继续展示。纯汉字日文原名可标记 `labelLang: "ja"` 保留原字。若将来改变站点名称或调整示例，无需更改 ID。

贴吧五个入口均显示吧名并直达相应主页。偶像大师吧、偶像大师灰姑娘女孩星光舞台吧、偶像大师闪耀色彩吧从精品区迁移，`original_url` 保存旧地址用于计算原 ID。再次换址时沿用初始值。

`node tools/directory_links.cjs` 在桌面、手机及横屏视窗检查标签、链接、筛选、收藏、全量备份导入导出和回到主站的流程。可通过 `SITE` 指定已发布站点根地址，用 `SHOTS` 保存截图。
