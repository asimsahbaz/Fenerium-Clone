import { defineStore } from 'pinia'

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string')

/** Favori ürün kimlikleri (misafir: localStorage, üye: Firestore favorites/{uid}) */
export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<string[]>([])
  const restored = ref(false)

  const count = computed(() => ids.value.length)
  const has = (productId: string) => ids.value.includes(productId)

  /** Ekler/çıkarır; yeni durumu döndürür (true = favoride) */
  function toggle(productId: string): boolean {
    if (has(productId)) {
      ids.value = ids.value.filter(id => id !== productId)
      return false
    }
    ids.value = [productId, ...ids.value]
    return true
  }

  function remove(productId: string) {
    ids.value = ids.value.filter(id => id !== productId)
  }

  function merge(remote: string[]) {
    ids.value = [...new Set([...ids.value, ...remote])]
  }

  function clear() {
    ids.value = []
  }

  function persistLocal() {
    writeStorage(STORAGE_KEYS.favorites, ids.value)
  }

  function ensureRestored() {
    if (restored.value || !import.meta.client) return
    restored.value = true
    const stored = readStorage<string[]>(STORAGE_KEYS.favorites, [], isStringArray)
    if (stored.length) merge(stored)
  }

  return { ids, restored, count, has, toggle, remove, merge, clear, persistLocal, ensureRestored }
})
