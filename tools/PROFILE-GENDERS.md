# 偶像档案的性别字段

`profile-genders.tsv` 按站内人物 ID 保存日文名、性别、官方名录编号、字段出处。对应 `data/genders.js`，没有明确记录的新条目显示「—」。性别指作品角色，舞台扮相、声优、立绘、所属企划均不作为推断依据。

- 342 人按日文姓名与[官方名录](https://idollist.idolmaster-official.jp/search/)的角色编号交叉核对。名录用于核实人物身份，性别字段来自社区资料库 [im@sparql 快照](https://github.com/imas/imasparql/tree/9aa2bbc2ec283f333674e4ba1638ace5847190a4/RDFs) 各文件内的 `schema:gender`。表中 `文件名#资源名` 可在对应 RDF 文件按资源名查找。匹配时统一全半角、空白和间隔号。エミリー与アスラン=BBⅡ世分别按日文全名、假名和生日消歧。
- 秋月涼在 876 与 315 两份记录中的字段不一致。按[游戏报道](https://game.watch.impress.co.jp/docs/news/306006.html)对角色与出道身份的区分，使用 SideM 条目。水嶋咲另对照 [SideM 官方介绍](https://sidem-stage.idolmaster-official.jp/dramatic_live_stage/introduction/) 和[角色报道](https://nlab.itmedia.co.jp/cont/articles/3251516/)。
- 其余四人为[极月学园角色](https://idolmaster-official.jp/news/01_13766)，姓名对照[角色介绍](https://www.famitsu.com/article/202412/27398)，性别来自表内所列 Bangumi 人物页。未找到官方名录编号，保留空缺。

版本 2.5.1 合计 346 条，其中 297 条为女，49 条为男。更新时同步校验表内姓名、站内 ID 和运行时映射，避免新增人物沿用其他条目的资料。
