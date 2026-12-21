/**
 * Hediye kartı yardımcıları — saf fonksiyonlar (birim testi: tests/unit/gift-card.test.ts).
 * Kart kodu yalnızca ödeme tamamlandığında (stores/checkout.ts → placeOrder) üretilir.
 */
import type { GiftCardDesign } from '~/types'

export const GIFT_CARD_AMOUNTS = [250, 500, 1000, 2500] as const
export const GIFT_CARD_DESIGNS: readonly GiftCardDesign[] = ['lacivert', 'sari', 'cubuklu']
/** Sepette hediye kartı satırlarının sabit ürün kimliği */
export const GIFT_CARD_PRODUCT_ID = 'gift-card'
export const GIFT_CARD_VALID_DAYS = 365

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
/** Biçim: FNR-XXXX-XXXX-XXXX (karışan karakterler — 0/O, 1/I — kullanılmaz) */
export const GIFT_CODE_PATTERN = /^FNR-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/

export function generateGiftCode(random: (bytes: Uint8Array) => Uint8Array = b => crypto.getRandomValues(b)): string {
  const chars = [...random(new Uint8Array(12))].map(b => ALPHABET[b % ALPHABET.length]).join('')
  return `FNR-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`
}

/** Kullanıcının yazdığı kodu standart biçime getirir (boşluk/tire/küçük harf toleransı) */
export function normalizeGiftCode(input: string): string {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const body = raw.startsWith('FNR') ? raw.slice(3) : raw
  if (body.length !== 12) return input.trim().toUpperCase()
  return `FNR-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`
}

export function isGiftCode(input: string): boolean {
  return GIFT_CODE_PATTERN.test(normalizeGiftCode(input))
}

export function giftCardExpiry(from: Date = new Date()): string {
  return new Date(from.getTime() + GIFT_CARD_VALID_DAYS * 86_400_000).toISOString()
}

export const giftCardImage = (design: GiftCardDesign) => `/images/gift-cards/${design}.svg`
