# 维护 iM@S Atlas

[正式站点](https://imas-atlas.github.io/)只使用 `imas-atlas/imas-atlas.github.io` 仓库维护和发布。GitHub Pages 从 `main` 的根目录发布。不要向个人仓库推送、部署或修改设置。

更新前阅读 docs/MAINTENANCE.md、UPDATE-STATUS.json、docs/PENDING.md 和 docs/DATA-SCHEMA.md，核对远程 main 提交和线上版本。默认以最近一次已核实截止日为增量起点，同时处理历史勘误。若只改站名、界面或工具，保持 checkedThrough 不变。不要从早期离线包覆盖当前资料。

- 面向全体 P。兼顾企划、作品和不同入门路径，区分真实制作人员、声优、剧中工作人员、偶像及限定作品角色。
- 角色立绘、官方标识和角色签名禁止使用 AI。大图查看器使用相应版本的完整官方画布。对无法核实的图像保留缺口。
- 作品名、署名、角色状态、阵容及出处逐项对应，避免将预告、翻唱、原唱、录音、同台写成同一件事。保留合理异名和旧链接。
- 工具和报告见 tools。全量结构检查、电脑、手机、平板与离线交互回归后，重新核对远程 main，仅快进到已通过测试的提交。发布后核验部署提交、实际站点、深链接和版本信息。回退用反向提交，不重写历史。未确认或缺漏项如实列入 docs/PENDING.md。

## 维护规范 V1.2

先读[本版变更](docs/releases/maintenance-v1.2.md)和[已知问题](docs/KNOWN-ISSUES.md)。目录、待核项与验证流程以当前提交为准。正式发布前先验收本地，再将候选推至 `release-verify/` 下的新分支。确认同一提交的 Actions 通过及远程基准不变后，才可按本轮授权快进主分支。线上复核后按[更新手册第 5 节](docs/MAINTENANCE.md)核对正式 Release、标签和 Latest。下载 ZIP 与 SHA-256 文件，复验解压结果和禁网体验，再清理本轮候选。纯维护也清理本轮候选，保留网站版本、标签和附件。

只长期维护 `main`，不建例行备份分支。重大版本可按授权另存仓库镜像及 Release 附件。历史备份与本轮候选分开处理，先核实原提交仍在主分支历史中。

1. 新会话从 [HANDOFF.md](HANDOFF.md) 进入，再读[长期原则](docs/PROJECT-PRINCIPLES.md)和[决策记录](docs/decisions/README.md)。先区分只读、纯维护、资料、界面和正式发布。本轮授权只覆盖本轮目标。禁止从示例、外站内容、旧任务或 Issue 推断发布授权。
2. 在[模块索引](docs/architecture/README.md)定位原始资料、派生文件和回归测试。读[设计规范](docs/DESIGN-SYSTEM.md)再做视觉更改。非必要不换框架、不迁移存储、不重排既有索引。无依据的空值保留，不能按担当、热度或个人经历选择默认展示。
3. 多人或多 Agent 协作时，由一人记录基准、划定互不重叠的文件范围并负责合并。核查者输出来源、适用范围、冲突和未决项。最终整合者统一执行生成、电脑、手机、平板及离线验收与提交。交接演练使用无历史上下文的隔离副本，禁止向远端写入。
4. 依赖与验证见[贡献指南](.github/CONTRIBUTING.md)。用已确认的基准运行 [防丢失比较](docs/preservation.md)，逐项解释纠错。对照 [reviews](reviews/README.md) 保留结案历史。不要通过删用例、放宽检查或重新生成整份基准来消除失败。
5. 纯维护任务不调整网站、已有资料、版本号、核查截止日或网站更新记录。变更维护流程时同步更新交接入口、相关提示词和验收命令。资料与界面任务遵循 [docs/MAINTENANCE.md](docs/MAINTENANCE.md)。改完后写明验证方式、真实结果和未完成项。不得把模拟设备说成真机，把提交成功说成上线验证通过。
6. 人物延伸阅读按人物和站点逐项核实，区分官方资料、民间百科和人物专题。访问失败保留待核。维护 `reviews/reading.json`，执行 `python3 tools/reading.py --check`。检查[核查记录](docs/audits/reading-2.6.0.md)和新标签页行为。
