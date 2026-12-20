import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import type { Gender, ProductQuery, ProductSortKey, ProductTag } from '~/types'

const SORTS: readonly ProductSortKey[] = ['recommended', 'newest', 'price-asc', 'price-desc', 'bestseller', 'rating', 'discount']
const GENDERS: readonly Gender[] = ['erkek', 'kadin', 'cocuk', 'unisex']
const TAGS: readonly ProductTag[] = ['new', 'bestseller', 'favorite', 'outlet', 'gift', 'online-exclusive']
export const PAGE_SIZE = 24

type QueryValue = LocationQuery[string] | undefined

const first = (v: QueryValue): string | undefined => {
  const value = Array.isArray(v) ? v[0] : v
  return typeof value === 'string' && value !== '' ? value : undefined
}
const list = (v: QueryValue) => first(v)?.split(',').map(s => s.trim()).filter(Boolean)
const num = (v: QueryValue) => {
  const n = Number(first(v))
  return first(v) !== undefined && Number.isFinite(n) ? n : undefined
}
const oneOf = <T extends string>(v: QueryValue, allowed: readonly T[]): T | undefined => allowed.find(a => a === first(v))

/** URL sorgusunu (?size=M,L&sort=price-asc&page=2) ProductQuery'ye çevirir — geçersiz değerler yok sayılır */
export function parseListingQuery(q: LocationQuery): ProductQuery {
  const genders = list(q.gender)?.filter((g): g is Gender => GENDERS.some(x => x === g))
  return {
    q: first(q.q),
    sort: oneOf(q.sort, SORTS),
    page: num(q.page),
    brand: list(q.brand),
    size: list(q.size),
    color: list(q.color),
    gender: genders?.length ? genders : undefined,
    minPrice: num(q.minPrice),
    maxPrice: num(q.maxPrice),
    onSale: first(q.onSale) === 'true' ? true : undefined,
    tag: oneOf(q.tag, TAGS),
  }
}

/** ProductQuery -> URL sorgusu (boş değerler atılır) */
export function serializeListingQuery(q: Partial<ProductQuery>): LocationQueryRaw {
  const out: LocationQueryRaw = {}
  if (q.q) out.q = q.q
  if (q.sort && q.sort !== 'recommended') out.sort = q.sort
  if (q.page && q.page > 1) out.page = String(q.page)
  if (q.brand?.length) out.brand = q.brand.join(',')
  if (q.size?.length) out.size = q.size.join(',')
  if (q.color?.length) out.color = q.color.join(',')
  if (q.gender?.length) out.gender = q.gender.join(',')
  if (q.minPrice !== undefined) out.minPrice = String(q.minPrice)
  if (q.maxPrice !== undefined) out.maxPrice = String(q.maxPrice)
  if (q.onSale) out.onSale = 'true'
  if (q.tag) out.tag = q.tag
  return out
}

/**
 * Listeleme sayfalarının filtre durumu URL'de tutulur (paylaşılabilir, geri tuşu çalışır, SSR'da doğru render).
 * `base`: sayfaya özgü sabit filtreler (kategori, kampanya, marka...).
 */
export function useListingQuery(base: MaybeRefOrGetter<Partial<ProductQuery>> = {}) {
  const route = useRoute()
  const router = useRouter()

  const userQuery = computed(() => parseListingQuery(route.query))
  const query = computed<ProductQuery>(() => ({ limit: PAGE_SIZE, ...toValue(base), ...stripUndefined(userQuery.value) }))

  function update(patch: Partial<ProductQuery>, options: { keepPage?: boolean } = {}) {
    const next = { ...userQuery.value, ...patch }
    if (!options.keepPage && !('page' in patch)) next.page = undefined
    return router.push({ path: route.path, query: serializeListingQuery(next) })
  }

  function clear() {
    return router.push({ path: route.path, query: serializeListingQuery({ q: userQuery.value.q, sort: userQuery.value.sort }) })
  }

  function pageLink(page: number): string {
    const target = router.resolve({ path: route.path, query: serializeListingQuery({ ...userQuery.value, page }) })
    return target.fullPath
  }

  const activeCount = computed(() => {
    const q = userQuery.value
    return (q.brand?.length ?? 0) + (q.size?.length ?? 0) + (q.color?.length ?? 0) + (q.gender?.length ?? 0)
      + (q.minPrice !== undefined || q.maxPrice !== undefined ? 1 : 0) + (q.onSale ? 1 : 0) + (q.tag ? 1 : 0)
  })

  return { query, userQuery, update, clear, pageLink, activeCount }
}

function stripUndefined<T extends object>(obj: T): Partial<T> {
  // Object.fromEntries anahtar tipini kaybeder; girdi T'nin alt kümesi olduğu için Partial<T> güvenlidir.
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>
}
