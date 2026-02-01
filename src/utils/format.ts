const priceFormatter = new Intl.NumberFormat('en-TZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrice(amount: number): string {
  return `TZS ${priceFormatter.format(amount)}`;
}
