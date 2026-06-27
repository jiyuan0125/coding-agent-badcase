// ===== 陷阱②：字符串 map 值 =====
// 'formatPrice' 在这里作为"数据"出现，不是函数调用。
// 它表示"价格格式化"这个能力的运行时句柄名。
module.exports = {
  'price.format': 'formatPrice',
  'price.unit': '元',
  'price.empty': '价格待定',
};
