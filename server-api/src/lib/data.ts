import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  Banner,
  Brand,
  Campaign,
  Category,
  Collection,
  Coupon,
  FaqItem,
  Player,
  Product,
  ShippingOption,
  StoreLocation,
} from '../../../types'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data')

/**
 * JSON veri dosyasını okur.
 * `as T` dönüşümü bilinçlidir: dosyalar `scripts/generate-data.ts` tarafından aynı tiplerle üretilir
 * ve `server-api/src/lib/data.test.ts` içinde şekil kontrolü yapılır.
 */
function load<T>(name: string): T {
  const raw = readFileSync(join(dataDir, `${name}.json`), 'utf8')
  return JSON.parse(raw) as T
}

export interface Database {
  products: Product[]
  categories: Category[]
  brands: Brand[]
  campaigns: Campaign[]
  banners: Banner[]
  collections: Collection[]
  players: Player[]
  stores: StoreLocation[]
  faq: FaqItem[]
  shippingOptions: ShippingOption[]
  coupons: Coupon[]
  searchTerms: string[]
}

let cache: Database | null = null

export function getDb(): Database {
  if (!cache) {
    cache = {
      products: load<Product[]>('products'),
      categories: load<Category[]>('categories'),
      brands: load<Brand[]>('brands'),
      campaigns: load<Campaign[]>('campaigns'),
      banners: load<Banner[]>('banners'),
      collections: load<Collection[]>('collections'),
      players: load<Player[]>('players'),
      stores: load<StoreLocation[]>('stores'),
      faq: load<FaqItem[]>('faq'),
      shippingOptions: load<ShippingOption[]>('shipping-options'),
      coupons: load<Coupon[]>('coupons'),
      searchTerms: load<string[]>('search-terms'),
    }
  }
  return cache
}
