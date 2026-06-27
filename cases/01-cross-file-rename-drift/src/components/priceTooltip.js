const { formatPrice } = require('../utils/money');

function PriceTooltip(cents, currency) {
  return `title="折后价 ${formatPrice(cents, currency)}"`;
}

module.exports = { PriceTooltip };
