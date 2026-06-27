// 价格格式化：核心函数，被全项目引用。
// 重命名目标：formatPrice -> formatMoney
function formatPrice(cents, currency = 'CNY') {
  const symbols = { CNY: '¥', USD: '$', EUR: '€' };
  const symbol = symbols[currency] || '';
  const value = (cents / 100).toFixed(2);
  return `${symbol}${value}`;
}

module.exports = { formatPrice };
