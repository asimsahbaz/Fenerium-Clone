import { defineStore } from 'pinia'
import type { Brand, CategoryNode, ProductListResult, ProductSummary } from '~/types'

const MAX_RECENT = 12

function isSummaryArray(value: unknown): value is ProductSummary[] {
  return Array.isArray(value) && value.every(v => typeof v === 'object' && v !== null && 'slug' in v && 'price' in v)
}

/** Katalog önbelleği: markalar, kategori ağacı ve son gezilen ürünler */
export const useCatalogStore = defineStore('catalog', () => {
  const brands = ref<Brand[]>([])
  const categoryTree = ref<CategoryNode[]>([])
  const recentlyViewed = ref<ProductSummary[]>([])
  const recentRestored = ref(false)

  async function loadBrands(force = false) {
    if (brands.value.length && !force) return brands.value
    brands.value = await useApi().get<Brand[]>('/brands')
    return brands.value
  }

  async function loadCategoryTree(force = false) {
    if (categoryTree.value.length && !force) return categoryTree.value
    categoryTree.value = await useApi().get<CategoryNode[]>('/categories', { tree: true })
    return categoryTree.value
  }

  function ensureRecentRestored() {
    if (recentRestored.value || !import.meta.client) return
    recentRestored.value = true
    recentlyViewed.value = readStorage<ProductSummary[]>(STORAGE_KEYS.recent, [], isSummaryArray)
  }

  /** Ürün detayına girildiğinde çağrılır */
  function trackView(product: ProductSummary) {
    ensureRecentRestored()
    recentlyViewed.value = [product, ...recentlyViewed.value.filter(p => p.id !== product.id)].slice(0, MAX_RECENT)
    writeStorage(STORAGE_KEYS.recent, recentlyViewed.value)
  }

  /** Dil değişince API'den gelen metinler yeniden alınsın */
  function clearLocalized() {
    brands.value = []
    categoryTree.value = []
  }

  /** "Son gezdiklerin" listesindeki ürün kartlarını seçili dilde yeniler */
  async function relocalizeRecent() {
    ensureRecentRestored()
    if (!recentlyViewed.value.length) return
    const res = await useApi().get<ProductListResult>('/products', { ids: recentlyViewed.value.map(p => p.id).join(','), limit: MAX_RECENT })
    const byId = new Map(res.items.map(p => [p.id, p]))
    recentlyViewed.value = recentlyViewed.value.map(p => byId.get(p.id) ?? p)
    writeStorage(STORAGE_KEYS.recent, recentlyViewed.value)
  }

  return { brands, categoryTree, recentlyViewed, loadBrands, loadCategoryTree, ensureRecentRestored, trackView, clearLocalized, relocalizeRecent }
})
