/**
 * Sepet tutarı hesaplama — saf fonksiyon (birim testi: tests/unit/pricing.test.ts).
 * Kurallar Express API'deki kampanya ve kargo verisiyle aynıdır.
 */
import type { CartItem, CartTotals, Coupon } from '~/types'

export const FREE_SHIPPING_THRESHOLD = 3500
export const STANDARD_SHIPPING_PRICE = 79.9
export const CUSTOMIZATION_FEE = 250
export const MAX_ITEM_QUANTITY = 10
/** "3 Al 2 Öde" kampanyasının kısa adı */
export const BUNDLE_CAMPAIGN = { slug: 'hediyelik-3-al-2-ode', buy: 3, pay: 2 } as const

export interface ShippingRule {
  price: number
  freeThreshold: number | null
}

export const DEFAULT_SHIPPING: ShippingRule = { price: STANDARD_SHIPPING_PRICE, freeThreshold: FREE_SHIPPING_THRESHOLD }

const round = (n: number) => Math.round(n * 100) / 100

/** "3 al 2 öde": kampanyalı birimler fiyata göre sıralanır, her 3'lü grupta en ucuzu ücretsiz */
export function bundleDiscount(items: CartItem[]): number {
  const unitPrices: number[] = []
  for (const item of items) {
    if (!item.campaignSlugs.includes(BUNDLE_CAMPAIGN.slug)) continue
    for (let i = 0; i < item.quantity; i++) unitPrices.push(item.price)
  }
  unitPrices.sort((a, b) => b - a)
  const freePerGroup = BUNDLE_CAMPAIGN.buy - BUNDLE_CAMPAIGN.pay
  let discount = 0
  for (let i = 0; i + BUNDLE_CAMPAIGN.buy <= unitPrices.length; i += BUNDLE_CAMPAIGN.buy) {
    const group = unitPrices.slice(i, i + BUNDLE_CAMPAIGN.buy)
    discount += group.slice(-freePerGroup).reduce((s, p) => s + p, 0)
  }
  return round(discount)
}

export function couponDiscount(coupon: Coupon | null, eligibleTotal: number): number {
  if (!coupon || eligibleTotal < coupon.minTotal) return 0
  const value = coupon.type === 'percent' ? eligibleTotal * (coupon.value / 100) : coupon.value
  return round(Math.min(value, eligibleTotal))
}

export function computeCartTotals(items: CartItem[], coupon: Coupon | null = null, shipping: ShippingRule = DEFAULT_SHIPPING): CartTotals {
  const itemCount = items.reduce((s, i) => s + i.quantity, 0)
  const subtotal = round(items.reduce((s, i) => s + i.price * i.quantity, 0))
  const customizationTotal = round(items.reduce((s, i) => s + (i.customization?.fee ?? 0) * i.quantity, 0))
  const rateDiscount = items.reduce((s, i) => s + i.price * i.quantity * i.cartDiscountRate, 0)
  const campaignDiscount = round(rateDiscount + bundleDiscount(items))
  const afterCampaign = round(subtotal - campaignDiscount)
  const couponValue = couponDiscount(coupon, afterCampaign)
  const merchandise = round(afterCampaign - couponValue + customizationTotal)

  const qualifiesFree = shipping.freeThreshold !== null && merchandise >= shipping.freeThreshold
  const shippingCost = itemCount === 0 || qualifiesFree ? 0 : shipping.price
  const freeShippingRemaining = shipping.freeThreshold === null || itemCount === 0
    ? 0
    : round(Math.max(0, shipping.freeThreshold - merchandise))

  return {
    itemCount,
    subtotal,
    campaignDiscount,
    couponDiscount: couponValue,
    customizationTotal,
    shipping: round(shippingCost),
    total: round(merchandise + shippingCost),
    freeShippingRemaining,
  }
}

/** Taksit tablosu (simülasyon): vade farkı yok, 6 taksit 5.000 TL üzeri */
export function installmentOptions(total: number): Array<{ count: number, monthly: number, total: number }> {
  const counts = total >= 5000 ? [1, 2, 3, 6] : total >= 1000 ? [1, 2, 3] : [1]
  return counts.map(count => ({ count, monthly: round(total / count), total: round(total) }))
}
