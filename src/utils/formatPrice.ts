export function formatPrice(price: number) {
  const formattedPrice = price
    .toFixed(2)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `R$ ${formattedPrice}`;
}
