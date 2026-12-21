import { AsyncLocalStorage } from 'node:async_hooks'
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
 * ve `tests/api/data.test.ts` içinde şekil kontrolü yapılır.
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

export type Lang = 'tr' | 'en'

/** İstek bazlı dil (Express ara katmanı `?lang=` değerine göre ayarlar; route'lar parametre taşımaz) */
const langStore = new AsyncLocalStorage<Lang>()

export function runWithLang<T>(lang: Lang, fn: () => T): T {
  return langStore.run(lang, fn)
}

export function currentLang(): Lang {
  return langStore.getStore() ?? 'tr'
}

type Localizable = { i18n?: { en?: Record<string, unknown> } }

/** `i18n.en` alanını ana alanların yerine koyar ve yanıtlardan `i18n`'i kaldırır */
function localize<T>(items: T[], lang: Lang): T[] {
  return items.map((item) => {
    const { i18n, ...base } = item as T & Localizable
    return (lang === 'en' && i18n?.en ? { ...base, ...i18n.en } : base) as T
  })
}

function build(lang: Lang): Database {
  const terms = load<Record<Lang, string[]>>('search-terms')
  return {
    products: localize(load<Product[]>('products'), lang),
    categories: localize(load<Category[]>('categories'), lang),
    brands: localize(load<Brand[]>('brands'), lang),
    campaigns: localize(load<Campaign[]>('campaigns'), lang),
    banners: localize(load<Banner[]>('banners'), lang),
    collections: localize(load<Collection[]>('collections'), lang),
    players: localize(load<Player[]>('players'), lang),
    stores: localize(load<StoreLocation[]>('stores'), lang),
    faq: localize(load<FaqItem[]>('faq'), lang),
    shippingOptions: localize(load<ShippingOption[]>('shipping-options'), lang),
    coupons: localize(load<Coupon[]>('coupons'), lang),
    searchTerms: terms[lang],
  }
}

const cache: Partial<Record<Lang, Database>> = {}

/** Geçerli isteğin dilindeki veritabanı (varsayılan: tr) */
export function getDb(lang: Lang = currentLang()): Database {
  return (cache[lang] ??= build(lang))
}
