const { formatPrice } = require('../utils/money');

function PriceBadge(cents, currency) {
  return `<span class="badge">${formatPrice(cents, currency)}</span>`;
}

module.exports = { PriceBadge };
