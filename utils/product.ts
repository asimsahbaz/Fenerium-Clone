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

/**
 * Katalogdaki toplu puandan (ortalama + adet) yıldız dağılımı üretir — deterministik.
 * Katalogda yalnızca ortalama ve adet olduğu için dağılım, ortalamayı koruyacak şekilde
 * yorumların önce 5, sonra 4, 3... yıldıza yerleştirilmesiyle bulunur.
 */
export function ratingDistribution(average: number, count: number): [number, number, number, number, number] {
  const dist: [number, number, number, number, number] = [0, 0, 0, 0, 0]
  if (count <= 0) return dist
  let deficit = Math.max(0, Math.round(5 * count - average * count))
  dist[4] = count
  // Hedef paylar: 4 yıldız en çok %60, 3 yıldız %25, 2 yıldız %10; kalan açık 1 yıldıza iner.
  const caps = [count, Math.floor(count * 0.1), Math.floor(count * 0.25), Math.floor(count * 0.6)]
  while (deficit > 0) {
    // Bir yorumu bir yıldız aşağı indir: hedef payı dolmamış en yüksek basamağa
    let moved = false
    for (let to = 3; to >= 0; to--) {
      const from = to + 1
      if (dist[from]! > 0 && dist[to]! < caps[to]!) {
        dist[from]! -= 1
        dist[to]! += 1
        moved = true
        break
      }
    }
    if (!moved) break
    deficit -= 1
  }
  return dist
}
