import type {
  Brand,
  Campaign,
  HomePayload,
  Product,
  ProductListResult,
  ProductQuery,
  ProductSummary,
  ResolvedCategory,
  SearchSuggestions,
} from '~/types'
import type { ApiQuery } from './useApi'

/** ProductQuery -> API sorgu nesnesi */
export function toApiQuery(q: ProductQuery): ApiQuery {
  return {
    category: q.category,
    brand: q.brand,
    gender: q.gender,
    size: q.size,
    color: q.color,
    minPrice: q.minPrice,
    maxPrice: q.maxPrice,
    onSale: q.onSale,
    campaign: q.campaign,
    tag: q.tag,
    customizable: q.customizable,
    branch: q.branch,
    q: q.q,
    ids: q.ids,
    sort: q.sort,
    page: q.page,
    limit: q.limit,
  }
}

/**
 * Katalog verisi için `useAsyncData` sarmalayıcıları (useProducts).
 * SSR sayfalarında veri sunucuda çekilir ve payload ile istemciye aktarılır.
 */
export function useHomeData() {
  const api = useApi()
  return useAsyncData('home', () => api.get<HomePayload>('/home'))
}

export function useProductList(key: MaybeRefOrGetter<string>, query: MaybeRefOrGetter<ProductQuery>) {
  const api = useApi()
  return useAsyncData(
    () => `products:${toValue(key)}`,
    () => api.get<ProductListResult>('/products', toApiQuery(toValue(query))),
    { watch: [() => toValue(query)] },
  )
}

export function useProduct(slug: MaybeRefOrGetter<string>) {
  const api = useApi()
  return useAsyncData(
    () => `product:${toValue(slug)}`,
    () => api.get<Product>(`/products/${encodeURIComponent(toValue(slug))}`),
  )
}

export function useRelatedProducts(slug: MaybeRefOrGetter<string>) {
  const api = useApi()
  return useAsyncData(
    () => `related:${toValue(slug)}`,
    () => api.get<ProductSummary[]>(`/products/${encodeURIComponent(toValue(slug))}/related`, { limit: 10 }),
    { server: false, lazy: true },
  )
}

export function useCategory(path: MaybeRefOrGetter<string>) {
  const api = useApi()
  return useAsyncData(
    () => `category:${toValue(path)}`,
    () => api.get<ResolvedCategory>('/categories/resolve', { path: toValue(path) }),
  )
}

export function useBrand(slug: MaybeRefOrGetter<string>) {
  const api = useApi()
  return useAsyncData(() => `brand:${toValue(slug)}`, () => api.get<Brand>(`/brands/${encodeURIComponent(toValue(slug))}`))
}

export function useBrands() {
  const api = useApi()
  return useAsyncData('brands', () => api.get<Brand[]>('/brands'))
}

export function useCampaigns() {
  const api = useApi()
  return useAsyncData('campaigns', () => api.get<Campaign[]>('/campaigns'))
}

export function useCampaign(slug: MaybeRefOrGetter<string>) {
  const api = useApi()
  return useAsyncData(() => `campaign:${toValue(slug)}`, () => api.get<Campaign>(`/campaigns/${encodeURIComponent(toValue(slug))}`))
}

export function useSearchSuggestions() {
  const api = useApi()
  return (q: string, gender?: string) => api.get<SearchSuggestions>('/search/suggestions', { q, gender, limit: 8 })
}
