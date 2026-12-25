import { APP_LOCALE } from './format';

const longDateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const mediumDateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const shortDateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  day: 'numeric',
  month: 'short',
});

/** Local-time start of day. Keeps date math stable across timezones. */
export function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function addDays(date: Date, days: number): Date {
  const copy = startOfDay(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** ISO date key (YYYY-MM-DD) in local time. */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parse a local ISO date key (YYYY-MM-DD) as local midnight. */
export function fromISODate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** ISO date key for a day offset from a reference date (default: today). */
export function isoDateFromToday(offsetDays: number, reference: Date = new Date()): string {
  return toISODate(addDays(reference, offsetDays));
}

export function formatLongDate(date: Date): string {
  return longDateFormatter.format(date);
}

export function formatMediumDate(isoDate: string): string {
  return mediumDateFormatter.format(fromISODate(isoDate));
}

export function formatShortDate(isoDate: string): string {
  return shortDateFormatter.format(fromISODate(isoDate));
}

export function formatTimestamp(date: Date): string {
  return `${mediumDateFormatter.format(date)}, ${date.toLocaleTimeString(APP_LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}
