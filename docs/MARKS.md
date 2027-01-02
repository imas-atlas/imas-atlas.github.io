# 官方标识、签名与作品宣传图

日区图标单列[两平台登记](../reviews/store-icons.json)，原始和本地 SHA-256 分开，统一像素摘要用于识别同图换址。按[只读周检和冻结步骤](releases/maintenance-v1.7.md)核对。作品主图可来自发行方的对应 CDN，校验页与资源域名对。收录特典的封面注明具体版本，未证实的图片保留占位。

## 作品宣传图

从对应作品或发行方的官方页面确认原图、标题和适用版本。网页分享图也要核实画面，留意官网改版、系列共图及不同季度。只做整幅等比缩小和压缩，保留完整构图和原有署名，不用 AI 制作、补绘或修复。没有合适图像时直接排版展示媒介和标题。

将 WebP 放在 `assets/works/`，以图像键登记[原页面、原图地址与本地文件摘要](../reviews/works-art.json)，用[作品记录](../data/works.js)的 `art` 引用。用 `sha256sum assets/works/V004.webp` 可复核该文件的 SHA-256。更换文件时检查所有引用该键的作品，在目录卡、详情页和断网单文件中查看。其他素材的取景、透明通道或签名分离方法不适用于作品图。

## 收录范围

V2.0 收录 238 位角色的单色签名、7 个事务所与学校标识、7 个企划或作品标识和 30 个组合标识。统计以角色 ID 和标识键为准。原图、原始页面及版本随各条数据一同维护。

| 来源 | 数量 | 处理方式 |
| --- | ---: | --- |
| [灰姑娘女孩官网](https://cinderellagirls.idolmaster-official.jp/idol/) | 190 | 从角色各自的透明签名 PNG 中分离笔画与发光效果 |
| [闪耀色彩官网](https://shinycolors.idolmaster-official.jp/idol/) | 28 | 从组合下每位成员的签名 PNG 中提取单色笔画 |
| [星耀季节官网](https://starlit-season.idolmaster.jp/idol/) | 20 | 核对电脑和手机两版立绘，按各自的描边颜色分离签名。包括本家 13 位、百万现场 6 位及奥空心白 |

签名保留原始像素比例，去除外发光或彩色描边后以透明背景、白色笔画储存。单色图用于单独鉴赏，查看原始颜色和上下文请打开来源。分离过程不涉及重描、补笔或生成。原立绘的全图不添加签名、人物名或背景图层。原立绘本身含签名时，保留原状。

## 使用哪个标识

- 765 为《百万现场！》官方发布的方形头像中的长方形标识。283 取自 283PRODUCTION STYLE，315 取自官方 315!!!SHOP 活动物料，876 取自 vα-liv 官方公函，961 取自事务所官网。初星学园使用官网校徽。事务所背景均只保留标识的单色形状。
- 346 源自[《灰姑娘女孩》电视动画设定页](https://imas-cinderella.com/world/)，仅适用于动画版的 346 事务所。初星学园校徽不适用于极月学园。不要根据企划给所有人物推定所属事务所。
- 组合图分别来自 [SideM 官网](https://idolmaster-official.jp/sidem/idol/) 的 16 组、[闪耀色彩官网](https://shinycolors.idolmaster-official.jp/idol/)的 8 组及[灰姑娘女孩电视动画官网](https://imas-cinderella.com/character/)的 6 组。保留作品各自的官方版本。
- 企划和作品图中，五张来自系列官方偶像名鉴，本家天使图案和《星耀季节》来自该作官网。百万现场图标为 Theater Days 版。

## 更新与复核

1. 从官方角色页、游戏或动画官网、发行方发布的原始图像核对角色名、作品、ID 和版本。保留可回查的网址。来源存疑、图像模糊、笔画残缺或与服装重叠而无法准确分离时，保持空缺。严禁 AI 生成、修补、扩图、超分辨率和字体替代。
2. `data/marks.js` 初始化 `window.NAVI_MARKS`。事务所或学校用 `logos`，企划与作品用 `brands`，组合用 `groups`。组合键严格对应 `data/catalog.js` 的 `g.name`。签名在 `data/signs1.js` 至 `data/signs4.js`，各文件向 `NAVI_MARKS.signs` 写入以角色 ID 为键的数组。每个 ID 只能在一个文件出现。真正不同的官方版本放在同一数组。
3. 标识与签名均保留 `src`、`url`、`label`、`width`、`height`。内嵌图使用 WebP 数据地址，`url` 存官方原图，`page` 存官方介绍页，`alternate` 存另一版原图，`version` 可标明出处。若需扩充分片，同步检查加载顺序、离线打包和文件清单。
4. 以浅色和深色背景检查缩略图与单独放大效果。逐一比对官方笔画的首尾、小点、装饰、假名和大小写。禁止把人物衣物或背景纤维混进签名。核对手机与电脑端完整立绘、单独签名和来源链接。缺少签名时不显示空按钮。
5. 更新统计并记录本次变更。下方命令可在网站源码目录中核对数量、ID、组合键、原图地址和分片间的重复项。它只检查数据结构，视觉复核仍需单独完成。

```sh
node <<'NODE'
const fs = require('node:fs'), assert = require('node:assert/strict')
global.window = {}
require('./data/catalog.js')
require('./data/marks.js')
const marks = window.NAVI_MARKS
const ids = new Set(window.IMAS.idols.map(x => String(x.i)))
const groups = new Set(window.IMAS.groups.map(x => x.name))
for (const file of fs.readdirSync('data').filter(f => /^signs\d+\.js$/.test(f)).sort()) {
  const prior = {...marks.signs}
  require('./data/' + file)
  for (const id of Object.keys(prior)) assert.equal(marks.signs[id], prior[id], id)
}
for (const id of Object.keys(marks.signs)) assert(ids.has(id), id)
for (const group of Object.keys(marks.groups)) assert(groups.has(group), group)
for (const [kind, map] of Object.entries(marks)) {
  console.log(kind, Object.keys(map).length)
  for (const item of Object.values(map).flat()) {
    assert.equal(new URL(item.url).protocol, 'https:')
    assert(item.label && item.width > 0 && item.height > 0)
    assert(item.src.startsWith('data:image/webp;base64,'))
  }
}
NODE
```
