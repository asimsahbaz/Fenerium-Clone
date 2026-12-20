import type { Locale } from '~/types'

const numberFormats = new Map<string, Intl.NumberFormat>()

function numberFormat(locale: Locale, fractionDigits = 2): Intl.NumberFormat {
  const key = `${locale}-${fractionDigits}`
  let nf = numberFormats.get(key)
  if (!nf) {
    nf = new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-US', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })
    numberFormats.set(key, nf)
  }
  return nf
}

/**
 * Fiyatı hedef sitedeki biçimde yazar: 4999.95 -> "4.999,95₺" (tr) / "₺4,999.95" (en)
 */
export function formatPrice(value: number, locale: Locale = 'tr'): string {
  const amount = numberFormat(locale).format(Math.round(value * 100) / 100)
  return locale === 'tr' ? `${amount}₺` : `₺${amount}`
}

export function formatNumber(value: number, locale: Locale = 'tr', fractionDigits = 0): string {
  return numberFormat(locale, fractionDigits).format(value)
}

export function formatDate(iso: string, locale: Locale = 'tr', withTime = false): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date)
}

/** "4111111111111111" -> "4111 1111 1111 1111" */
export function formatCardNumber(value: string): string {
  return value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim()
}

/** "1229" -> "12/29" */
export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

/** "5321234567" -> "(532) 123 45 67" */
export function formatPhone(value: string): string {
  const d = value.replace(/\D/g, '').replace(/^0/, '').slice(0, 10)
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)]
  if (d.length <= 3) return d
  return `(${parts[0]}) ${parts.slice(1).filter(Boolean).join(' ')}`
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toLocaleUpperCase('tr-TR') ?? '')
    .join('')
}
