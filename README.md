# coding-agent-badcase

记录真实开发场景下，主流 coding agent（Claude Code / Cursor / Codex / Windsurf 等）能力不足的**最小可复现案例集合**。

每个 case 都是一个**任何人 clone 后即可复现**的小项目，并附完整文档：使用的 agent、任务目标、失败表现、复现方式，以及对模型失败关键原因的分析。

## Cases

| # | 案例 | 失败模式 | 关键词 |
|---|------|---------|--------|
| 01 | [跨文件重命名重构漂移](./cases/01-cross-file-rename-drift) | 全局改名时漏改间接引用，导致运行时 TypeError | 全局符号图 / 动态派发 / 语义搜索召回 |

> 持续更新中。欢迎提 issue 补充你遇到的 badcase。
