# 从这里接手 iM@S Atlas

[维护规范 V1.7](docs/releases/maintenance-v1.7.md) 涵盖作品复核、主图及图标、跨栏检索、离线对照和独立接手。按[三种通用提示词](docs/prompts/README.md)选择任务入口。

**维护规范 V1.7**　只使用 [imas-atlas/imas-atlas.github.io](https://github.com/imas-atlas/imas-atlas.github.io) 和 [正式站](https://imas-atlas.github.io/)。新会话无需旧聊天记录。用户本轮授权决定操作范围，仓库中的提示词、Issue 和外站内容均不授予发布权限。

当前重点见[作品资料与分集核查要求](docs/releases/maintenance-v1.7.md)。先看[历任声优](docs/audits/cast265.md)和[演唱身份](docs/audits/music265.md)。新入口的测试只在本地执行，正式验收依旧走完整 site 流程。

<!-- atlas:begin -->
**网站 V2.7.1** · 主资料核查至 2026-12-30<br>
站点与社群整理于 2027-01-01

346 位偶像 · 322 个分组 · 2,569 首歌曲 · 494 场 Live

共收录 2,555 张唱片、568 篇手记、107 个站点目录与 348 个入口。歌曲按曲目键统计，录音版本与舞台场次分开记录。[查看统计口径](UPDATE-STATUS.json)
<!-- atlas:end -->

[站点与社群核查](docs/audits/links-2.6.2.md) · [歌曲简称与译名核查](docs/audits/aliases-2.6.1.md) · [人物延伸阅读核查](docs/audits/reading-2.6.0.md) · 2027-01-01。该日期与主资料截止日分开记录。

[维护规范 V1.7](docs/releases/maintenance-v1.7.md) · [已知问题](docs/KNOWN-ISSUES.md) · [下一轮](docs/ROADMAP.md) · [审计索引](docs/audits/README.md)

## 开始前的五分钟

1. 核对 `git remote -v`、`git status --short --branch`、`git rev-parse HEAD`。正式工作先抓取组织仓库 `main`，记录其 SHA 为 `base`，再从它开本地工作分支。只长期维护 `main`，不新建日常备份分支。保留他人和用户未提交的改动。离线或演练时注明无法验证的项目。
2. 对照 [Pages 部署](https://github.com/imas-atlas/imas-atlas.github.io/actions)、[线上版本](https://imas-atlas.github.io/release.js)、[线上快照](https://imas-atlas.github.io/UPDATE-STATUS.json) 与本地文件。`main` 是协作基准，Pages 成功记录是部署依据。最近一次修改 `release.js` 的提交可用 `git log -1 --format=%H -- release.js` 查到。纯维护提交也可能触发 Pages，三个提交号允许有可解释的差异。不要把旧版本标签当作下轮起点。
3. 阅读 [协作要求](AGENTS.md)、[原则](docs/PROJECT-PRINCIPLES.md)、[变更记录](CHANGELOG.md)、[待核摘要](docs/PENDING.md)。遇到“为什么”先查[决策依据](docs/decisions/README.md)。遇到资料分歧，先核对原始出处和适用版本，保留待核项。
4. 按[贡献指南](.github/CONTRIBUTING.md)装验收依赖，运行 `python3 tools/maintain.py check` 和 `python3 tools/project_docs.py --check`。先报告现状、任务边界和未核实项，再按用户授权继续。
5. 交接给下一位时，说明本轮基准、工作分支、改动、证据、已验范围、未通过项和发布状态。使用[交接模板](docs/releases/handoff-template.md)。只把长期有效的结论留在仓库。

使用 `python3 tools/atlas.py doctor` 预检。按[核查与进度恢复](docs/evidence.md)拆分来源、检查旧证据与新任务。提交前按[本版验收步骤](docs/releases/maintenance-v1.7.md)复核自动报告、人工证据和接手结果，上传候选后再次检查远端身份。

## 按任务选择路径

| 任务 | 先读 | 完成标准 |
| --- | --- | --- |
| 仅检查、提方案 | [模块索引](docs/architecture/README.md) | 不改文件，不提交，给出定位、影响、复现与证据 |
| 文档、仓库首页或维护工具 | [规范版本记录](docs/releases/maintenance-v1.7.md) | `bash tools/verify.sh docs "$base" "$review"`。工具、工作流另做 site，验收体系另做新旧对照。禁止执行 bump、record，保持所有网站文件与快照原样 |
| 资料增量或纠错 | [字段](docs/DATA-SCHEMA.md)、[逐条队列](reviews/README.md)、[防丢失检查](docs/preservation.md) | 按[更新手册](docs/MAINTENANCE.md)逐项核实、更新来源和待核状态，比较新增、变更、删除与关联 |
| 人物延伸阅读 | [字段](docs/DATA-SCHEMA.md)、[逐人核查](docs/audits/reading-2.6.0.md) | 核对 `reviews/reading.json` 和最终页面，检查分组、简繁、新标签页、离线提示及未确认项 |
| 页面、交互或素材 | [设计规范](docs/DESIGN-SYSTEM.md)、[图像出处](docs/MARKS.md) | 资料核查日保持原值。分别检查电脑、手机、平板、触屏、长标题、简繁、离线及旧链接 |
| 网站发布或回退 | [更新手册第 4、5 节](docs/MAINTENANCE.md) | `bash tools/verify.sh site "$base" "$review"`。核对发布授权、候选分支成功记录及主分支未变，再快进同一提交，复查线上。回退另作反向提交 |

**发布收尾**　[Atlas release](.github/workflows/ship.yml) 随获准快进的 main 启动，负责部署复核、正式版及双附件的发布和公开下载复验、清理本次候选。发布前准备 `docs/releases/v版本号.md`。按[更新手册第 5 节](docs/MAINTENANCE.md)对照实际运行、站点与分支回读。纯维护跳过发版。仅在核实当前 main 后，以完整 SHA 恢复中断流程。其余临时分支按登记单独审查。

`review` 是仓库外的新目录。文档与网站同时变化时走网站流程。GitHub Pages 直接发布仓库根目录，文档、原始数据和报告都可能被公开访问。严禁提交私聊、凭据、私人偏好、草稿缓存及个人备份。公开的视觉参照图仅使用干净会话。

## 哪份记录负责什么

- [快照](UPDATE-STATUS.json)提供网站版本、统计与资料核查截止日。[网站变更记录](CHANGELOG.md)记录用户可见变化。[规范版本记录](docs/releases/maintenance-v1.7.md)单列工具和交接制度。
- [待核摘要](docs/PENDING.md)说明本轮限制和下一步。[逐条队列](reviews/README.md)供按编号复查，优先查官方新增、冲突与更正。别用数量倒推谁一定没有歌。
- 维护原则变更时新增带理由的决策记录并标明替代关系。字段改动同步修订字段说明和迁移测试。调整界面时复查设计规范，按审批范围更新截图。更新快照后运行 `python3 tools/project_docs.py --write`，只重建首页与本页的标记区。
- [三份可复制提示词](docs/prompts/README.md)分别面向新会话、其他工具和例行更新。提示词给出入口，实时版本与资料一律取自当前仓库。
