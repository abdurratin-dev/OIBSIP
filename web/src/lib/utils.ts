export { cn } from "cn";

/**
 * Format a numeric amount as a USD currency string.
 * Temporary formatting utility — replace with backend-provided values when available.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}
