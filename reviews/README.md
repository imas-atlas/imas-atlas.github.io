# 资料核查清单

[主图](works-art.json)与[日区应用图标](store-icons.json)分开冻结。每个应用的平台身份、版本、原图、像素摘要和离线图都需复核。[停服图标](store-archive.json)只参加离线完整性检查，不进入日区周检。未确认作品继续单列。

这里回答三个问题。站内哪些条目仍有缺口，已有证据能支持哪一步，还需查什么才能改动。清单只供维护使用，网站不加载这些文件。其他专题见[待核摘要](../docs/PENDING.md)，字段解释见[数据说明](../docs/DATA-SCHEMA.md)。

## 人物延伸阅读

[逐人记录](reading.json)以人物 ID 区分同名角色、制作人和现实人员。每站记录核定状态与身份依据。只把可确认的链接生成到网站中，访问受限的条目留待复核。变更原有入口时保留旧网址和依据。详见[字段与生成](../docs/DATA-SCHEMA.md)及[本轮复核](../docs/audits/reading-2.6.0.md)。这份清单独立于下面四份资料缺口队列。

## 先查编号，再看证据

在仓库根目录运行。第一条只需 Node.js，可将 218 换成其他组合编号。后两条用 Playwright 在 Chromium 中读取本地网站，校验后按关键词筛选或列出总数。已安装独立浏览器时可用环境变量 `CHROMIUM` 指向其可执行文件。

```sh
node -p "require('./reviews/groups.json').noRepresentative.find(g => g.id === 218)"
export NODE_PATH="$PWD/tools/qa/node_modules${NODE_PATH:+:$NODE_PATH}"
node tools/review_queue.cjs --find 'Beyond The Dream'
node tools/review_queue.cjs
```

读到一行记录后，按 `review` 查同一文件开头的 `policies`，其中写明下一步。例见分组 218，双人《Nocturne》在发行记录里按两人姓名署名。即使两人恰好组成一个组合，也要查到组合名义或明确对应的活动资料才能补代表曲。未收录的作品、声优或分工仍有可能存在。

## V2.5.2 专项核查

[本轮记录](../docs/audits/README.md)保留 V2.5.1 的队列和结案历史。无个人演唱记录 95 人，无组合名义代表曲 102 组，整体署名待核 58 条，多版本选择 5 项。创作署名待核 203 → 144，现场形式待核 390 → 374，有分曲非演唱分工的队列条目 8 → 12。后两类可以重叠。执行 `node tools/review_queue.cjs --base "$base"` 复查当前提交。纠错指纹按上次主分支完整提交号保存。

## V2.5.1 交接基准

主资料核查截至 2026-12-30。下表保留该版口径，最新数量以本地程序实测为准。各队列可以重叠，不能相加统计缺漏人数或作品数。

| 文件与队列 | 当时数量 | 定位方式和边界 |
| --- | ---: | --- |
| [人物](idols.json) `noSongs` | 95 | 以人物 `i` 为键。`ProfileLinks.scope(i).songs` 为假，代表曲、发行和演唱舞台均未形成歌曲页签。 |
| [组合](groups.json) `noRepresentative` | 102 | 以组合 `uid` 为键。`songs` 为空时仍可能有同阵容录音、部分成员歌曲或共演记录。 |
| [歌曲](songs.json) `undivided` | 58 | 以 `DISCS.tracks` 的零起始行号为键，角色和嘉宾名单均为空。含 42 条游戏固定署名、11 条改编、5 条 CD。保留 `printed` 原文。 |
| [歌曲](songs.json) `choices` | 5 | 键为人物编号与曲库键。主录音未列该人、另有该人署名的录音，且入口保留版本选择。与[人物回归](../tools/profile23.cjs)同口径，仅计这类风险入口。 |
| [歌曲](songs.json) `noCredits` | 203 | 以曲库原键查 `IMAS_CREDITS`，尚无创作署名记录。已收部分分工的作品另核。 |
| [公演](live.json) `noFormat` | 390 | 整场 `format` 尚未标明，其中 11 场已按 `pre` 记录部分人员预录。按 `id` 区分同日多场。 |
| [公演](live.json) `nonVocal` | 8 | 有明确分工的回归样例。逐场保留角色、节目与演唱名单，避免把非演唱出演重新计入合唱。 |

### 从上一轮继承了什么

- **人物**　上轮的 88 人与这次纠正身份的 7 位支援者均保留。95 人中，灰姑娘 91 人在本站尚无配音姓名，学园 4 人已有配音。`voiced` 只反映本站是否列出姓名。两人的[专辑制作计划](https://columbia.jp/idolmaster/imasnews/261127.html)与一人的[公演预告](https://idolmaster-official.jp/live_event/gkmas_3rdperiod/info/)分别放在 `notices` 和 `upcoming`。预告不计入历史曲目。
- **组合**　上轮 104 组中，125 和 137 已补代表曲，具体依据在 `resolved`。其余 102 组中，32 组全员未列声优、60 组部分未列、10 组全员已列。按实际署名判断每首歌。`unvoiced` 只列尚缺声优姓名的成员，`mv` 记录曾见的组合展示配乐。两者都不能直接判定谁演唱了歌曲。
- **演唱署名**　录音 3045 为动画第 2 话版。W 是否参加仍有分歧，保留 315 STARS 的原署名和两处来源。嘉宾独唱、双海姐妹合并署名 `-1` 和仅部分署名待核的 `partial` 属于不同情况，不能只看角色列表是否为空。
- **演出**　[Pop’n ToyBox!!](https://idolmaster-official.jp/live_event/cg_ptb/) 的 6 场、48 个节目保留 126 人次的非演唱分工，其中上述 7 位共 94 人次。另两场按曲序保留影像出演。分曲歌手在 `cues[].singers`，同一节目可以同时有演唱者、舞者及屏幕出演者。详见[版本核查](../tools/MUSIC-251.md)。

## 证据与状态

- `asOf` 是该表初始资料截止日。新增或复审某一条时在这条写 `checked`，使用实际资料核查日期，保留其他条目的日期。建表及例行测试不刷新日期。
- `sources` 来自当前站内资料，`evidence` 是补充或继承的公开核查入口。`memo` 记录冲突、具体结论和范围。目录、社区资料、游戏配队表和报道只在其覆盖范围内作线索。优先核对官方公告、发行方曲序、游戏内署名、实际演后记录及盘面。清单继承已有核查结果，未逐一重访全部外链。
- `context`、`versions`、`stages` 对应现有组合说明、录音行、场次加印刷曲序。人物关联中的 `lead` 是主录音行号。`noCredits` 的 `stage` 依次为场次、印刷曲序、零起始行位置，`version` 为录音行。它们只提供复查起点，不能证明原唱或创作者身份。
- 遇到重名曲、不同版本或同场重号，逐项核对曲库原键、版本原题、品番、日期和曲序。保留 Unicode 原键，避免重新转写。声优、人物、外部嘉宾和组合分开处理。录音、Live、原唱及创作署名分别查证。

## 下一轮如何更新

1. 从[更新手册](../docs/MAINTENANCE.md)记录的基准提交开始。运行只读检查，区分原有待核项和本次变动。涉及演唱身份时，另跑[版本核查](../tools/audit_versions.py)和[人物入口回归](../tools/profile23.cjs)。
2. 用 `node tools/review_queue.cjs --snapshot` 仅查看当前站内可计算字段。它还输出已有代表曲的 `assigned` 对照表，不生成核查结论。逐条比较有变化的键，保留原证据和复核说明。不要整表覆盖。
3. 新增待核项时复制对应行的站内字段，填写 `review` 和 `checked`。没有 `sources` 时须附非空 `evidence` 数组，使用可公开查阅的 HTTPS 网址。既有核查入口需要更换时，在 `memo` 说明原因。遇到新情况就新增同队列的 `policies` 说明。尚有冲突的条目继续保留，注明争议点和下一步。
4. 更新站内资料后，若原条目已不符合队列条件，查清原因，再移入同一文件的 `resolved`。保留 `queue`、原 `id`、解决版本 `version`、核查日 `checked`、说明 `memo` 和公开依据 `evidence`。组合结案另填实际 `song`。参照[分组 125 和 137](groups.json)。同步更新[待核摘要](../docs/PENDING.md)和[变更记录](../CHANGELOG.md)。
5. 基准提交已包含本目录时，运行下列命令。第一条逐键对照站内数据，第二条还会检查新增或复审条目是否标注日期、上轮待核项是否有去向、历史结案键与初次结案版本和日期是否保留。脚本不访问外部来源，也不能替代对证据内容的判断。

```sh
node tools/review_queue.cjs
node tools/review_queue.cjs --base "$base"
```

[返回交接入口](../HANDOFF.md) · [资料防丢失检查](../docs/preservation.md) · [生日待查名单](../tools/calendar/baseline.json) · [曲名与读音](../tools/titles/README.md)

## 作品与分集

[待核清单](works-hold.json)保留普查编号、现有依据及暂缓原因。[图片出处](works-art.json)记录官方页面和本地文件摘要。核对[维护规范 V1.7](../docs/releases/maintenance-v1.7.md)后按原编号移入[正式目录](../data/works.js)，再运行 `python3 tools/check_works.py`。新发现的线索和已经核实的资料分开维护。
