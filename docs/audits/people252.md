# V2.5.2 人物与图片复核

本轮于 2027 年 1 月 1 日复核。资料截止日按全站记录执行。档案以角色 ID 计数，跨企划角色只计一次。以下分开记录本地全量检查、外部名录比对和原始画面抽查。

## 补图和纠偏

原待办点出的 6 人只是重点。以剧中工作人员和其他角色的 `art` 字段统计，更新前共 57 人没有独立配图。此次补入 3 人，目前工作人员 29/34、其他角色 17/66 有图，合计仍缺 54 人。现实制作团队、机构和偶像分开计算。

| 角色 | 采用的证据 | 画面边界 |
| --- | --- | --- |
| 日高舞 | [4Gamer 爱篇报道](https://www.4gamer.net/games/092/G009237/20090630056/)的[第 13 幅](https://www.4gamer.net/games/092/G009237/20090630056/SS/013.jpg)与[第 14 幅](https://www.4gamer.net/games/092/G009237/20090630056/SS/014.jpg)可交叉辨认母女和发言人 | 采用第 13 幅。上屏是日高舞，下屏是日高爱。详情和查看器保留 256 × 384 双屏 |
| 仓藏 | [ASOBI STORE · 我那霸响生日纪念玩偶](https://shop.asobistore.jp/products/detail/152987-00-00-00) | 官方周边实物图，500 × 500 |
| 喵子 | [ASOBI STORE · SideM 联动挂件](https://shop.asobistore.jp/products/detail/235917-nkojxsm_07-00-00) | 官方周边图，500 × 500，保留联动造型和物品外框 |

三张媒体原图均按原尺寸转存无损 WebP。可选的 `thumbFocus` 为两个数值组成的数组，依次为缩略图纵向定位百分比和缩放倍率。只在小卡及头像调整取景，详情与查看器继续取完整画布。未用生成图、补画或抹去原有文字。对照更新前的源表逐字段检查，原有文字、关联、出处和图片均保留。

原重点名单另五位继续保留文字。青木丽核对了[动画人物表](https://imas-cinderella.com/character/)及[游戏说明](https://cinderella-sl-stage.idolmaster-official.jp/advice/)，未将训练券、其他姐妹或训练师通称当成个人像。武田苍一未能从已查看的 [DS 报道](https://www.4gamer.net/games/092/G009237/20090917014/)确认单人画面。[豆丸同名服装](https://campaign-shinycolors-song-for-prism.idolmaster-official.jp/283prostyle/collection/kaho-mamemaru/)主体是小宫果穗，[食碗](https://shop.asobistore.jp/products/detail/179692-00-00-00)仅有小图案，增补出处和物品说明。逐张查看[《Episode of Jupiter》](https://imas-sidem.com/story/00/)和[灰姑娘第 1 集](https://imas-cinderella.com/story/01.html)公开剧照，未能分别确认善泽充昭、花子的清晰头像。

[TBS 第 7 集](https://www.tbs.co.jp/anime/idolmaster-anime/story/story07.html)的[高槻家合影](https://www.tbs.co.jp/anime/idolmaster-anime/story/images/story07/03.jpg)只有 160 × 90，五位弟妹档案都附图源链接，避免拿整张照片作为每个人的头像。[动画第 10 集](https://www.idolmaster-anime.jp/tv/yokoku/ep10.html)给出新干少女的参赛背景，三名成员均补上该出处。其他无图条目可按两个分类中缺少 `art` 的记录复查。

## 偶像原图与签名

| 主企划 | 偶像 | 可打开的画面 | 有多个版本的人数 | 独立签名 | 缺签名 | 已确认生日 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 765 AS | 13 | 39 | 13 | 13 | 0 | 13 |
| 灰姑娘女孩 | 190 | 570 | 190 | 190 | 0 | 190 |
| 百万现场 | 39 | 84 | 39 | 6 | 33 | 39 |
| SideM | 49 | 70 | 20 | 0 | 49 | 49 |
| 闪耀色彩 | 28 | 167 | 28 | 28 | 0 | 28 |
| 学园 | 18 | 46 | 14 | 0 | 18 | 14 |
| Dearly Stars | 2 | 2 | 0 | 0 | 2 | 2 |
| vα-liv | 3 | 9 | 3 | 0 | 3 | 3 |
| 961 相关 | 3 | 5 | 2 | 0 | 3 | 2 |
| 星耀季节 | 1 | 1 | 0 | 1 | 0 | 1 |
| 合计 | 346 | 993 | 309 | 238 | 108 | 341 |

本地按角色关联原画清单、独立签名和生日表。四份仅供预览的介绍卡缩图不计入可打开画面。全部 238 份独立签名均可解码，图像非空、尺寸与记录相符。加上剧中工作人员和其他角色的 47 个画面条目，画廊检查共 1,040 条、1,038 份不同文件，940 份含透明边界。单人全身立绘、膝上像、游戏截图、介绍卡和周边各有适用版本，数量不代表拥有全身图的人数。

外部按日文名与页面标题核对缺签名者中的 104 位，查看页面图片引用中有无独立签名资源。覆盖 [SideM](https://idolmaster-official.jp/sidem/idol/) 49 位、[剧场时光](https://millionlive-theaterdays.idolmaster-official.jp/idol/) 33 位、[初星学园](https://gakuen.idolmaster-official.jp/idol/) 14 位、[vα-liv](https://idolmaster-official.jp/va-liv/) 3 位及[官方名鉴](https://idollist.idolmaster-official.jp/) 5 位（876 直属和 961 相关）。学园花海咲季使用人物栏目首页。SideM 页面资料中的 `sign` 表示星座。另四位核对[极月人物介绍](https://www.famitsu.com/article/202412/27398)的原卡。未发现可直接分离并逐人确认的新增签名。此结论只涵盖本批公开网页与介绍卡，未穷尽动态素材、所有出版物和游戏活动。

## 生日、机构与展示

- 本地 446 名角色分为已确认 362 人和待核 84 人，互斥且无缺漏。已确认包括偶像 341、工作人员 12、其他角色 9，分布在 238 个日期。将 [iM@S DB 生日表](https://calendar.imas-db.jp/birthdays.html)的角色项与站内姓名核对，排除声优项。357 人可按规范化姓名匹配，另按四姐妹的训练师称号和「サイネリア (鈴木彩音)」匹配 5 人，日期均一致。
- 待核 5 名偶像、22 名职员、57 名其他角色，以日文名和已收别名对照该表。仅玲音有同名日期 8 月 22 日，[961 官网](https://961pro.jp/)仍标注生日不明，保留待核。极月四人的介绍未给出月日。未获确认者保持空缺，未以声优生日、年级、登台日或家人生日推算。
- [极月学园资料](https://www.4gamer.net/games/778/G077853/20241213107/)可确认学校及所属。人物制服上的小徽记不足以还原清晰校徽。[学园官方介绍](https://gakuen.idolmaster-official.jp/introduction/)、[创立背景访谈](https://www.famitsu.com/article/202411/24255)和[社长发布资料](https://www.famitsu.com/article/202510/56523)未提供可确认的 100 事务所独立标志。保留原有 7 份机构标识和两处文字，不借用其他机构标志。
- 用 Chromium 模拟 1440 × 900、390 × 844、844 × 390、768 × 1024 的视口，逐一打开新增三位角色的小卡、档案和大图，检查图片解码、完整尺寸、取景及横向溢出。核查范围不包含实机和所有外链的永久可用性。
