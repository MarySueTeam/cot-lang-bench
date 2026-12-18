# dsh-prompt-zh（v2.1.0 · Public Sanitized）

DSH 系统提示词汉化与自定义提示词参考插件，兼容 DSH `0.2.2-rc.1+` 与 `0.3.0-rc.x`。

基于 **CoT-Lang-Bench v5 + DeepSeek-V4.1-Flash-1214（144 场）** 实证反馈，v2.1.0 将插件彻底重构为**「系统自带提示词纯翻译」与「自定义提示词文本框」两层完全解耦的 3 字段热更新配置**，所见即所得，不再在后台暗中注入任何动态中文思维链锚点。

## 配置字段（全部支持 `.volatile()` 热更新）

| 字段名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :---: | :--- |
| `translateSystemPrompt` | `boolean` | `true` | **系统自带提示词翻译开关**：仅对宿主已有静态段（规划模式、顾问、Agent Teams、PTC `run_code`、文件/搜索工具守则）、运行时上下文（`runtime-context`/`time-context`/`refreshContext`）与技能摘要做等义中文翻译，不附加任何思考语言锁或额外行为策略。 |
| `enableCustomPrompt` | `boolean` | `true` | **自定义提示词开关**：是否在系统提示词末端（`dsh-prompt-zh:custom`，`order: Number.MAX_SAFE_INTEGER`）追加自定义段；关闭时同时清理旧版 `dsh-prompt-zh:language`，零残留。 |
| `customPrompt` | `string` (`textarea`) | 中性通用中文回复提示 | **自定义提示词正文（多行文本框）**：原样追加至系统提示词末端，绝不经过翻译器或正则过滤；**显式清空或仅留空白等价于关闭自定义段，绝不回填默认值**。 |

### 可选中文思考锁参考片段（按需粘贴进 `customPrompt`）

若需要在中文长文档审计 / 业务分析场景对 DeepSeek-1214 显式启用中文内部思考，可直接将下句粘贴至 `customPrompt` 文本框；切换到重代码或纯符号数学场景时关闭 `enableCustomPrompt` 或改为仅约束最终中文回复即可：

```text
请全程使用中文进行内部思考并回答（代码标识符、报错原文、命令名与数学符号可保留原文）。
若复核增删条目或修订中间值，发稿前须重算全部汇总计数/合计并核对编号前缀、正负号与格式契约。
```

## 设置入口（DSH Web UI 内联设置面板）

内置 `client.js` 通过 `plugins.bundle.config` 槽位直接挂载到 **DSH 插件管理 → 本插件详情页**，提供两个独立开关（`系统自带提示词翻译` / `启用自定义提示词`）与多行 `自定义提示词正文` 文本框（含保存 / 清空 / 恢复默认），所有修改实时热更新，无需重启插件。

## 验证命令

```powershell
node --check index.js
node --check index-v5.js
node --check client.js
node --test --test-isolation=none test/prompt-zh.test.mjs test/client.test.mjs
```
