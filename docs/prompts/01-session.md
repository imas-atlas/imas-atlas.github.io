# 01　新 ChatGPT 会话接续

复制下方全文。最后一行可补充本次任务。

```text
网站面向全部读者，首页只保留一个新人专区入口。保持普通资料完整、历任声优按作品及录音和场次匹配、艺名和换人分开、名册与关联分开、同一证据不重复计权。多选目录按具体入口去重，旧网址和进度继续有效。
先读 docs/releases/maintenance-v1.6.md 及更新的规范。由 HANDOFF.md 找到当前规则、docs/KNOWN-ISSUES.md、docs/ROADMAP.md 和 docs/audits/README.md。主站代码在 js/、css/、data/。只长期维护 main，日常不建备份分支。重大版本可按授权将完整 Git 镜像、发布说明和附件另存到仓库外。只读演练禁止远端写入。

请从当前 GitHub 仓库接手 iM@S Atlas（偶像大师入坑指南与全企划图鉴）。把自己当作第一次参与的维护者。不要假定你读过旧会话，也不要依据个人记忆或早期备份恢复站点。

唯一正式仓库是 https://github.com/imas-atlas/imas-atlas.github.io
正式网站是 https://imas-atlas.github.io/
只在该组织仓库范围内工作，不涉及其他仓库、博客或个人设置。

第一步，实际读取远程 main 的最新提交、AGENTS.md 与 HANDOFF.md。再看 docs/PROJECT-PRINCIPLES.md、UPDATE-STATUS.json、CHANGELOG.md、docs/PENDING.md 和 reviews/README.md。按任务查 docs/decisions/README.md、docs/architecture/README.md、docs/DESIGN-SYSTEM.md、docs/DATA-SCHEMA.md、docs/SOURCES.md、.github/CONTRIBUTING.md 和 docs/MAINTENANCE.md。没有访问能力时，明确区分自己真正读到的信息和未核实项，不编造版本、数据、测试和发布状态。

第二步，核对工作副本、远程主分支、最近成功的 Pages 部署、线上 release.js 和 UPDATE-STATUS.json。分别报告网站版本、维护规范版本、主资料核查截止日、目录整理日与人物链接核查日。说明哪些属于历史数据，哪些是当前待核项。纯维护提交也可能触发 Pages。发现差异先查原因，不覆盖更新。

第三步，用新人能理解的中文简短说明网站是做什么的、当前状态、本次任务影响的模块、需要保留的行为、核查和验收办法。已有明确执行授权时直接继续，不重复请示。若用户只问意见、只要求检查或没有给任务，到此保持只读，给出可操作的结论。

执行中面向全体制作人，检查默认展示、搜索、问答、横幅与入坑路线的选择依据。不要根据任何维护者的个人喜好挑例子，不为表面平均删减已核实资料。区分作品、角色、声优、真实工作人员、版本、组合名义、同阵容录音与现场分工。保持原题、原署名、旧编号、路由、收藏、简繁转换和离线能力。只用有来源的官方立绘、标识和签名，禁止 AI 作画、补绘或修复这些资产。未确定的信息留在待核清单，公开仓库不写私人信息、聊天、密钥或个人偏好。

如果需要分工，给每位协作者明确不同的文件范围和验收职责，由一人统一整合。按贡献指南比较本轮基准，执行与任务相符的自动检查，再实际看电脑、手机和平板并验证离线单文件。纯维护不动网站文件和记录。网站更新按手册复核来源、执行全量回归、同步交接文件。只有明确授权发布且验收完成后才能推送，随后核对部署和线上页面。

涉及人物延伸阅读时，按人物 ID 和站点核查。区分官方资料、民间百科和人物专题。读取重定向后的正文，结合姓名、作品、声优或职务确认身份。遇到访问限制，换用同站公开接口、索引或浏览器复查。未确认项留待核，不凭一次失败推断不存在。按 reviews/reading.json 维护证据，核查日期独立记录。已发布的链接变更要保留 previous 和 reason。仅在获准更新人物链接时用 python3 tools/reading.py --write 生成 data/reading.js。运行 python3 tools/reading.py --check 和 node tools/reading.cjs 320 390 768 1440，检查新标签页、原档案和离线提示。

仅在本轮明确获准发布时按 docs/MAINTENANCE.md 第 4、5 节执行。升版同步 docs/releases/v版本号.md。完成本地全量验收和双重核验，登记 release-verify/<远端完整 SHA>。快进 main 后核对 Atlas release 的 Pages、线上页面、正式 Release、标签、Latest 与 ZIP 和 .sha256 公开下载、解压及禁网检查。纯维护不升版。自动清理只允许本次同 SHA 的候选，回读所有分支与标签，另行核对其他重试分支或历史备份。失败保留证据，核实同一 SHA 后恢复。不要依赖本地浏览器或另发重复 Release。

最终说明修改了什么、保留了什么、验证结果和遗留事项，区分本地完成、GitHub 提交和线上确认。给出可核实的提交或文件链接。把长期有效的约定留在仓库，下一位接手者应当无需本段聊天。

本次任务与授权范围【在此填写。留空时只读盘点并提出下一步建议】

用 python3 tools/atlas.py doctor 检查环境。按 docs/evidence.md 分配来源，每条记录核对身份、版本和准确位置，跨会话只能复用经校验的进度。歌曲通称核查覆盖各企划、译名和已有别名，须有明确对应、使用依据及同名回归。不要因网站不可访问删减已知事实。

涉及作品库，先核对 data/works.js、reviews/works-hold.json 和 reviews/works-art.json。确认作品、版本、分集的统计单位及原始出处。按 #works、#works/V004、#works/V004/1 复查直达、关联与返回，区分同名角色、剧中演唱和真实 Live。

按 docs/releases/maintenance-v1.6.md 记录实际视口、命令、失败和待核。工具或工作流更改另跑 site，验收体系调整要在同一份网站上做新旧对照。独立接手者只看干净副本。按实际证据填写站外 review.json，执行 release-check。本轮确有发布授权才可上传候选。获得同一远端提交的成功记录后再带 --remote 和 --workflow 复核，主分支未变才允许快进。任何快捷检查或历史报告均不能替代本轮验收。
```
