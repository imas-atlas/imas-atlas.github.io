# 原始数据与文件结构 · 历史版使用说明

以下为 [V2.5.1 原说明](https://github.com/imas-atlas/imas-atlas.github.io/blob/cf8d7167758f472abe591e3efb7a6ff495de311f/README.md) 按主题整理的历史记录。保留历次变更、示例及当时的统计。当前收录以[发布快照](../../UPDATE-STATUS.json)为准，维护时使用[模块索引](../architecture/README.md)和[更新手册](../MAINTENANCE.md)。

## 资料维护

后续更新使用 [imas-atlas/imas-atlas.github.io](https://github.com/imas-atlas/imas-atlas.github.io) 的 `main` 分支。详见[资料审校、测试和发布流程](../MAINTENANCE.md)。

- data/people-data.js 保存工作人员、其他角色、机构、幕后人员与配图。人物关系保留原始方向，反查同一条关系时应显示原人物。机构按作品区分名单。Live 中不能确定具体角色的合并署名保留原状。
- js/directory.js 与 css/directory.css 负责人物分类、所属、资料跳转和角色状态。更换立绘须同步维护图库尺寸、图片来源与卡片上的取景位置。执行 python tools/build.py 可检查编号、关系、名单、曲目、图片与交叉引用。

- data/creators-data.js 依次保存创作者、原署名、来源网址与统计。姓名资料含核对链接。每个原署名可对应多人，实际显示保留日文写法。
- data/credits.js 用 js/live.js 的曲目键关联版本数据。每行依次为版本名、关联的 DISCS.tracks 行号、五项分工的署名下标、各来源的署名与仍待核对的分工。分工顺序为作词、作曲、编曲、Remix、弦乐编配，-1 表示缺项。维护唱片库时应保留曲目行序或同步重建关联。修改后运行 tools/build.py 校验来源、版本、关联行和分工统计。
- js/creators.js 和 css/creators.css 负责创作者图鉴、跨分工检索与作品统计。检索条件通过 #songs/creators/ 后面的姓名和查询参数保存，完整曲库仍延迟加载。
- data/gallery-data.js 按偶像编号列出有序的立绘版本。key 是 assets/art/ 下的文件名（无扩展名），label 为版本名，url 与 data/art-sources.json 对应，size 是实际宽高，box 依次为非透明范围的左上角横坐标、纵坐标、宽、高，单位为原图像素。可按 alpha 大于 4 的区域测量，四周各留 3 像素且不超出画布。更换图片时同步更新尺寸和范围。首张优先选择完整、清晰的常规立绘。
- js/gallery.js 和 css/gallery.css 负责大图展示及手势。网站按需加载，离线版将全部立绘嵌入 HTML，文件较大。维护时通过 tools/build.py 核对图片对应关系和尺寸。

- js/search.js、css/search.css 负责综合搜索。css/stage.css、css/journey.css 和 css/polish.css 分别补充舞台筛选、入坑路线、阅读模式和移动端版式。发布时请同时更新 index.html 中的样式、脚本和延迟载入的版本号。
- assets/lead/ 是首页六个角色立绘的缩小版，人物卡与离线版继续使用 assets/art/ 下的原图。缩小版沿用同名原图的来源。

- data/guide-data.js 的 nodes、events、terms 分别保存地图、历史、词典。地图 id 用于分享链接，请保持稳定。历史事件按日本资料标注日期排序，brands 可关联多个企划，show 指向 data/archive.js 的确切场次，song 用歌曲图鉴索引匹配。历史事件应记录原始资料链接，选曲仅供辅助探索。词条 aliases 用于搜索和悬浮释义。
- js/guide.js 和 css/guide.css 负责首页、地图、路线、时间线与词典。按人物、歌曲、场次生成路线时复用原始资料。分组在分享链接中使用现有数组位置，新增分组应追加到末尾。地图上的本家图案来自[偶像大师官方门户](https://idolmaster-official.jp/)的企划标识，其他图案来源记录在 data/art-sources.json。
- 发布前运行 `python tools/build.py`。脚本检查地图连通性、历史日期、演出编号与场次、词条分类、重复记录、链接格式、既有档案与图片，并生成离线页面。外站内容和人物事实需要结合所列资料复核。

- data/stories.js 按条记录人物手记。ids 仅填有直接依据的偶像编号。kind 取 official、story、fan 或 cv。title、body、source、url、spoiler 分别保存标题、正文、来源名称、出处链接和剧透标记。extra 可补充多组来源名称和链接，label 可写关系图短标签。
- js/relations.js 负责多人交集、最短路径、伙伴排行与练习。手记只写一份，正反向查询共用同条依据。更新后运行 `python tools/build.py`，检查手记、引用格式、人物覆盖及各资料库的一致性。

- data/discs1.js 到 data/discs3.js 依次加载发行目录与曲目。albums 每行按顺序保存专辑或游戏、日期、品番、出处和可选的补充出处。tracks 每行保存基础曲名、完整标题（同名时为空）、专辑索引、曲序、企划、版本类型、歌手编号、其他姓名、日文署名和可选的待核标志。负数编号沿用 data/archive.js 中的嘉宾。game 和 gamecast 是游戏名单，short 指收录在唱片的游戏剪辑版。
- js/live.js 共用曲名索引，保留原始演出标题。补充版本时先核对原盘、曲序及实际歌唱者，明确区分角色、嘉宾和团体署名。新增数据分片时同步更新 index.html 的脚本顺序与缓存版本。tools/build.py 会检查来源、歌手编号、重复曲序和分片引用。

- index.html 放在项目根目录，css/style.css 控制版式，js/app.js 处理页面交互、企划入口、别名和练习。
- data/catalog.js 是唯一的人物与组合数据文件。保留首行的 window.IMAS= 和随后的 JSON 格式。idols 中的 i 是官方名鉴编号，b 是企划代号，art 是图片键。groups 中的 members 填入完整成员编号，url 记录该组合的参考链接。anchors 记录人物眼睛的相对位置、图像比例与缩放。
- roman 为显示用罗马字，nickC 和 nickJ 为中日称呼，terms 收录其他检索拼法。notes 各行依次记录类别、标题、简述及参考出处。solo 为独唱，groups 中的 songs 为该阵容的曲目，tracks 各行记录合唱曲名、来源标签、演唱者编号、出处和可选的未收录角色姓名。refs 记录补充参考资料，曲目本身不链接外站。
- js/live.js 负责公演检索、阵容比对和认人时间轴。data/archive.js 保存 window.LIVE_DB，包含公演图片出处 art、人物卡之外的署名 guests 及逐场歌单 shows。assets/live/ 保存本地缩略图。
- 每个场次有独立的 id 和公演组 g，d 使用 YYYY-MM-DD，day 表示场次，v 为场馆。cast 是本场出演编号，cv 保留当场的声优名义，pre 记录已知预录人员。format 区分已核实的现场、角色舞台与预录。visual 将只出现在影像中的人物关联到曲序，不并入演唱阵容。recordings 用歌名关联原曲背景和不同舞台。tracks 中每行依次为原曲序、歌名、演唱编号、可选署名、说明及差异提示。f 对应アイマスDB的场次文件名，其他来源使用 source，补充对照见 proof。页面会由同一份数据生成各人物的记录。更新时应保留场次 ID 和已有曲目顺序，避免影响用户分享的定位和本机标记。
- assets/art/ 保存 WebP 图片。data/art-sources.json 按图片键保留原图网址。每位人物的官方资料可通过人物页底部的「官方名鉴」访问。图鉴入口为 [アイドル名鑑](https://idollist.idolmaster-official.jp/search)。
- 在项目根目录运行 `python3 tools/build.py`，校验人物、分组和图片并在上一级目录生成 `iMAS-Atlas_偶像图鉴.html`。也可用 `python3 tools/build.py ../offline.html` 指定输出路径。完整维护环境见[贡献指南](../../.github/CONTRIBUTING.md)。
- 企划或收录量变动时请同步更新「关于与资料来源」及本说明。增加新企划时还需在 js/app.js 的 brands 和首页立绘设置中登记。
