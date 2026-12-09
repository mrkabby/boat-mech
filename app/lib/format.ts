const cedi = new Intl.NumberFormat('en-GH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a number as Ghana cedis, e.g. GH₵ 3,600.00 */
export function formatPrice(value: number | undefined | null) {
  return `GH₵ ${cedi.format(Number(value) || 0)}`;
}
