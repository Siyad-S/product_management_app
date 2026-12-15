/**
 * Formats a number in Indian numbering format with "Rs. " prefix (e.g. "Rs. 54,999").
 */
export function formatPrice(amount: number | undefined | null): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return 'Rs. 0';
  return `Rs. ${num.toLocaleString('en-IN')}`;
}
