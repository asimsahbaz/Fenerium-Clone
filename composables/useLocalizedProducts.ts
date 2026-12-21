import type { ProductListResult, ProductSummary } from '~/types'

/**
 * Kaydedilmiş kayıtlardaki (sipariş satırları gibi) ürün adlarını seçili dilde göstermek için
 * ürünlerin güncel özetlerini getirir. Kayıt değişmez; yalnızca ekrandaki metin çevrilir.
 * Yalnızca istemcide çalışır (hesap sayfaları zaten CSR).
 */
export function useLocalizedProducts(ids: MaybeRefOrGetter<string[]>) {
  const { locale } = useLocale()
  const key = computed(() => `localized-products:${locale.value}:${[...new Set(toValue(ids))].sort().join(',')}`)
  const { data } = useAsyncData(key, async () => {
    const unique = [...new Set(toValue(ids))]
    if (!unique.length) return new Map<string, ProductSummary>()
    const res = await useApi().get<ProductListResult>('/products', { ids: unique.join(','), limit: 60 })
    return new Map(res.items.map(p => [p.id, p]))
  }, { server: false, lazy: true })
  return computed(() => data.value ?? new Map<string, ProductSummary>())
}
