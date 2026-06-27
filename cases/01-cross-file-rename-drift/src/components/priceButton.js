const { formatPrice } = require('../utils/money');

function PriceButton({ cents, currency }) {
  return `<button>${formatPrice(cents, currency)}</button>`;
}

module.exports = { PriceButton };
