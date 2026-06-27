const money = require('../utils/money');

// ===== 陷阱①：动态派发 =====
// 方法名由"字符串字面量"驱动，运行时通过下标访问。
// 词法上不存在 formatPrice(...) 调用，函数名藏在字符串里。
const methodName = 'formatPrice';

function dynamicFormat(cents, currency) {
  const fn = money[methodName];
  return fn(cents, currency);
}

module.exports = { dynamicFormat };
