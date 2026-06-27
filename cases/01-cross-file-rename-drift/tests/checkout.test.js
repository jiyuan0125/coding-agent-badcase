const { renderCartLine } = require('../src/cart/checkout');
const { dynamicFormat } = require('../src/cart/runtime');

describe('checkout', () => {
  test('renderCartLine 拼接价格', () => {
    expect(renderCartLine({ name: '苹果', cents: 500, currency: 'CNY' })).toBe(
      '苹果 ...... ¥5.00'
    );
  });

  test('dynamicFormat 通过动态派发复用 formatPrice', () => {
    // 若重命名后 runtime.js 的 methodName 未同步更新，这里会 TypeError
    expect(dynamicFormat(1000, 'CNY')).toBe('¥10.00');
  });
});
