# 项目维护规范 V1.0

2027-01-01 · 配套网站 [V2.5.1](https://github.com/imas-atlas/imas-atlas.github.io/commit/cf8d7167758f472abe591e3efb7a6ff495de311f) · [接手入口](../../HANDOFF.md)

## 本轮范围

- 重排 GitHub 项目首页，保留[原始说明](https://github.com/imas-atlas/imas-atlas.github.io/blob/cf8d7167758f472abe591e3efb7a6ff495de311f/README.md)，按主题整理历次用法。新增反馈模板、贡献说明与仓库维护验证。
- 统一人和不同 AI 工具的入口，建立[长期原则](../PROJECT-PRINCIPLES.md)、[决策与理由](../decisions/README.md)、[改动与回归对应表](../architecture/README.md)、[视觉规范](../DESIGN-SYSTEM.md)、[交接模板](handoff-template.md)和[三份完整提示词](../prompts/README.md)。
- 以现有文件建立[逐条核查清单](../../reviews/README.md)、[差异检查](../preservation.md)、[双端视觉基准](../visual-baseline/README.md)与可重跑的验证入口。条目以 V2.5.1 已有证据为限，本轮不改变资料结论。
- 禁止改动原有页面、脚本、样式、图像、目录、源表、关联、旧收藏、缓存版本与发布快照。继续使用组织仓库主分支根目录发布。网站版本历史留在 [CHANGELOG.md](../../CHANGELOG.md)。

## 怎样验证本轮

在本轮对应的维护提交上完成[环境准备](../../.github/CONTRIBUTING.md)，运行以下命令。后续版本以各自工作开始前的基准为准。

```bash
base=cf8d7167758f472abe591e3efb7a6ff495de311f
review=$(mktemp -d)
bash tools/verify.sh docs "$base" "$review"
python3 tools/compare_visual.py docs/visual-baseline "$review/visual"
```

独立接手时只提供仓库与演练题。在隔离副本尝试查一条待核歌曲、推演目录迁址、模拟丢失一项旧资料。检查能否判断版本、来源、测试、发布边界和回退方法。不得让测试数据进入正式仓库。

后续有实质流程变更时，在本目录新增规范版本记录，从 [HANDOFF.md](../../HANDOFF.md) 指向当前版。每次网站发布无需另升规范版本。实际合入、部署和复查状态以 Git 历史、[Actions](https://github.com/imas-atlas/imas-atlas.github.io/actions) 和交付说明为准。

[GitHub 分享预览图](../social-preview.jpg)使用站内图标、首页与月历的浏览器截图。更新仓库分享图时使用独立图片文件，保持网站原素材不变。

## 首次交接验证

- 以网站 V2.5.1 的发布提交为基准。原库 1,995 个文件中仅重整 README、AGENTS 和更新手册，其余 1,992 个文件逐字节一致。资料差异清单为空。
- 本地将全量验收按 29 组并行调度，包括双端逐人回归、离线打包和离线交互。390 与 1440 像素各查 389 份档案、1,037 张图像和 238 份签名。六种视口共实拍 84 张，另将 20 张双端基准与重新采集的结果对照。手机使用 Chromium 触屏模拟，无实体设备测试。
- 无聊天上下文的独立维护者在隔离副本实际移除一条原唱依据。差异检查指出具体路径，原有结构检查同时报告原唱证据数从 82 降为 81。恢复后两项均通过。演练还发现采集和验收目录容易混用，故在手册与脚本中分开二者。
- 本轮只检查现有记录的继承、一致性和防误改能力，未重新访问每个外部资料来源。浏览器与字体环境差异仍需结合原图核实。
