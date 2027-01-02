# iM@S Atlas 数据字段与引用

## V2.7.1 关联与素材

作品可用 detail 补充 intro，用 spoiler 存放后续情节。people 保存角色原名，groups 保存组合 uid，songs 存经核实的关联曲。别名只参与检索。分集 groups 用于双向查找，不指代演唱。moments 同场首条仍按 show 识别，后续条目带唯一 id。art 指向主图，收录卷注明 artCaption。icons 按 appStore 和 googlePlay 分设本地键，停服图标另用 archiveIcon 绑定末次核实的平台，保持与日区现行应用隔离。平台记录见[图标登记](../reviews/store-icons.json)。

## V2.7.0 作品和分集

[作品数据](../data/works.js) 将三个数组放在 `window.ATLAS_WORKS`。目录使用 `items`，分集使用 `episodes`。`moments` 以 `show` 绑定场次并保留现场报道，通过 `term` 关联辞典，或通过 `work`、`no` 和 `song` 关联特定集数与实演曲目。作品编号由一位大写字母与三位数字组成，新增记录不占用曾用或待核编号。跨栏目索引由 [js/works-view.js](../js/works-view.js) 派生。录入和复验见 [V1.7](releases/maintenance-v1.7.md)。

| 位置 | 字段及约束 |
| --- | --- |
| 作品身份 | `id` 为固定字符串。`title` 保存原题，`cn` 为中文展示名，`aliases` 为检索名。`brands` 为去重的适用企划列表，`brand` 用全角斜线「／」按原顺序连接。另有媒介 `category`、具体形式 `kind` 和收录范围 `scope`。 |
| 时间与说明 | `year` 配合 `yearBasis` 区分首发、首播、影院先映、地区版或现存记录等口径。日期未定时省略年份，必填说明 `note` 可交代公告年。`status` 标明适用状态，`intro` 概括内容或玩法。 |
| 作品依据与关系 | `sources` 各项保留 `url`、`host`、`type`，类型对应实际运营方或材料性质。`parentId` 指向上级作品，`related` 储存相关作品编号，`eventIds` 引用时间线事件。每条游戏、动画事件只归到一条作品记录。检查上级链循环、相关作品自指和同名误接。 |
| 手游 | `stores` 记录 `region` 和 `checkDate`。按平台核对 `appStore` 与 `appleId`、`googlePlay` 与 `packageId`。编号按字符串保留，地区和核对日不能推定为运营范围和发行日期。 |
| 作品图 | `art` 对应 `assets/works/键.webp` 和[图源表](../reviews/works-art.json)的键。图源表的 `page` 是原页面，`source` 是原图网址，`sha256` 对应实际分发的 WebP 文件。缺图时省略 `art`。 |
| 分集身份 | `work` 引用作品编号，`no` 为该作品采用的集号。二者共同唯一。`title` 是分集原题，`summary` 为中文梗概，`scene` 单列带语境的场面，`sources` 为本集的来源网址数组。逐集页放在首位，另有其他站点的交叉依据。注意与作品层的对象数组区分。 |
| 人物与用曲 | `people` 保留本集主要人物的日文原名。`songs` 各项含 `title`、`use`、`credit`，有版本依据可加 `version`。用途取片头、片尾、插曲、剧中演唱或背景音乐。纯器乐的演唱署名留空，片头与剧中演唱须有署名。同集同用途下不重复登记同一曲名。阵容不能由人物列表反推。 |

`#works`、`#works/V004`、`#works/V004/1` 分别直达目录、作品和分集。目录参数 `q`、`group`、`brand`、`year`、`scope`、`order`、`limit` 表示检索词、媒介组、企划、年份、范围、排序和显示上限。与站点目录 `/links/` 的主题键 `works` 分开。灰姑娘女孩第二季 `V018` 沿用第 14 集开始的连续编号，闪耀色彩第二季 `V073` 从第 1 集起算。不要用数组下标重排集号。

[待核记录](../reviews/works-hold.json)按原编号保留 `reason` 和现有线索。补证后核对相同编号能否转入目录，留存处理依据和变更前后的身份。待核记录不参与站内索引与条数统计。

## V2.6.2 站点与社群

- `topics` 保存五类的稳定键、标题、图标与提示。每条链接有唯一 `topic`、去重的 `also` 数组和可检索的小类 `section`。初始列表按主类排列，筛选可包含兼属，显示条数按入口 ID 去重。来源看 `origin`，官方身份和主题独立。
- 保留 `categories` 与目录 `cat` 的原顺序，仅供旧版 `?cat=1` 至 `?cat=7` 定位。新地址使用 `works`、`media`、`news`、`community`、`events`。同平台分区共用目录 ID，展开控件的目标须包含用途键。
- `aliases` 保存旧称，`tags` 保存经核实的检索词。检索同义词见 [links.js](../links/links.js)。每条 `description` 以一个中文句号结束。迁址兼容规则见下文和[本轮记录](audits/links-2.6.2.md)。

## V2.6.1 歌曲社区检索名

- [逐条记录](../tools/zh_titles/community.json)中的 `key`、`title`、`brand` 必须共同对应曲库键、原题和主企划。`alias` 保留实际写法。`kind` 为 `fan`（社区通称）或 `zhAlt`（社区译名）。`url` 是名称用例，`other` 为空串或佐证地址，`proof` 说明对应依据，`checked` 是逐条核查日。
- 索引只发布类型、用名与直接出处引用。历史统计中的 `byBrand.zh` 包括社区通称，含部分外文缩写和日文用名。分类型数量见 `entries`。同一写法可指向多个键，不能用于合并录音或分配演唱者。见[核查记录](audits/aliases-2.6.1.md)。

## V2.6.0 人物延伸阅读

- `reviews/reading.json` 保存人物与站点的核查状态和依据。`checked` 为本次核查日。`people` 的键沿用 `data/catalog.js` 和 `data/people-data.js` 的人物 ID，按字符串查找。`name` 用于核对身份。核查范围和日期见[专项记录](audits/reading-2.6.0.md)。
- `checks[站点键]` 保存 `status` 与 `evidence`。核实对应的 `verified` 项记录 `url`。`blocked` 表示访问受限，`unknown` 表示依据不足，`ambiguous` 表示仍有歧义。这三种状态均不表示词条不存在。
- `python3 tools/reading.py --write` 生成 `data/reading.js`。前台用 `ATLAS_READING.entries[人物ID][站点键]` 取目标网址，`ATLAS_READING.sites[站点键]` 取显示名与语言。仅写入核实的直达链接。保留路径大小写、必要参数、小节锚点和 `#:~:text=` 文本定位。
- 每位人物都要记录 [CORE 中的五个站点](../tools/reading.py)的核查结果，其余来源按内容补充。新增站点时同步维护 `SITES` 的显示名、语言、允许域名和 [展示分组](../js/reading-panel.js)。
- 已发布网址更改时保留同一站点键，`previous` 填原网址，`reason` 写明更改依据。用 `python3 tools/reading.py --check --base "$base"` 比较上次基准。人物链接独立于 `links/data.js` 的站点目录、旧收藏编号和主资料截止日。核查证据不随页面加载。

## V2.5.2 目录、图像与演唱身份

当前资料在 `data/`，交互脚本在 `js/`。网站加载顺序见[入口](../index.html)，延迟分片与单文件内嵌顺序由 [打包器](../tools/build.py)复核。数据路径迁移不改变 ID 和数组下标。

- `people-data.js` 的可选 `thumbFocus` 数组保存竖向位置百分比和缩放倍率，仅用于缩略图。来源和画布仍按图像键解析。
- `catalog.js` 内 `musicLinks.versions` 保存具体录音的既有下标。成员、同阵容版本和组合名义不能互相替代。`origins.js` 和 `credits.js` 依次提供原唱依据与版本分工。
- `archive.js` 内 `cast`、曲目演唱名单、`visual`、`parts`、`trackNotes` 分别表示公演阵容、演唱、影像、额外分工和对应曲注。单独出现在影像里的角色不因此进入现场演唱统计。逐条更正见[核查索引](audits/README.md)。

## V2.5.1 展示、人物档案与署名

- `imasAtlas.script.v1` 的值为 `hans` 或 `hant`。默认简体，转换仅在本地显示。以原编号、歌曲键和原始字段建立关联，简繁检索不改变资料、网址和收藏。
- `data/genders.js` 以人物 ID 查找角色性别，字段来源在 [profile-genders.tsv](../tools/profile-genders.tsv)。没有依据时显示「—」。禁止根据声优、服装或所属企划推断。
- 分组的 `musicLinks.note` 解释关联依据，`versions` 引用录音行号，`stages` 由场次编号和本场唯一曲序组成。相关录音不自动转为代表曲。
- 场次 `roles` 列场内分工，`parts` 以原曲序列每种非演唱身份对应的角色编号，`visual` 从角色编号指向影像出演曲序。逐曲演唱者仍取原演唱数组，其他分工不计入合唱。见[核查清单](../tools/MUSIC-251.md)。
- 目录条目迁址时用 `original_url` 保留生成旧收藏 ID 的原始网址。`notice` 为布尔值，`referenceOnly` 的资料网址仅供维护核对，`labelLang` 可标明日文原名。

## V2.5.0 外部链接与录音依据

- `links/data.js` 以 `checked` 记录目录整理日。每个平台有唯一主目录，站点与子分区可分别带首页。链接的 `group` 表示分区路径，`projects` 按该链接实际涵盖的企划确认，`origin` 保留主办方、媒体等身份，`notice` 仅针对当前入口。无专属企划的链接可以留空数组。
- 链接 ID 为原始 HTTPS 网址 UTF-8 字节的 SHA-256 前 16 位十六进制。仅存入 `imasAtlas.sites.v1` 和备份可选的 `sites` 数组。原有收藏格式保持兼容。发布时由 `record` 同步 `js/site-pins.js` 中的可用编号。导入只接受已收录编号。换址前先制定旧 ID 迁移方案。
- `data/catalog.js` 的 `tracks` 依次保存标准曲名、录音说明、成员、来源、可选外部署名、可选录音行号。行号、实际阵容、来源和歌名必须相符。组合的 `reference` 可提供第二个发行依据，`crossover` 保存成员 ID 与跨组队伍 uid，`firstRelease` 仅用于按收录的同阵容作品发行日期排序。
- `data/stories.js` 的 `kin` 按成员顺序说明亲属称谓，`unit` 引用组合，`context` 和 `evidence` 说明合作性质。`recordings` 通过品番或来源网址和曲序映射到实际演唱阵容。`fact` 可关联记述同一事实的多篇手记。
- `data/archive.js` 的 `recordings` 用标准曲名对应说明文字和来源链接。`shows[].trackNotes` 仅在场内印刷曲序唯一时按曲序填写。共同录音和同场记录相互独立。指定录音、指定舞台与收藏定位优先于默认对照。

## V2.4.1 站点与本地数据

站点根地址为 `https://imas-atlas.github.io/`。保留原有 `#` 路由、查询参数和资料编号。静态数据中的 `NAVI_*` 全局变量与已有脚本接口继续沿用。版本由 `UPDATE-STATUS.json` 记录，`checkedThrough` 只随资料复核推进。本次迁移日期为 2026-12-31，资料截止日为 2026-12-30。

浏览器的 `localStorage` 按来源隔离。新站使用以下键，无法自动读取旧域名下的内容。

| 键 | 保存内容 |
| --- | --- |
| `imasAtlas.likes.v1` | 收藏的偶像编号。日历据此标记担当生日。 |
| `imasAtlas.library.v1` | 其他五类收藏、最近 40 项浏览记录及记录开关。 |
| `imasAtlas.calendar.zone.v1` | 日历时区。 |
| `imasAtlas.reading.v1` | 旧版阅读偏好，仅保留旧值，不再参与显示或索引。 |
| `imasAtlas.continue.1` | 上次探索的导览路径。 |
| `imasAtlas.live.cues.<场次编号>` | 对应场次的观看计时标记。 |

导出文件 `iMAS-Atlas-收藏.json` 的 `format` 为 `imas-atlas/pins/1`。导入兼容旧版 `imas-navi/pins/1`。两种格式共用下述 `idols` 和 `pins` 字段，均不迁移浏览记录、偏好或计时标记。备份文件上限为 4 MiB，两个数组合计最多 35,000 项。私有备份不进入仓库。

## V2.4 日期与证据

- `js/dayindex.js` 用人物名录中的 `bd` 和 `data/calendar-data.js` 的特殊日期建立月日索引。数字 ID 对应偶像，字符串 ID 对应剧中工作人员或其他角色。补充记录需含 `id`、`md`、`source`、`note`。月日用两位数字 MM-DD。名鉴描述保留原设定，不从年龄推断出生年份。
- `tools/calendar/baseline.json` 保存生日核对表及按类别列出的未确认 ID。全体角色都应落在其中一组。发布快照按类别统计，`registry.json` 保存已知生日，日期修正要逐条复核。
- 场次以当地演出日期 `d` 和 `g` 组合归组。主场次 `show` 应与历史事件同日，`showLinks` 可包括同活动其他日期的场次。跨日时不移动历史记录，按实际日期展示各场次。选定日期和当前日期中较早者决定历史、发行和演出可见范围。
- 选择的日期和企划存在标签页的浏览记录中。时区和担当使用上表的本地数据。详见[日历维护](../tools/calendar/README.md)。

## V2.3 歌曲、公演和收藏

- `data/origins.js` 的每一行依次保存永久录音编号、歌曲名、品番、曲序、完整演唱者编号数组、官网出处、中文依据。无品番时保留空串，使用发行表和原链接核对。前端校验记录身份，再按歌曲键匹配，禁止用歌名覆盖同名作品。`tools/version-review.json` 保存唱片和场次数据摘要，包含原唱证据、阵容及署名。
- `tools/shows/catalog.json` 只补充检索字段。`g` 用于公演归组，`id` 固定到场次，`tracks` 中的印刷曲序可能重复。用于跳转的行位置以零起算，分享时用场次、印刷曲序和重号位置消歧，录音入口另用 `v` 指定唯一版本。现场入口 `via` 与对比选择 `stage` 独立。
- 收藏备份中的 `idols` 为偶像编号数组，`pins` 用组合编号、歌曲键、歌曲键加录音编号、公演编号，或公演编号加曲序与歌曲键及同名同序出现次数。导入按当前目录验证并合并，跳过重复项和未知编号，不执行导入文本。
- `data/ui-index.js` 将标识与签名指向 `assets/ui` 的独立 WebP 文件。用 `tools/site_media.cjs` 对照原始字节并校验首页缩略图摘要。单文件版嵌入完整资料，原画查看器仍读各自的官方版本。

网页直接读取静态 JS，核心数据保持 JSON 兼容。所有显示计数按去重后的实际数据计算。`tools/registry.json` 固定发布过的编号，`UPDATE-STATUS.json` 保存核对日期、最近收录日期、分企划人数、文件摘要。`release.js` 从快照生成。私有缓存不进入网页。

| 文件 | 稳定标识与约定 |
| --- | --- |
| data/catalog.js | 偶像 `i` 只分配一次，`b` 为图鉴主入口。跨企划用关系和作品成员复用同一 ID。例为秋月凉。组合 `uid` 从 0 连续追加，排序不能改变旧链接。`members` 只填已确认成员，`guests` 另列。 |
| data/people-data.js | `staff`、`other`、`real`、`org` 使用各自固定字符串 ID。现实人员与角色不合并。`roster` 依作品或时期列阵容。`related` 保存带描述的指向。 |
| data/guide-data.js | `nodes`、`terms`、`events`。历史 `id` 首次按 h 加日期加可选后缀分配，此后固定。`date` 为 ISO 日期。`brands` 参与索引，`lineup` 实际出演，`guests` 特邀，`songBrands` 仅歌曲关联。`showLinks` 列多日场次，`extra` 为补充出处，`people` 只列事件直接关联角色。 |
| data/stories.js | `ids`、`kind`、`title`、`body`、`source`、`url`、`spoiler`。官方资料、剧情、社区说法与声优互动分别记录。 |
| data/archive.js | `shows[].id` 固定，`g` 合并系列，`d` 按场次，`cast` 整场出演，`tracks` 按原始曲序列实际演唱。`external` 按曲序列外部共同出演，人数确认后才写 `externalCount`。 |
| data/discs1.js 等 | `albums` 和 `tracks` 使用追加式位置编号。按数字顺序加载分卷。曲目保留标准曲名、原版标题、来源编号、曲序、企划、版本、歌手、外部署名与印刷署名。同名歌曲按作品核查。 |
| data/creators-data.js 与 data/credits.js | 作者、印刷署名与证据网址按原顺序追加。每条版本分别保存角色阵容对应的发行索引、作词、作曲、编曲、Remix、其他署名与证据。未知字段留空或沿用 -1。合并作者须有证据。 |
| data/gallery-data.js 与 data/art-sources.json | `key` 对应 assets/art 下的 WebP。`size` 是完整宽高，`box` 是预览的可见区域，依次为左、上、宽、高。`previewOnly` 局部预览必须另配完整原图。图片出处可为官方原始文件或可确认的媒体发布资料。 |
| data/bounds.js | 按 key 记录完整非透明范围，顺序为左、上、宽、高。透明度只要非零就计入。无留白时省略。由 tools/check_gallery.py 根据实际图像构建，不能用卡片预览 box 代替。 |
| data/marks.js 与 data/signs*.js | 企划、机构、组合分别按企划代码、机构键和组合原名绑定。签名按人物 ID 追加。签名来自作品原图的，记录对应作品版本。 |

### 历史与链接

人物链接沿用 #idols/企划/view/编号，附加的 look 以 0 为第一张，tab 为资料分类。已发布的立绘顺序应保持稳定。歌曲的 rec 和 v 指向已发布的发行记录编号，stage 指定公演和曲序。勿重排既有编号。公开链接与本机的 history.state 分开测试，需另开标签页确认。

双海姐妹沿用两个独立档案 10009、10010。曲目和演出中的 -1 表示原记录未拆分的合并署名。保留原始资料，不推断成双人合唱，不把 -1 传给人物卡片或关系图。

### 容易出错的状态

- `state` 可设为 wait、announced、play、stream、guest。学园角色的 `campus` 指向所属学校，`playableFrom` 记录已开放日期。身份变化须核对原作时间点，不自动改写过去的组织与阵容。
- `upcoming` 各项有 dates、title、url。演前公告和实际演出分开，延期、取消、缺席或追加均保留依据。
- 图鉴人数按主入口计数。作品页、同声优、Live、歌曲、关系等筛选的结果可以重叠。
- 仅保留歌词和录音之外的歌曲元数据、人员署名及合法站外资料链接。

## V2.2 曲名索引

`js/title-search.js` 共用搜索器，`titlesNN.js` 是生成的有序分片。第 0 片记录曲库条目数及单字折叠表，后续各片为来源 URL 段或 `[歌曲键, [[名称类别, 写法, 出处序号], …]]` 列表。出处序号 -1 表示无网页直链，读音及规则依据查语言源表。运行时始终用歌曲键连接实际曲库。生成过程中的序号只对同一次导出的临时目录有效。

`intl` 表示查证的外文发行名或去掉标准版本后缀的主体。`zhOfficial` 预留给已核实官方中文名。`zh`、`fan` 和 `en` 是资料站及社区用法，`loan` 是外来语拼写，`kana` 和 `romaji` 是读音。原名、版本名和舞台曲名直接从曲库读取。一个写法可以命中多个键，同一首歌的不同检索名不会产生多条歌曲记录。详情页合并仅空格、标点等不同的写法。

## V2.6.5 兼容约定

- 人物主字段 `cv` 显示当前署名。[AtlasCast](../js/directory.js) 以稳定 ID 关联 previous、former、时间、说明和出处。previous 是前任，former 是同一个人的旧名。两者并存时 former 属于前任。角色原稿与姓名索引、录音表、场次覆盖值分开核验。地名 `placeJa` 可留日文原文。多职务 `jobs` 按机构标识读取。
- `imasAtlas.routes.1` 按路线保存进度，兼容读取 `imasAtlas.continue.1`。旧人物手记地址可以还原当前主题，原盘及完整署名保留。
- 日历用 `#guide/calendar?date=2027-02-02&brand=sm&zone=local`。日期验证真实日历，时区模式为 jst 或 local。分享不改接收者偏好。
- 站点与社群重复参数如 `?project=ml&project=sc&lang=日文`。接受旧单值及逗号分隔，未知值忽略，按目录原顺序输出。用途单选、收藏开关与各多选组取交集。
