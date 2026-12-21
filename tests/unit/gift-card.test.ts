import { describe, expect, it } from 'vitest'
import { computeCartTotals, STANDARD_SHIPPING_PRICE } from '~/utils/pricing'
import { generateGiftCode, giftCardExpiry, isGiftCode, normalizeGiftCode } from '~/utils/gift-card'
import type { Coupon } from '~/types'
import { cartItem } from '../fixtures'

const gift = (amount: number, quantity = 1) => cartItem({
  id: `gift-card|${amount}`,
  productId: 'gift-card',
  price: amount,
  size: null,
  quantity,
  giftCard: { amount, design: 'lacivert', recipient: 'Ali', sender: 'Ayşe', message: '' },
})
const percent10: Coupon = { code: 'FENER10', type: 'percent', value: 10, minTotal: 500, description: '' }

describe('hediye kartı kodu', () => {
  it('FNR-XXXX-XXXX-XXXX biçiminde ve karışan karakter içermeden üretilir', () => {
    for (let i = 0; i < 50; i++) {
      const code = generateGiftCode()
      expect(isGiftCode(code)).toBe(true)
      expect(code).not.toMatch(/[01IO]/)
    }
  })

  it('kullanıcının yazdığı kodu standart biçime getirir', () => {
    expect(normalizeGiftCode('fnr abcd efgh jkmn')).toBe('FNR-ABCD-EFGH-JKMN')
    expect(normalizeGiftCode('ABCDEFGHJKMN')).toBe('FNR-ABCD-EFGH-JKMN')
    expect(isGiftCode('FENER10')).toBe(false)
  })

  it('1 yıl geçerlidir', () => {
    expect(giftCardExpiry(new Date('2026-01-01T00:00:00Z'))).toBe('2027-01-01T00:00:00.000Z')
  })
})

describe('hediye kartı ile toplam hesabı', () => {
  it('yalnızca hediye kartı olan sepetten kargo alınmaz', () => {
    const t = computeCartTotals([gift(500)])
    expect(t.shipping).toBe(0)
    expect(t.freeShippingRemaining).toBe(0)
    expect(t.total).toBe(500)
  })

  it('hediye kartı satırına kupon uygulanmaz ve ücretsiz kargo eşiğine sayılmaz', () => {
    const t = computeCartTotals([gift(2500, 2), cartItem({ price: 1000 })], percent10)
    expect(t.couponDiscount).toBe(100)
    expect(t.shipping).toBe(STANDARD_SHIPPING_PRICE)
    expect(t.total).toBe(5000 + 900 + STANDARD_SHIPPING_PRICE)
  })

  it('hediye kartı bakiyesi ürün + kargo tutarını öder, hediye kartı satın almayı ödemez', () => {
    const t = computeCartTotals([gift(1000), cartItem({ price: 400 })], null, undefined, 5000)
    expect(t.giftCardPayment).toBe(400 + STANDARD_SHIPPING_PRICE)
    expect(t.total).toBe(1000)
  })

  it('bakiye yetmezse kalan tutar ödenir', () => {
    const t = computeCartTotals([cartItem({ price: 1000 })], null, undefined, 250)
    expect(t.giftCardPayment).toBe(250)
    expect(t.total).toBeCloseTo(1000 + STANDARD_SHIPPING_PRICE - 250, 2)
  })
})
