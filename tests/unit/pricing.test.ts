import { describe, expect, it } from 'vitest'
import type { Coupon } from '~/types'
import {
  BUNDLE_CAMPAIGN,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_PRICE,
  bundleDiscount,
  computeCartTotals,
  couponDiscount,
  installmentOptions,
} from '~/utils/pricing'
import { cartItem } from '../fixtures'

const percent10: Coupon = { code: 'TRIBUN10', type: 'percent', value: 10, minTotal: 500, description: '' }
const fixed150: Coupon = { code: 'HOSGELDIN150', type: 'fixed', value: 150, minTotal: 1000, description: '' }

describe('computeCartTotals', () => {
  it('boş sepette tüm tutarlar sıfırdır ve kargo alınmaz', () => {
    const t = computeCartTotals([])
    expect(t).toMatchObject({ itemCount: 0, subtotal: 0, shipping: 0, total: 0, freeShippingRemaining: 0 })
  })

  it('eşiğin altındaki siparişe standart kargo ücreti ekler', () => {
    const t = computeCartTotals([cartItem({ price: 1000, quantity: 2 })])
    expect(t.subtotal).toBe(2000)
    expect(t.shipping).toBe(STANDARD_SHIPPING_PRICE)
    expect(t.total).toBe(2000 + STANDARD_SHIPPING_PRICE)
    expect(t.freeShippingRemaining).toBe(FREE_SHIPPING_THRESHOLD - 2000)
  })

  it('eşik ve üzerinde kargo ücretsizdir', () => {
    const t = computeCartTotals([cartItem({ price: FREE_SHIPPING_THRESHOLD })])
    expect(t.shipping).toBe(0)
    expect(t.freeShippingRemaining).toBe(0)
  })

  it('sepette indirim oranını kampanya indirimi olarak uygular', () => {
    const t = computeCartTotals([cartItem({ price: 3999, cartDiscountRate: 0.2 })])
    expect(t.campaignDiscount).toBe(799.8)
    expect(t.total).toBe(round(3999 - 799.8 + STANDARD_SHIPPING_PRICE))
  })

  it('kişiselleştirme ücretini adet kadar ekler', () => {
    const t = computeCartTotals([cartItem({ price: 3000, quantity: 2, customization: { name: 'TRIBUN', number: '10', fee: 250 } })])
    expect(t.customizationTotal).toBe(500)
    expect(t.total).toBe(6500) // 6000 + 500, kargo ücretsiz
  })

  it('kupon, kampanya sonrası tutar üzerinden hesaplanır', () => {
    const t = computeCartTotals([cartItem({ price: 1000, quantity: 2, cartDiscountRate: 0.5 })], percent10)
    expect(t.campaignDiscount).toBe(1000)
    expect(t.couponDiscount).toBe(100)
    expect(t.total).toBe(round(900 + STANDARD_SHIPPING_PRICE))
  })

  it('alternatif kargo kuralı (eşiksiz hızlı teslimat) uygulanabilir', () => {
    const t = computeCartTotals([cartItem({ price: 5000 })], null, { price: 149.9, freeThreshold: null })
    expect(t.shipping).toBe(149.9)
    expect(t.freeShippingRemaining).toBe(0)
  })
})

describe('bundleDiscount — 3 al 2 öde', () => {
  const bundle = (price: number, quantity = 1) => cartItem({ id: `b${price}`, price, quantity, campaignSlugs: [BUNDLE_CAMPAIGN.slug] })

  it('3 üründen en ucuzu ücretsizdir', () => {
    expect(bundleDiscount([bundle(300), bundle(200), bundle(100)])).toBe(100)
  })

  it('3 adetten az kampanyalı üründe indirim yoktur', () => {
    expect(bundleDiscount([bundle(300, 2)])).toBe(0)
  })

  it('kampanyaya dahil olmayan ürünler sayılmaz', () => {
    expect(bundleDiscount([bundle(300, 2), cartItem({ price: 50 })])).toBe(0)
  })

  it('6 birimde iki grup oluşur, her grubun en ucuzu düşülür', () => {
    expect(bundleDiscount([bundle(600), bundle(500), bundle(400), bundle(300), bundle(200), bundle(100)])).toBe(400 + 100)
  })
})

describe('couponDiscount', () => {
  it('alt limitin altında kupon uygulanmaz', () => {
    expect(couponDiscount(fixed150, 999)).toBe(0)
  })

  it('sabit tutarlı kupon tutarı aşamaz', () => {
    expect(couponDiscount({ ...fixed150, minTotal: 0 }, 100)).toBe(100)
  })

  it('yüzde kupon doğru hesaplanır', () => {
    expect(couponDiscount(percent10, 1234.5)).toBe(123.45)
  })
})

describe('installmentOptions', () => {
  it('1.000 TL altında yalnızca tek çekim sunar', () => {
    expect(installmentOptions(999).map(o => o.count)).toEqual([1])
  })

  it('5.000 TL üzerinde 6 taksite kadar çıkar ve aylık tutar yuvarlanır', () => {
    const options = installmentOptions(5000)
    expect(options.map(o => o.count)).toEqual([1, 2, 3, 6])
    expect(options.at(-1)?.monthly).toBe(833.33)
  })
})

function round(n: number) {
  return Math.round(n * 100) / 100
}
