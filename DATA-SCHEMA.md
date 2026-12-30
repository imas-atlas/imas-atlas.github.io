# 数据字段与引用

网页直接读取静态 JS，核心数据保持 JSON 兼容。所有显示计数按去重后的实际数据计算。`tools/registry.json` 固定发布过的编号，`UPDATE-STATUS.json` 保存核对日期、最近收录日期、分企划人数、文件摘要。`release.js` 从快照生成。私有缓存不进入网页。

| 文件 | 稳定标识与约定 |
| --- | --- |
| catalog.js | 偶像 `i` 只分配一次，`b` 为图鉴主入口。跨企划用关系和作品成员复用同一 ID。例为秋月凉。组合 `uid` 从 0 连续追加，排序不能改变旧链接。`members` 只填已确认成员，`guests` 另列。 |
| people-data.js | `staff`、`other`、`real`、`org` 使用各自固定字符串 ID。现实人员与角色不合并。`roster` 依作品或时期列阵容。`related` 保存带描述的指向。 |
| guide-data.js | `nodes`、`terms`、`events`。历史 `id` 首次按 h 加日期加可选后缀分配，此后固定。`date` 为 ISO 日期。`brands` 参与索引，`lineup` 实际出演，`guests` 特邀，`songBrands` 仅歌曲关联。`showLinks` 列多日场次，`extra` 为补充出处，`people` 只列事件直接关联角色。 |
| stories.js | `ids`、`kind`、`title`、`body`、`source`、`url`、`spoiler`。官方资料、剧情、社区说法与声优互动分别记录。 |
| archive.js | `shows[].id` 固定，`g` 合并系列，`d` 按场次，`cast` 整场出演，`tracks` 按原始曲序列实际演唱。`external` 按曲序列外部共同出演，人数确认后才写 `externalCount`。 |
| discs1.js 等 | `albums` 和 `tracks` 使用追加式位置编号。按数字顺序加载分卷。曲目保留标准曲名、原版标题、来源编号、曲序、企划、版本、歌手、外部署名与印刷署名。同名歌曲按作品核查。 |
| creators-data.js 与 credits.js | 作者、印刷署名与证据网址按原顺序追加。每条版本分别保存角色阵容对应的发行索引、作词、作曲、编曲、Remix、其他署名与证据。未知字段留空或沿用 -1。合并作者须有证据。 |
| gallery-data.js 与 art-sources.json | `key` 对应 assets/art 下的 WebP。`size` 是完整宽高，`box` 是预览的可见区域，依次为左、上、宽、高。`previewOnly` 局部预览必须另配完整原图。图片出处可为官方原始文件或可确认的媒体发布资料。 |
| bounds.js | 按 key 记录完整非透明范围，顺序为左、上、宽、高。透明度只要非零就计入。无留白时省略。由 tools/check_gallery.py 根据实际图像构建，不能用卡片预览 box 代替。 |
| marks.js 与 signs*.js | 企划、机构、组合分别按企划代码、机构键和组合原名绑定。签名按人物 ID 追加。签名来自作品原图的，记录对应作品版本。 |

### 历史与链接

人物链接沿用 #idols/企划/view/编号，附加的 look 以 0 为第一张，tab 为资料分类。已发布的立绘顺序应保持稳定。歌曲的 rec 和 v 指向已发布的发行记录编号，stage 指定公演和曲序。勿重排既有编号。公开链接与本机的 history.state 分开测试，需另开标签页确认。

双海姐妹沿用两个独立档案 10009、10010。曲目和演出中的 -1 表示原记录未拆分的合并署名。保留原始资料，不推断成双人合唱，不把 -1 传给人物卡片或关系图。

### 容易出错的状态

- `state` 可设为 wait、announced、play、stream、guest。学园角色的 `campus` 指向所属学校，`playableFrom` 记录已开放日期。身份变化须核对原作时间点，不自动改写过去的组织与阵容。
- `upcoming` 各项有 dates、title、url。演前公告和实际演出分开，延期、取消、缺席或追加均保留依据。
- 图鉴人数按主入口计数。作品页、同声优、Live、歌曲、关系等筛选的结果可以重叠。
- 仅保留歌词和录音之外的歌曲元数据、人员署名及合法站外资料链接。
