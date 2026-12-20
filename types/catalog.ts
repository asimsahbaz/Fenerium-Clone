import type { ProductSummary, SportBranch } from './product'

export interface Category {
  slug: string
  name: string
  /** URL yolu: "erkek/futbol/forma" -> /kategori/erkek/futbol/forma */
  path: string
  parentSlug: string | null
  level: number
  description: string
  /** Mobil menüde kullanılan kategori görseli */
  image: string | null
  order: number
  productCount?: number
}

export interface CategoryNode extends Category {
  children: CategoryNode[]
}

export interface BreadcrumbItem {
  label: string
  to: string | null
}

/** GET /api/categories/resolve?path=... yanıtı */
export interface ResolvedCategory {
  category: Category
  breadcrumbs: BreadcrumbItem[]
  children: Category[]
  siblings: Category[]
}

export interface Brand {
  slug: string
  name: string
  description: string
  /** Logo yerine kullanılan yazı (kurgusal markalar) */
  logoText: string
  color: string
  founded: number
  tagline: string
  productCount?: number
}

export type BannerTheme = 'navy' | 'yellow' | 'stripes' | 'royal' | 'dark'

export type BannerPlacement = 'home-hero' | 'home-mid' | 'category-top'

export interface BannerPrice {
  label: string
  sublabel: string
  price: number
}

export interface Banner {
  id: string
  placement: BannerPlacement
  eyebrow: string
  title: string
  highlight: string
  subtitle: string
  ctaLabel: string
  ctaLink: string
  theme: BannerTheme
  /** Sağ taraftaki görsel (ör. forma SVG'si) */
  image: string | null
  prices: BannerPrice[]
  order: number
}

export type CampaignType = 'listing-discount' | 'cart-discount' | 'buy-x-pay-y' | 'outlet'

export interface Campaign {
  slug: string
  title: string
  subtitle: string
  description: string
  type: CampaignType
  /** listing/cart indirim oranı (0-1) */
  rate: number
  buyX: number | null
  payY: number | null
  startsAt: string
  endsAt: string
  theme: BannerTheme
  poster: string
  terms: string[]
  productCount?: number
}

export interface Collection {
  slug: string
  title: string
  to: string
  image: string
}

export interface Player {
  id: string
  name: string
  number: number
  position: string
  branch: SportBranch
  image: string
}

export interface HomePayload {
  heroBanners: Banner[]
  midBanner: Banner | null
  bestsellers: ProductSummary[]
  mostFavorited: ProductSummary[]
  newArrivals: ProductSummary[]
  collections: Collection[]
  players: Player[]
  brands: Brand[]
}

export interface SearchSuggestions {
  query: string
  products: ProductSummary[]
  categories: Array<Pick<Category, 'slug' | 'name' | 'path'>>
  brands: Array<Pick<Brand, 'slug' | 'name'>>
  popularTerms: string[]
}
