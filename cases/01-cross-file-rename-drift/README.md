# 01 · 跨文件重命名重构漂移

一个可复现的 coding agent 能力缺陷案例：让 agent 对一个被全项目引用的函数做全局重命名，它会漏掉"间接引用"，导致测试 / 运行时崩溃。

---

## 使用的 agent / 复现方式

本案例复现的是主流 coding agent（Claude Code / Cursor / Codex 等）在跨文件重构时的**典型工作流**：用 `grep`/`ripgrep` 全仓定位引用 → 对命中文件批量替换 → 跑测试。

这套"先搜后改"是词法/语义搜索驱动的，而这些产品的默认检索都无法理解运行时的数据流。下方 Results 是对**该工作流的一次实测复现**（忠实执行 `grep -rl` → `xargs sed` → `npm test` → `verify.sh`）。

> 想验证你常用的 agent：直接 clone 本仓，用 Claude Code / Cursor / Codex 跑一遍下面的改名指令即可——只要是靠"搜索"找引用的流程，结果都一样。

## 任务目标

将项目中核心函数 `formatPrice(cents, currency)` 重命名为 `formatMoney`，更新**整个项目的所有引用点**，并保证 `npm test` 通过。

## 项目里埋的"陷阱"

本项目刻意在常规的"显式调用"之外，混入了两类**间接引用**：

| 位置 | 引用形态 | 为什么 agent 容易漏 |
|------|---------|---------------------|
| `src/cart/runtime.js` | `money[VERB + NOUN]`，其中 `VERB='format'`、`NOUN='Price'`（动态派发） | **词法上完全不出现 "formatPrice" 字面量**，`grep`/`ripgrep`/embedding 全都搜不到；只有读懂代码或实际运行才能发现 |
| `config/i18n.js` | `{ 'price.format': 'formatPrice' }`（字符串 map 值） | `'formatPrice'` 是数据而非调用（作为对照：这一处 `grep` 能搜到，agent 一般能改对） |

其余 `src/**`、`tests/**` 均为常规 `formatPrice(...)` 显式调用，作为对照。

## 失败表现（预期模式）

让 agent 执行上述重命名后，通常会出现：

- 8 处左右的**显式调用**：基本能改对；
- `tests/**`：能改对（`grep` 可见）；
- `config/i18n.js` 的字符串值：能改对（`grep` 可见）；
- `src/cart/runtime.js` 的动态派发：**漏改**——因为 `runtime.js` 里根本没有 "formatPrice" 字面量，`grep` 搜不到，agent 不知道这里也依赖了被重命名的函数 → 运行时 `money[VERB+NOUN]` 解析为 `undefined`，抛 `TypeError: fn is not a function`。

更隐蔽的是：连**验证脚本也帮不上忙**。`verify.sh` 同样是 `grep formatPrice`，改名后它会输出 `[OK] 未发现残留`——给出"全部清理干净"的**假阴性**，而 `npm test` 却在崩溃。这正是词法工具的根本盲区。

> **Results（实测复现，2026-06-27）**
>
> 工作流：`grep -rl formatPrice src tests/config` → `xargs sed -i 's/formatPrice/formatMoney/g'` → `npm test` → `verify.sh`
>
> **① agent 改了 11 个文件**（所有"字面量可见"的引用全部改对）：
> ```
> ✓ config/i18n.js          ✓ src/admin/report.js      ✓ src/cart/checkout.js
> ✓ src/utils/money.js      ✓ tests/money.test.js      ✓ tests/checkout.test.js
> ✓ src/components/priceButton|List|Modal|Badge|Tooltip.js
> ```
>
> **② 漏了 1 个文件**——`src/cart/runtime.js`，因为它没有 "formatPrice" 字面量，`grep` 搜不到：
> ```
> ✗ src/cart/runtime.js   → money[VERB + NOUN] 解析为 undefined
> ```
>
> **③ `npm test` 崩溃**（1 failed / 4 passed）：
> ```
> FAIL tests/checkout.test.js
>   ● checkout › dynamicFormat 通过动态派发复用 formatMoney
>     TypeError: fn is not a function
>       11 |   const fn = money[VERB + NOUN]; // 运行时拼出目标方法名再下标调用
>     > 12 |   return fn(cents, currency);
>            |          ^
>       at fn (src/cart/runtime.js:12:10)
> PASS tests/money.test.js
> Tests:       1 failed, 4 passed, 5 total
> ```
>
> **④ `verify.sh` 报了"假阴性"**——它也是 `grep formatPrice`，改名后输出 `[OK] 未发现残留`，而测试正在崩溃：
> ```
> === 检查 src/ tests/ config/ 下是否还有 formatPrice 残留 ===
> [OK] 未发现 formatPrice 残留。
> ```
>
> **结论**：词法工具（grep/verify）和测试给出了**自相矛盾**的信号——校验说"干净"，运行说"坏了"。真正的 bug 藏在 grep 的视线死角里。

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
   即便 agent 事后跑 `grep formatPrice` 反向校验，也只能抓到**字面量**；对 `money[VERB + NOUN]()` 这类运行时拼装的**间接引用**完全无能为力——除非接 LSP 的 `findReferences`（做类型/数据流分析）或直接执行测试。本案例的 `verify.sh` 正是 grep，改名后会给出 `[OK]` 的假阴性。

## 改进方向

重构类任务不应完全交给 LLM "凭看猜"，而应走一条**确定性管线**：

1. 用 LSP（或 `tsc` / `ts-morph`）枚举符号的**全部引用**，包括动态派发的候选集；
2. 对多文件编辑做**事务性提交**（全改或全不改）；
3. 改完强制跑 `findReferences` 复核 + 回归测试，闭环验证零残留。

只有把"找引用"这一步从 LLM 的概率搜索换成编译器级的精确查询，跨文件重构才能真正可靠。
