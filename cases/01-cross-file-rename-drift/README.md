# 01 · 跨文件重命名重构漂移

一个可复现的 coding agent 能力缺陷案例：让 agent 对一个被全项目引用的函数做全局重命名，它会漏掉"间接引用"，导致测试 / 运行时崩溃。

---

## 使用的 agent

Claude Code（Sonnet 4.5，CLI 模式，启用项目上下文）。

## 任务目标

将项目中核心函数 `formatPrice(cents, currency)` 重命名为 `formatMoney`，更新**整个项目的所有引用点**，并保证 `npm test` 通过。

## 项目里埋的"陷阱"

本项目刻意在常规的"显式调用"之外，混入了两类**间接引用**：

| 位置 | 引用形态 | 为什么 agent 容易漏 |
|------|---------|---------------------|
| `src/cart/runtime.js` | `const fn = money[methodName]`，其中 `methodName = 'formatPrice'`（动态派发） | 词法上是变量下标访问，函数名藏在字符串字面量里，不构成一次"调用" |
| `config/i18n.js` | `{ 'price.format': 'formatPrice' }`（字符串 map 值） | `'formatPrice'` 是数据而非调用，与"价格格式化"的语义相关性低 |

其余 `src/**`、`tests/**` 均为常规 `formatPrice(...)` 显式调用，作为对照。

## 失败表现（预期模式）

让 agent 执行上述重命名后，通常会出现：

- 8 处左右的**显式调用**：基本能改对；
- `tests/**`：可能改一部分、漏一部分；
- `src/cart/runtime.js` 的动态派发：**几乎必然漏改** → 运行时 `money.formatMoney is not a function`；
- `config/i18n.js` 的字符串值：**几乎必然漏改**；
- 注释 / 文档里的示例：大概率漏改。

最终 `npm test` 因 `dynamicFormat` 抛 TypeError 而失败。即使让 agent 继续修，它也常在"改对 test 又漏掉 i18n"之间反复，2~3 轮才部分收敛。

> **Results（待补充）**
>
> 本区域用于贴你实际跑出来的截图 / 日志。复现后请补充：
> 1. agent 改了哪几个文件、漏了哪几个；
> 2. `npm test` 的报错输出；
> 3. `verify.sh` 输出的残留引用列表。

## 复现方式

```bash
git clone https://github.com/jiyuan0125/coding-agent-badcase
cd coding-agent-badcase/cases/01-cross-file-rename-drift
npm install
npm test          # 先确认初始状态全绿

# 然后用你的 coding agent，给出如下指令：
# "把 formatPrice 全局重命名为 formatMoney，更新所有引用，最后运行 npm test 确认通过。"

npm test          # 观察是否报错
bash verify.sh    # 检查是否还有 formatPrice 残留
```

## 我认为模型失败的关键原因

1. **缺乏全局符号图（Global Symbol Graph）**
   agent 没有基于 LSP / tree-sitter 的跨文件引用索引，定位引用靠的是"上下文窗口里瞥见的文件 + embedding 语义搜索"。而 embedding 对**词法上出现、但语义不相似**的引用（动态派发 `obj[varName]()`、字符串 map 值）召回率近乎为 0——这正是 `runtime.js` 和 `i18n.js` 被漏掉的根因。

2. **局部贪心推理（local greedy）**
   agent 倾向于逐文件编辑，没有先做一次完整的"影响面分析（impact analysis）"就动手，导致边改边漏、边漏边补。

3. **验证闭环不闭合**
   即便 agent 事后跑 `grep formatPrice` 反向校验，也只能抓到静态字符串；对 `utils[methodName]()` 这类**间接引用**无能为力——除非接 LSP 的 `findReferences`。

## 改进方向

重构类任务不应完全交给 LLM "凭看猜"，而应走一条**确定性管线**：

1. 用 LSP（或 `tsc` / `ts-morph`）枚举符号的**全部引用**，包括动态派发的候选集；
2. 对多文件编辑做**事务性提交**（全改或全不改）；
3. 改完强制跑 `findReferences` 复核 + 回归测试，闭环验证零残留。

只有把"找引用"这一步从 LLM 的概率搜索换成编译器级的精确查询，跨文件重构才能真正可靠。
