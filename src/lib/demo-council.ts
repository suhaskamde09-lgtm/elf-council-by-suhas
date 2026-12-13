import { CurrencyCode } from '@/types/council';

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  AUD: 'A$',
};

export function formatMoney(
  amount: number | null | undefined,
  currency: CurrencyCode
): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return 'Check price on Amazon.in';
  }
  const sym = CURRENCY_SYMBOLS[currency] ?? '₹';
  return `${sym}${Math.round(amount).toLocaleString()}`;
}
