---
name: weekly-report
description: |
  周报制作SOP。生成高级版周报邮件（HTML+甘特图）和下周待办多维表格。
  触发词：周报、写周报、weekly report、工作总结、下周待办。
---

# 周报制作 SOP

分两阶段：邮件 → 待办表格。

---

## Phase 1: 周报邮件

### 1.1 收集素材

向用户确认本周工作内容。来源优先级：
1. 用户直接提供的工作要点
2. 上一封周报邮件中的「计划」项
3. 飞书文档/多维表格中的项目进展

整理为 10 个项目模块（参考既有周报结构）。

### 1.2 生成甘特图

1. 根据项目排期，编写 Mermaid Gantt 语法文件（见下文模板）
2. 渲染为 PNG：
```bash
npx -y @larksuite/whiteboard-cli@^0.2.11 -i diagram.mmd -o diagram.png
```
3. 时间线较长时加 `--width 1200` 避免文字截断

### 1.3 创建邮件草稿

**关键：邮件 HTML 兼容性规则**

- 禁止使用 `display:inline-block`（Outlook 和多数 webmail 会过滤）
- 禁止用白色文字 + 彩色背景做徽章（`display:inline-block` 失效后白字不可见）
- 状态标签、优先级标签一律用**带颜色的粗体纯文字**：

```html
<!-- P0 优先级 -->
<span style="font-weight:700;color:#cf1322;font-size:12px">P0</span>
<!-- P1 优先级 -->
<span style="font-weight:700;color:#d48806;font-size:12px">P1</span>
<!-- 状态标签 -->
<span style="font-size:12px;font-weight:700;color:#1a73e8">开发中</span>
```

- 内联甘特图使用 CID 引用：`<img src="cid:gantt-chart" />`

创建草稿：
```bash
lark-cli mail +draft-create --as user \
  --subject "【周报】黄禄鑫YYYYMMDD" \
  --body "$(cat email_body.html)" \
  --inline '[{"cid":"gantt-chart","file_path":"./diagram.png"}]'
```

返回的 `draft_id` 记录下来，后续操作用。

### 1.4 照抄上一周的收件人

```bash
# 搜索上一封周报
lark-cli mail +triage --as user --query "黄禄鑫上一周日期" --filter '{"folder":"SENT"}' --max 5

# 读取完整邮件获取 to/cc
lark-cli mail +message --as user --message-id "<上一封message_id>"

# 从返回的 data.to / data.cc 提取收件人，设置到新草稿
lark-cli mail +draft-edit --as user \
  --draft-id "<draft_id>" \
  --set-to "姓名 <email>" \
  --set-cc "姓名1 <email1>, 姓名2 <email2>, ..."
```

**注意**：To/CC 必须和上一封完全一致，不要增删。

### 1.5 内容校验

用 `--inspect` 导出草稿 body_text，逐模块对比上一封周报，确保：
- 所有项目模块不缺不漏
- 文档链接完整
- 进度描述完整（不缩写、不省略数字和结论）

```bash
lark-cli mail +draft-edit --as user --draft-id "<draft_id>" --inspect
```

### 1.6 修复内容

如需修改正文，创建 patch JSON：

```json
{
  "ops": [{"op": "set_body", "value": "<修正后的完整HTML>"}],
  "options": {"allow_protected_header_edits": false, "rewrite_entire_draft": false}
}
```

```bash
lark-cli mail +draft-edit --as user --draft-id "<draft_id>" --patch-file patch.json
```

### 1.7 发送

```bash
lark-cli mail user_mailbox.drafts send \
  --params '{"user_mailbox_id":"me","draft_id":"<draft_id>"}' \
  --as user --yes
```

如遇权限不足：
```bash
lark-cli auth login --scope "mail:user_mailbox.message:send"
```

---

## Phase 2: 下周待办多维表格

### 2.1 核心原则

**不要新建，不要从 CSV 导入，不要改字段类型。直接复制上一周的 Base。**

原因：
- CSV 导入会把第一列变成不可删除的主键
- `field-update` 不支持 text→datetime 等类型转换
- 自动生成的字段名和选项与参考表不一致
- 修复这些问题比复制更费时间

### 2.2 复制参考 Base 结构

```bash
# 复制结构（不带记录）
lark-cli base +base-copy --as user \
  --base-token "<上一周base_token>" \
  --name "待办追踪-周报YYYYMMDD" \
  --without-content
```

### 2.3 获取新 Base 的 table_id

```bash
lark-cli base +table-list --as user --base-token "<new_base_token>"
```

### 2.4 准备记录数据

参照 Reference Data Format 中的字段顺序，用 Python 生成 `records.json`：

```python
records = [
    {
        "fields": {
            "任务名称": "...",
            "备注": "...",
            "截止日期": 1779638400000,  # unix ms, 无截止日期则不填
            "状态": "待开始",           # 待开始/进行中/已完成/关闭
            "优先级": "P0 必须按时",    # P0 必须按时/P1 重要/P2 可延后
            "是否本周新增": "上周规划",  # 上周规划/本周新增
            "所属项目": "兴趣品类商详改版",  # 必须与已有选项完全一致
            "开始日期": 1779638400000,  # unix ms
        }
    },
    # ... 16条
]
payload = {"records": records}
```

**所属项目选项**（必须精确匹配）：
`兴趣品类商详改版` / `挂售升级一期` / `挂售二期` / `兴趣品类寄卖升级` /
`骑行品类转化分析` / `骑行改装车项目` / `小单据收敛方案` / `Q3规划` / `online问题`

日期用 `int(date(2026, m, d).strftime("%s")) * 1000` 转换为毫秒时间戳。

### 2.5 批量创建记录

```bash
lark-cli api POST \
  "/open-apis/bitable/v1/apps/<base_token>/tables/<table_id>/records/batch_create" \
  --as user \
  --data "$(cat records.json)"
```

### 2.6 验证

打开 Base URL，确认三条视图正常：
- 表格视图 — 按截止日期升序
- 看板视图 — 按状态分组
- 日历视图 — 按截止日期展示

---

## 参考模板

### Mermaid 甘特图模板

```mermaid
gantt
    title 兴趣品类项目排期总览（YYYY年M月-M月）
    dateFormat YYYY-MM-DD
    axisFormat %m/%d

    section 商详改版 ⚠
    项目上线           :done, crit, p1, 2026-05-18, 2026-05-25
    验收收尾           :active, p1, 2026-05-22, 2026-05-25
    数据分析+AB实验    :p2, 2026-05-25, 2026-06-15

    # ... 其他 section
```

### 邮件 HTML 结构

参见实际已发送的周报邮件。核心结构：
- Header（标题 + 日期）
- Risk Callout（红色警告区块）
- 甘特图（cid 内联图片）
- 项目进展详情（10个卡片，每个含状态标签 + 文档链接 + 进展/计划）
- 下周追踪待办（表格，优先级用带颜色粗体文字）
- Footer（飞书文档链接）

### 上一封周报的收件人基准

（固定，每周一致，不要改动）

---

## 踩过的坑

- `feishu-weekly-report` skill：依赖 OpenClaw 配置，与 lark-cli 不兼容，不要用
- 从 CSV 导入创建 bitable：自动生成的主键列删不掉，字段类型锁死，后期改造代价巨大
- `display:inline-block` + `color:#fff` 徽章：邮件客户端直接过滤，白字消失，用户看到空列
- text→datetime 字段转换：API 返回 `the method：OpenAPIUpdateField limited`，禁止此操作
- 往已有 bitable 里逐个改字段再填数据：比复制参考表慢 10 倍，容易出错

## 经验法则

1. **邮件**：先做简单版（纯文本）确保内容完整，再做高级版（HTML+甘特图）
2. **收件人**：照抄上一封，不增不减
3. **待办表格**：复制参考 Base → 只填记录，不动结构
4. **邮件 CSS**：颜色放文字上，不要放背景上
