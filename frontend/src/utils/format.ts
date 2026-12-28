export const APP_LOCALE = 'en-IN';

const currencyFormatter = new Intl.NumberFormat(APP_LOCALE, {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat(APP_LOCALE, {
  maximumFractionDigits: 0,
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/** Compact INR for chart axis ticks: ₹86.5k, ₹12.8L, ₹1.2Cr. */
export function formatCompactCurrency(value: number): string {
  if (value >= 10_000_000) {
    return `₹${trimDecimal(value / 10_000_000)}Cr`;
  }
  if (value >= 100_000) {
    return `₹${trimDecimal(value / 100_000)}L`;
  }
  if (value >= 1_000) {
    return `₹${trimDecimal(value / 1_000)}k`;
  }
  return `₹${Math.round(value)}`;
}

function trimDecimal(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatPercent(value: number, options?: { signed?: boolean }): string {
  const raw = Math.round(value * 10) / 10;
  const rounded = Object.is(raw, -0) ? 0 : raw;
  const prefix = options?.signed && rounded > 0 ? '+' : '';
  return `${prefix}${rounded}%`;
}

export function formatSignedPercent(value: number): string {
  return formatPercent(value, { signed: true });
}
