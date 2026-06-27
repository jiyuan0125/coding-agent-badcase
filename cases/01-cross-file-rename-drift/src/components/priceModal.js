const { formatPrice } = require('../utils/money');

function PriceModal(cents, currency) {
  return `<div class="modal">总计 ${formatPrice(cents, currency)}</div>`;
}

module.exports = { PriceModal };
