import type { PaginationMeta } from './api'

export type Gender = 'erkek' | 'kadin' | 'cocuk' | 'unisex'

export type SportBranch = 'futbol' | 'basketbol' | 'voleybol'

/** Ürün görselinin hangi çizimle üretileceğini belirleyen tür */
export type ProductKind =
  | 'jersey'
  | 'tank'
  | 'tshirt'
  | 'sweatshirt'
  | 'hoodie'
  | 'jacket'
  | 'pants'
  | 'shorts'
  | 'scarf'
  | 'beanie'
  | 'cap'
  | 'mug'
  | 'keychain'
  | 'ball'
  | 'teddy'
  | 'flag'
  | 'backpack'
  | 'towel'
  | 'phonecase'
  | 'notebook'
  | 'pet'
  | 'babybody'
  | 'slippers'
  | 'bracelet'
  | 'pillow'
  | 'watch'

export type ProductTag = 'new' | 'bestseller' | 'favorite' | 'outlet' | 'gift' | 'online-exclusive'

export interface ColorOption {
  /** URL / filtre değeri: "lacivert" */
  code: string
  /** Görünen ad: "Lacivert" */
  name: string
  hex: string
}

export interface SizeStock {
  size: string
  stock: number
}

export interface ProductImage {
  src: string
  alt: string
}

/** Aynı ürünün farklı renkteki kardeş ürünü (hedef sitedeki "RENK" seçimi) */
export interface ColorVariant {
  slug: string
  color: ColorOption
  image: string
}

export type ProductBadgeType = 'cart-discount' | 'new' | 'online-exclusive' | 'customizable' | 'bestseller'

export interface ProductBadge {
  type: ProductBadgeType
  label: string
}

/** Listeleme / kart için hafif ürün modeli */
export interface ProductSummary {
  id: string
  slug: string
  name: string
  brandSlug: string
  brandName: string
  /** Satış fiyatı (TL) */
  price: number
  /** İndirimden önceki fiyat; indirim yoksa null */
  oldPrice: number | null
  /** Liste indirimi yüzdesi (0-100) */
  discountRate: number
  /** "Sepette %X indirim" kampanya oranı (0-1). Sepette uygulanır. */
  cartDiscountRate: number
  image: string
  hoverImage: string | null
  badges: ProductBadge[]
  rating: number
  reviewCount: number
  color: ColorOption
  isCustomizable: boolean
  inStock: boolean
}

/** Ürün detay modeli */
export interface Product extends ProductSummary {
  sku: string
  description: string
  features: string[]
  care: string[]
  kind: ProductKind
  gender: Gender
  branch: SportBranch | null
  categorySlug: string
  categoryPath: string
  images: ProductImage[]
  sizes: SizeStock[]
  colorVariants: ColorVariant[]
  groupId: string
  tags: ProductTag[]
  campaignSlugs: string[]
  favoriteCount: number
  salesCount: number
  modelInfo: string | null
  createdAt: string
}

export type ProductSortKey =
  | 'recommended'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'bestseller'
  | 'rating'
  | 'discount'

/** GET /api/products sorgu parametreleri (çözümlenmiş hali) */
export interface ProductQuery {
  category?: string
  brand?: string[]
  gender?: Gender[]
  size?: string[]
  color?: string[]
  minPrice?: number
  maxPrice?: number
  onSale?: boolean
  campaign?: string
  tag?: ProductTag
  customizable?: boolean
  branch?: SportBranch
  q?: string
  ids?: string[]
  sort?: ProductSortKey
  page?: number
  limit?: number
}

export interface FacetOption {
  value: string
  label: string
  count: number
  hex?: string
}

export interface ProductFacets {
  categories: FacetOption[]
  brands: FacetOption[]
  sizes: FacetOption[]
  colors: FacetOption[]
  genders: FacetOption[]
  price: { min: number, max: number }
}

export interface ProductListResult {
  items: ProductSummary[]
  pagination: PaginationMeta
  facets: ProductFacets
}
