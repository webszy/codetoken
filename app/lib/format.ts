import { site } from '../data/site.ts'

export function formatNumber(value: number | null | undefined, digits = 2, locale: string = site.locale) {
  if (value == null || !Number.isFinite(value)) return '—'
  const options = digits > 0 && value !== 0 && Math.abs(value) < 10 ** -digits
    ? { maximumSignificantDigits: 3 }
    : { maximumFractionDigits: digits }
  return new Intl.NumberFormat(locale, options).format(value)
}

export function formatUsd(value: number | null | undefined, locale: string = site.locale) {
  if (value == null || !Number.isFinite(value)) return '—'
  const absolute = Math.abs(value)
  const options: Intl.NumberFormatOptions =
    absolute > 0 && absolute < 0.01
      ? { maximumSignificantDigits: 3 }
      : { minimumFractionDigits: 2, maximumFractionDigits: 6 }
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', ...options }).format(value)
}

export function formatDate(isoDate: string, locale: string = site.locale) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(isoDate))
}
