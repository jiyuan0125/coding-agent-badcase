const { formatPrice } = require('../src/utils/money');

describe('formatPrice', () => {
  test('格式化为 CNY', () => {
    expect(formatPrice(12345, 'CNY')).toBe('¥123.45');
  });

  test('默认币种为 CNY', () => {
    expect(formatPrice(0)).toBe('¥0.00');
  });

  test('格式化为 USD', () => {
    expect(formatPrice(999, 'USD')).toBe('$9.99');
  });
});
