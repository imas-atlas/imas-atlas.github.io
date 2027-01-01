# 按来源安排核查，按对象保留结论

[维护手册](MAINTENANCE.md) · [接手指南](../HANDOFF.md) · [工具](../tools/evidence.py)

一个页面可以给多人提供资料。核查同一页面时可以共享本轮完整页面记录，每个人的原网址、锚点、所属和身份仍要分别确认。歌曲按曲库键、企划、版本及实际署名判断。官方资料用来确认作品，社区简称另找能对应原曲的真实用例。镜像或转载只算同一来源。没有可靠证据的称呼保留待核，不按企划热度分配核查机会。

## 离线试跑

在仓库根目录执行。正式任务沿用开始前已核准的基准提交，以下用当前提交作离线演练。

```bash
base=$(git rev-parse HEAD)
work=$(mktemp -d)
python3 tools/evidence.py audit "$base" "$work/start"
python3 tools/evidence.py handoff "$base" "$work/start"
python3 tools/test_evidence.py
```

默认从[人物逐站记录](../reviews/reading.json)导入所有项目。也可通过 `--input` 指定仓库外的 UTF-8 JSON 数组，新任务至少要有稳定编号 `id`、来源 `source` 和可区分同名对象的 `identity`，均为字符串。有候选地址时提供完整的公开 HTTPS 网址 `url`。一个来源下同一首歌有多个候选简称时，把候选词也放进身份字段。更换任务范围必须新建计划。

- `plan.json` 供核查者私下使用。`tasks` 按编号、来源、身份、完整原网址生成任务键。`visits` 仅合并同一来源地址，去掉片段、统一主机名大小写与默认端口，保留路径、查询参数及其顺序。核对原始锚点、文本定位或动态路由时仍按各任务完整地址逐项打开。遇到登录、限流或残页，按站点规则补查。无网址项仍保留在任务表中，从实际作品或人员资料重新找依据。
- `checkpoint.json` 只含批号、基准、当前提交及文件树、工作区变化摘要、版本、输入摘要、策略、日期、任务键、结论状态与结果摘要。不含原文、姓名、网址、路径或会话信息。摘要用于核对变化，无法代替原证据。两份文件都留在仓库外。
- 工具本身不联网、不核准公开资料、不更改截止日。默认返回 0 表示计划生成或进度复现成功。需要逐条新确认时加 `--full --strict`，有任何条目未获本轮确认则返回 2。按实际要求明确检查范围，禁止通过移除难查项换取通过。

## 分工与汇总

按 `visits` 分配工作人员。一个页面指定一人获取完整资料，多个任务共享来源时照常分别确认。每人单独交付一个结果数组，单人工作也用同样格式。将下例的占位内容替换为真实记录，日期使用本轮核查日。只读到搜索摘要、同名词或 HTTP 200 均不能填 `verified`。

```json
[
  {
    "run": "取自计划中的 run",
    "key": "取自 tasks 中的任务键",
    "identity": "与任务完全相同的身份字段",
    "url": "https://example.org/group#member",
    "finalUrl": "https://example.org/group#member",
    "status": "verified",
    "evidence": "逐项写明在最终页面确认的作品、身份特征和定位依据",
    "accessed": "2027-01-01",
    "confirmed": "2027-01-01",
    "manual": true
  }
]
```

- `verified` 须实际查看，地址变化须补 `redirect` 说明新目标及定位。可记录本次完整页面的 SHA-256 小写十六进制值 `snapshot`，仅在有完整、可重复比较的来源时填写。仅有截图摘要、网页更新时间或缓存命中不够。人工核对者对内容和证据负责，工具只能核对字段和关联。
- 未确认时填写 `blocked`、`unknown`、`missing`、`partial`、`ambiguous` 或 `changed`，提供访问日期与实际原因，省略确认日期及人工确认标记。保留原资料和旧证据。原本无网址的条目找到候选后，用含新网址的任务表另起一批。
- `original` 是首次核实日期，`accessed` 是最近一次访问日期，`confirmed` 是最近一次人工核实日期。首次日期无法追溯时留空。旧版人物台账只有统一核查日，导入时仅对历史已核项沿用为原有确认日期。不能把本次安排、访问失败或内容未变写成新确认。
- 增量比较需先按本轮证据有效期指定 `--reuse-since YYYY-MM-DD`。对照上次 `plan.json` 的 `verified` 记录，按本轮完整清单合并对象及待核项，保留 `proof` 与原有字段。确实重新取到完整页面，且核查对象与定位没有变化，才可交付 `unchanged`、`accessed`、`finalUrl`、`snapshot` 及依据。工具核对历史身份、原网址、原证据摘要、日期、最终网址和页面摘要，仅相符时标记 `HISTORY`，保留原确认日期。过期、缺证、变更或 `--full` 时改列 `REVIEW`。请求全量核对时不用历史结论代替当次确认。

```bash
python3 tools/evidence.py audit "$base" "$work/first" --resume "$work/start" --result "$work/a.json"
python3 tools/evidence.py handoff "$base" "$work/first" --result "$work/a.json"
python3 tools/evidence.py audit "$base" "$work/second" --resume "$work/first" \
  --result "$work/a.json" --result "$work/b.json"
```

由一人汇总，原始证据和分工结果分别保存。每一步重复相同的 `--input` 和策略选项。已有结论须带上所有原结果文件。相同任务重复认领、跨批次、旧结论遗漏或替换会被拦截。对已返回的争议任务进行二次核查时，保留两版依据，用新计划重新核对，禁止直接覆盖上一轮结果。

## 跨会话恢复

先在获准的私有位置保存脱敏检查点。另行妥善保存任务输入、分工结果和必要的来源记录。不要依赖随时可能失效的临时目录。接手者从相同提交恢复工作区，按任务原参数运行 `handoff`。没有原计划文件也可以用仅含 `checkpoint.json` 的目录，工具根据输入和分工结果复算进度，再用 `audit --resume` 生成新的私有任务表。

批次按北京时间自然日区分。跨日、工作树或输入已变、缺少原结果时不能直接续用本轮通过状态。保留已完成和未决清单，新建计划并重新判断时效。公开资料变更另按[数据字段说明](DATA-SCHEMA.md)和[防丢失检查](preservation.md)执行，发布前仍须独立验收。
