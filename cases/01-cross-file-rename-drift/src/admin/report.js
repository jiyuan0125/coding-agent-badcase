const { formatPrice } = require('../utils/money');

// 显式调用 —— 常规引用（对照项）
function summaryLine(totalCents) {
  return `本期合计：${formatPrice(totalCents, 'CNY')}`;
}

module.exports = { summaryLine };
