# 双端视觉基线

V2.7.1 用 Chromium 158.0.8127.0 重拍作品库首屏的桌面与手机两张参照。对照[改动前原图](https://github.com/imas-atlas/imas-atlas.github.io/tree/dca59a359b5bf324a93d90eb815f02b9a1ad4749/docs/visual-baseline)，复核搜索框、完整标题、封面与同宽占位。其余 22 张及像素阈值沿用。

[设计规范](../DESIGN-SYSTEM.md) · [截图清单和校验值](index.json) · [拍摄脚本](../../tools/visual_baseline.cjs) · [对比脚本](../../tools/compare_visual.py)

V2.7.0 的主导航改为首页、人物图鉴、作品、歌曲和 Live。新增作品库与分集页，保留历史、关系和其余页面检查。比较时对照[更新前截图](https://github.com/imas-atlas/imas-atlas.github.io/tree/5dd3bf1f9ebb0e5dee1d8464f7b09b3134b4c2a7/docs/visual-baseline)核实非导航区域。

V2.6.5 对照[改版前参照](https://github.com/imas-atlas/imas-atlas.github.io/tree/8e0b07a043312e183c98053e30ab686e88739f11/docs/visual-baseline)复核首页、搜索、地图、关系、歌曲、Live、日历、目录与桌面星耀季节的入口、字号和筛选区。只更新这些视图，保留水嶋咲两张和手机星耀季节。新版日历与其他视图均采用 Chromium 151。

V2.6.2 只替换「站点与社群」两张原图，反映五类导航、辅助说明与筛选栏。其余 18 张参照保持不变。[旧版参照](https://github.com/imas-atlas/imas-atlas.github.io/tree/750f42beca3c5bfe33e98dc393de5c52c21e36b4/docs/visual-baseline)可用于追溯原布局。

V2.5.2 复核了页面顶部的粗斜体站标以及公演图和窄屏余数。17 个场次中，基线所用 Tropical Land 第二天改用巡演主图。19 人的手机摘要显示 4 张头像和「+15」。在 84 张截图中检查页面布局和差异后，更新包含站标的 18 张参照。月历不受影响，保留[旧版原图](https://github.com/imas-atlas/imas-atlas.github.io/tree/62ed9eccb554b8eb342a2d2f91a602e42c0560ca/docs/visual-baseline)。每张 PNG 直接取自页面，没有拼接、补绘或清除界面元素。固定人物、曲目与场次用于重现布局。借用这些图做说明时请保留原有署名、作品名称和身份。

| 页面和操作 | 1440 × 900 | 390 × 844 | 复核重点 |
| --- | --- | --- | --- |
| 首页，首次访问 | [桌面](home-desktop.png) | [手机](home-mobile.png) | 六企划卡、语言切换、导航和搜索框 |
| 首页输入 `MOIW` | [桌面](search-desktop.png) | [手机](search-mobile.png) | 候选类型、日期、查看全部结果 |
| 作品库 | [桌面](works-desktop.png) | [手机](works-mobile.png) | 筛选、分集横列、作品类型 |
| 动画分集 | [桌面](episode-desktop.png) | [手机](episode-mobile.png) | 主要人物、剧透折叠、歌曲 |
| 企划全景图 | [桌面](map-desktop.png) | [手机](map-mobile.png) | 六个节点、缩放控件、介绍和问答 |
| 星耀季节初始阵容 | [桌面](starlit-desktop.png) | [手机](starlit-mobile.png) | 三席轮换、阵容切换和计数 |
| SideM 人物档案 | [桌面](profile-desktop.png) | [手机](profile-mobile.png) | 构图、读音、声优、五项档案字号 |
| 765 本家人物关系 | [桌面](relations-desktop.png) | [手机](relations-mobile.png) | 关系图、图例、关系手记入口 |
| 联合曲 CRYST@LOUD | [桌面](song-desktop.png) | [手机](song-mobile.png) | 录音与舞台记录、演唱阵容、创作者 |
| 灰姑娘女孩 Live | [桌面](live-desktop.png) | [手机](live-mobile.png) | 长标题、DAY2、演出歌单和场次切换 |
| 首页点「iM@S 日历」 | [桌面](calendar-desktop.png) | [手机](calendar-mobile.png) | 日本日期、筛选、生日及关联条目 |
| 站点与社群 | [桌面](links-desktop.png) | [手机](links-mobile.png) | 分类、筛选、收藏与子目录入口 |

## 重新拍摄

先按[贡献指南](../../.github/CONTRIBUTING.md)安装测试依赖。从仓库根目录执行下面的命令。Playwright 默认使用配套 Chromium，也可将 `CHROMIUM` 环境变量设为现有浏览器的路径。每轮使用仓库外的新空目录，禁止把输出路径设在站内或直接指向参考图。

```sh
export NODE_PATH="$PWD/tools/qa/node_modules"
review=$(mktemp -d ../atlas-visual-XXXXXX)
node tools/visual_baseline.cjs --output "$review/quick" --quick --check
```

- **快速模式**　重拍上表 24 张。每次访问独立、空白的浏览器存储，从本地文件进入。等待目标界面、字体和视口内图片就绪，检查脚本错误、文档和打开弹窗的宽度。
- **完整模式**　去掉 `--quick` 后加拍 1920 × 1080、768 × 1024、844 × 390、320 × 720 四种视口的同一组页面。另在桌面和手机各加拍 12 个状态，包括机构两页、入坑路线、时间线、辞典、四类人物目录、创作者、切换立绘和作者声明。总计 96 张，均附在本轮输出目录的 `index.json` 中。
- **比较范围**　`--check` 自动比对仓库中保存的 24 张。另 72 张须人工复核或用两次完整输出比对。省略 `--check` 仅采集，保留实际结果供排查。

要核查改动前后的全部页面，在两个版本上分开拍摄。下面的命令在同一终端运行，前后两次使用相同的 `review` 目录。先在改动前执行第一行，改动完成后执行后两行。

```sh
node tools/visual_baseline.cjs --output "$review/before"
node tools/visual_baseline.cjs --output "$review/after"
python3 tools/compare_visual.py "$review/before" "$review/after"
```

## 环境和结果解释

本次采集使用 Debian 13、Node 24.24.0、Playwright 1.62.1、Chromium 151.0.7922.34（月历为 131.0.6778.0）、Pillow 13.0.0 和 Noto Sans CJK SC。站内英文使用内嵌字体。浏览器设为 `zh-CN`，简体、浅色、降低动态效果、设备像素比 1。时钟固定在日本时间 2027-01-01 12:00，保证日历和轮换顺序可比。手机、横屏及平板使用浏览器的触屏与移动视口模拟，真机软键盘、系统字号和浏览器栏需另行验证。

- 对比会校验清单、图片尺寸、SHA-256、入口及拍摄条件。文件缺失、损坏、重复或场景不一致时先处理采集问题。不同浏览器版本会输出提示。
- 单个像素任一 RGB 通道相差超过 24 计为变化。变化达到整图的 0.5%，或任一抽查的 96 × 96 区域达到 15%，工具列出需复核的文件并返回非零退出码。输出中的 `bounds` 是发生变化的外接矩形，顺序为左、上、右、下。微小差异也可能影响文字与焦点，请逐张查看。
- 若多页同时出现细微文字偏移，先核实字体、浏览器和缩放。在同一环境分别拍摄旧版和新版，区分环境差异、预期内容更新与界面回归。避免通过放宽阈值或隐藏元素消除差异。
- 只有在预期变化已获确认、页面和交互都已复核时，才以快速模式的原图更新受影响文件，逐项同步清单、环境记录和版本依据。提交前重跑 `--quick --check`，检查 README 中的引用，并记录差异原因。其他原图和日志保存在仓库外，避免附带本地路径、个人信息或浏览器存储。

### 浏览器版本差异

GitHub 的 Ubuntu 24.04 和本地环境可能采用不同的文字抗锯齿方式。V2.5.2 在本地启用 RGB 次像素渲染后复现了[候选检查的文字边缘差异](https://github.com/imas-atlas/imas-atlas.github.io/actions/runs/53093743729)。采集器用 `--disable-lcd-text` 固定为参考图所用的灰阶抗锯齿。此参数仅用于截图对比，用户浏览器和其他交互测试保留各自的渲染设置。参考图、比较范围和阈值均保持不变。

Chromium 151 对滚动容器内被裁掉的延迟加载图片可能一直不发起解码。仅用元素矩形与窗口比较，会误把这些头像当成可见图片。采集器使用 IntersectionObserver 计入上层容器的裁切，仍对每张可见图片执行解码。字体、可见图片和动画帧共用 20 秒等待上限，超时或解码失败会报告对应页面和设备并使验收失败。检查过程不改变网页或图片的加载属性。
