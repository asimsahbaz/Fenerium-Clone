import type { Product, ProductSummary } from '~/types'

/** Ürün detayından kart için gereken alanları seçer (son gezilenler listesi gibi yerlerde saklanır) */
export function pickSummary(p: Product | ProductSummary): ProductSummary {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brandSlug: p.brandSlug,
    brandName: p.brandName,
    price: p.price,
    oldPrice: p.oldPrice,
    discountRate: p.discountRate,
    cartDiscountRate: p.cartDiscountRate,
    image: p.image,
    hoverImage: p.hoverImage,
    badges: p.badges,
    rating: p.rating,
    reviewCount: p.reviewCount,
    color: p.color,
    isCustomizable: p.isCustomizable,
    inStock: p.inStock,
  }
}
