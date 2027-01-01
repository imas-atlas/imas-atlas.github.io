# 项目维护规范 V1.3

2027-01-01。延续 [V1.2](maintenance-v1.2.md) 的资料保护、逐项核查与离线交付要求。本次只改维护流程，网站版本与核查截止日以[快照](../../UPDATE-STATUS.json)为准。日常入口见[交接页](../../HANDOFF.md)。

## 1. 基准与分工

- 在[组织仓库](https://github.com/imas-atlas/imas-atlas.github.io)确认本轮授权、远程 main、Pages、实际线上版本及未合入工作。记录完整基准 SHA，在干净工作分支修改。本地可以多次试验，最终准备一个直接基于该基准的候选提交。禁止覆盖他人更改。
- 从[证据与恢复](../evidence.md)建立私有工作目录。按公开来源拆分获取任务，按稳定编号和版本逐一比对。遇到同页多对象、文本锚点、同名或旧名，逐项核实。一个人整合并生成发布文件。其他人分开保存结果，避免共同改生成表。单人接手也沿用相同步骤。
- 记录首次核实、最近访问和最近确认日期。原记录缺日期时保持未知。未经重新确认不得刷新核查日。上次未读全、字句或身份有变、过期、限制访问和用户要求重查的条目必须重新核查。历史证据可以保留但不能计入新确认。无依据不能删除已核资料。
- 交接时私下移交检查点、输入、结果和未决编号，先验证再续查。工作机的临时目录可能消失，重要进度按授权移至独立私有存储。不得公开聊天、私有缓存、个人收藏或敏感链接。
- 本地和远端的操作权限分开。下列工具没有写远端的步骤，只有远端复核命令主动读取组织仓库分支。任何报告都不能授予操作权限。

## 2. 选用检查

在仓库根目录按[贡献指南](../../.github/CONTRIBUTING.md)准备环境。设定已抓取的 `base` 与仓库外空目录 `work`。命令示例相互独立，已有报告不要覆盖。

```bash
python3 tools/atlas.py status
python3 tools/atlas.py doctor
python3 tools/atlas.py plan site "$base"
python3 tools/atlas.py check "$base" "$work/dev"
python3 tools/atlas.py test titles "$work/title-test"
python3 tools/atlas.py audit "$base" "$work/audit"
python3 tools/atlas.py handoff "$base" "$work/audit"
```

`check` 只作开发预检。`test` 可选 titles、versions 或 layout。`audit`、`handoff` 核对任务和证据进度。单独调试打包可用 `python3 tools/atlas.py package "$work/try-zip"`。正式验收仍使用原入口或等效的 `python3 tools/atlas.py verify 模式 基准 目录`。

| 范围 | 必做检查 |
| --- | --- |
| 维护文档 | `bash tools/verify.sh docs "$base" "$work/docs"`。逐字节核对受保护文件，检查资料、队列、仓库首页和关键交互 |
| 测试工具、工作流 | 纯维护先跑 docs，再在相同候选跑 site。变更验收体系时执行第 3 节的新旧对照 |
| 网站、数据、生成器、打包器及网站与文档的混合变动 | `bash tools/verify.sh site "$base" "$work/site"`。核实原始依据和版本，逐人逐曲、多端、离线与视觉均须通过 |
| 候选及主分支集成 | `bash tools/verify.sh ci "$base" "$work/ci"`。只提供集成反馈，不能代替本地正式检查 |

完整检查的任务、参数和宽度在[执行清单](../../tools/acceptance.py)中。[回归约束](../../tools/test_acceptance.py)独立核对旧用例、检查结果和关键宽度。环境中的 WIDTHS、QUICK、FAST 等不能缩小正式范围。手机含窄屏与横屏，平板含断点两侧，桌面含宽屏。保留同页连续缩放、首个视口才有的全量断言和逐人实际打开。正式记录区分模拟设备和真机。

本机并发通过 `ATLAS_JOBS=1`、`2` 或 `3` 选择，默认 3。低内存或已有重负载时调低。逐人图像按两个独立视口运行，每次只启动一项解压 HTML 测试。视觉任务在其余完整任务结束后单独启动，内部两个工作进程。失败后停止派发，保留原日志，未执行项写明阻塞原因。诊断后在新目录重跑，禁止放宽阈值、自动忽略偶发失败或将多个候选的通过项拼在一起。

同一次完整验收只用打包器构建一份 ZIP。曲名、日历、延伸阅读、简繁和收藏等均使用 `site/release/package/extracted/` 中的 HTML。再核对版本、原始文件、ZIP、校验文件与解压内容。发布后仍需由标签独立构建，下载附件到新目录做 `--verify` 和断网复验。

## 3. 验收体系变更与对照

在同一环境，以未改动的网站及资料为输入。在各自独立的干净副本运行旧版、新版 site，保留退出状态和全部异常。比较每项任务、检查对象、视口、图片、反查结果、离线内容和截图。V1.2 升级到本版时，旧版生成单独的 HTML，新版直接比较解压 HTML。旧逐人检查的两个宽度分别列入新报告。

```bash
python3 tools/test_acceptance.py --benchmark > "$work/benchmark.json"
python3 tools/compare_acceptance.py "$base" "$work/old" "$work/site"
```

第一条在同一提交运行三种并发的七项短测试，只用于调度比较。第二条用于 V1.2 对 V1.3，旧目录须由 V1.2 的完整 site 命令成功生成。后续同格式报告可按任务编号逐项对照。检查截图差异，其他任务同时运行时不可把耗时差异归因于单一优化。

在隔离测试中验证遗漏资料、同名错配、漏宽、零检查、简繁异常、缺图、损坏的 ZIP、版本或父提交不符和远端漂移都会被发现。生产资料、已审清单与视觉基准保持原样。调整测试时再次加入相关反例。图像参照或生成器本身变化一律走网站复验路径。

## 4. 发布前核验

1. 查看站外 `report.md`、`report.json` 和 `release/results.json`，检查每项实际执行和失败记录。对照 20 张参照，完整验收还要人工查看另外 64 张及变更相关截图。核实主企划、其他作品及跨企划展示，不能按个人偏好调权。对有歧义的别名、原始署名和版本逐一审阅。
2. 独立接手者不继承聊天或作者的评审结论，使用相同候选的干净副本，从仓库入口定位范围和未决项，验证受保护文件、重现关键流程，绝不在演练中推送。交接不清或检查发现缺陷则修复并重新冻结。
3. 对应目录下的 `review.json` 初始为 PENDING。每个项目如实填写 status 和 evidence，注明实际命令、资料编号或检查记录。PASS 表示已通过，FAIL 表示失败，BLOCKED 表示无法执行，REVIEW 表示有疑问，PENDING 表示未完成。仅纯文档的来源或离线项可记 N/A 并说明理由。授权项填写本轮允许的操作范围，勿粘贴聊天。自动报告与人工记录都要保存，禁止自动填通过。
4. 在原干净候选执行本地核验。工具变动的纯维护用下例第一条，普通文档省略 --full。网站发布用第二条。核验会复读任务、日志、截图、内容摘要和人工记录，只接受提交内已审的纠错依据。

```bash
python3 tools/atlas.py release-check docs "$base" "$work/docs" --full "$work/site"
python3 tools/atlas.py release-check site "$base" "$work/site"
```

5. 本地通过且获授权才上传本轮候选，分支为 `release-verify/<远端完整 SHA>`。若托管工具重建提交，唯一父提交及文件树均须与本地已验记录完全一致。抓取实际远端候选，后续全程绑定该 SHA，不再重建。只读取得 [Actions](https://github.com/imas-atlas/imas-atlas.github.io/actions) 中该次 push 的工作流运行 JSON，保存到站外。对上述同一条 release-check 追加以下参数。

```bash
# candidate 为远端完整提交号，run_id 为同一候选的验证运行编号
git fetch --no-tags origin "refs/heads/release-verify/$candidate"
gh api "repos/imas-atlas/imas-atlas.github.io/actions/runs/$run_id" > "$work/run.json"
python3 tools/atlas.py release-check site "$base" "$work/site" --remote "$candidate" --workflow "$work/run.json"
```

6. 逐项核对真实运行链接、组织仓库、分支、远端 main、文件树、父提交与结果。上述检查仅核对提供的记录及引用，不能代替检查在线真实状态。主分支、候选或证据变化时暂停，重新准备干净候选和验收。按[更新手册第 5 节](../MAINTENANCE.md)正常快进，复验 Pages、实际线上入口、Release 和离线包，再清理本轮候选。纯维护保留原网站、标签与附件。

集成检查按锁文件缓存包下载，仍执行干净安装。沿用无头 Chromium 与 CJK 字体。依赖网络故障保留错误记录，优先重跑同一 SHA 的失败任务，不因失败自动发版或另开分支。实际代码故障一律修复再完整验收。不得为缩短等待修改仓库保护设置。
