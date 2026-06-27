const { formatPrice } = require('../utils/money');

function PriceList(items) {
  return items
    .map((i) => `<li>${formatPrice(i.cents, i.currency)}</li>`)
    .join('');
}

module.exports = { PriceList };
