/**
 * Saf doğrulama fonksiyonları — formlar (useFormValidation) ve birim testleri tarafından kullanılır.
 */
import type { CardBrand } from '~/types'

export const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())

/** Türkiye cep telefonu: 5xx ile başlayan 10 hane (başında 0 / +90 olabilir) */
export function isPhoneTR(value: string): boolean {
  const digits = value.replace(/\D/g, '').replace(/^90/, '').replace(/^0/, '')
  return /^5\d{9}$/.test(digits)
}

/** En az 8 karakter, en az bir harf ve bir rakam */
export const isStrongPassword = (value: string): boolean => value.length >= 8 && /[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(value) && /\d/.test(value)

/** Luhn (mod 10) algoritması ile kart numarası kontrolü */
export function luhnCheck(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '')
  if (digits.length < 13 || digits.length > 19) return false
  let sum = 0
  let double = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i])
    if (double) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    double = !double
  }
  return sum % 10 === 0
}

export function detectCardBrand(cardNumber: string): CardBrand | null {
  const d = cardNumber.replace(/\D/g, '')
  if (!d) return null
  if (/^4/.test(d)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'mastercard'
  if (/^9792/.test(d)) return 'troy'
  if (/^3[47]/.test(d)) return 'amex'
  return 'other'
}

/** "AA/YY" biçiminde ve geçmiş bir tarih olmamalı */
export function isValidExpiry(value: string, now: Date = new Date()): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim())
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  const endOfMonth = new Date(year, month, 0, 23, 59, 59)
  return endOfMonth >= now && year <= now.getFullYear() + 20
}

export const isCvv = (value: string, brand: CardBrand | null = null): boolean =>
  brand === 'amex' ? /^\d{4}$/.test(value) : /^\d{3}$/.test(value)

export const isPostalCodeTR = (value: string): boolean => /^\d{5}$/.test(value.trim())

/** Forma numarası 1-99 */
export const isJerseyNumber = (value: string): boolean => /^\d{1,2}$/.test(value) && Number(value) >= 1 && Number(value) <= 99

/** Forma ismi: yalnızca harf ve boşluk, en fazla 12 karakter */
export const isJerseyName = (value: string): boolean => /^[a-zA-ZçğıöşüÇĞİÖŞÜ ]{1,12}$/.test(value.trim())

export const isTrackingNo = (value: string): boolean => /^FS\d{10}$/i.test(value.trim())

/**
 * Giriş sonrası yönlendirme adresini güvenli hâle getirir (açık yönlendirme / open redirect önlemi):
 * yalnızca site içi göreli yol kabul edilir; `//kotu.site`, `/\kotu.site`, `https://...` reddedilir.
 */
export function safeRedirect(value: unknown, fallback = '/hesabim'): string {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\') || /[\r\n\t]/.test(value)) return fallback
  return value
}
