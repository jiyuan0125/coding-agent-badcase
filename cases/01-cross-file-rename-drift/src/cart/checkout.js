const { formatPrice } = require('../utils/money');

// 显式调用 —— 常规引用（对照项）
function renderCartLine(item) {
  const price = formatPrice(item.cents, item.currency);
  return `${item.name} ...... ${price}`;
}

module.exports = { renderCartLine };
