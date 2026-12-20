/** Testlerde kullanılan küçük, elle yazılmış örnek veriler */
import type { CartItem } from '~/types'

export function cartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: 'p1|M|-',
    productId: 'p1',
    slug: 'ornek-forma-p1',
    name: 'Örnek Forma',
    image: '/images/products/ornek-forma-p1-1.svg',
    brandName: 'Arena Pro',
    price: 1000,
    oldPrice: null,
    cartDiscountRate: 0,
    campaignSlugs: [],
    size: 'M',
    colorName: 'Lacivert',
    quantity: 1,
    maxQuantity: 10,
    customization: null,
    addedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}
