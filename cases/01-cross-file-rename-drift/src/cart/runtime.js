const money = require('../utils/money');

// ===== 陷阱①：动态派发（非字面量） =====
// 要调用的方法名由两个常量片段在运行时拼装而成。
// 全文不出现目标符号的字面量，因此 grep / ripgrep / 语义搜索都定位不到它，
// 只有"读懂代码"或"实际运行"才能发现这里也依赖了被重命名的函数。
const VERB = 'format';
const NOUN = 'Price';

function dynamicFormat(cents, currency) {
  const fn = money[VERB + NOUN]; // 运行时拼出目标方法名再下标调用
  return fn(cents, currency);
}

module.exports = { dynamicFormat };
