<script setup lang="ts">
/** Favorilerim — favori kimlikleri store'da (Firestore "favorites"), ürün bilgileri Express API'den */
import type { ProductListResult } from '~/types'

const { t } = useLocale()
const api = useApi()
const favorites = useFavoritesStore()
favorites.ensureRestored()

const { data, status, error, refresh } = useAsyncData(
  'favorite-products',
  () => (favorites.ids.length
    ? api.get<ProductListResult>('/products', { ids: favorites.ids, limit: 60 })
    : Promise.resolve(null)),
  { server: false, watch: [() => favorites.ids.length] },
)

// Listeden çıkarılan ürün anında kaybolsun; sıralama favori ekleme sırasını korusun
const products = computed(() => {
  const items = data.value?.items ?? []
  return favorites.ids.map(id => items.find(p => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p))
})

useHead({ title: () => t('account.nav.favorites') })
</script>

<template>
  <div class="favorites-page">
    <h1 class="page-title">
      {{ t('account.nav.favorites') }} <span class="favorites-page__count">({{ favorites.count }})</span>
    </h1>
    <EmptyState v-if="!favorites.count" icon="heart" :title="t('account.favorites.empty')">
      <AppButton to="/" variant="primary">
        {{ t('cart.continueShopping') }}
      </AppButton>
    </EmptyState>
    <ErrorState v-else-if="error" :message="t('errorPage.apiDown')" :retrying="status === 'pending'" @retry="refresh()" />
    <ProductGrid v-else :products="products" :loading="status === 'pending'" :skeleton-count="favorites.count" class="favorites-page__grid" />
  </div>
</template>

<style scoped>
.favorites-page__count { font-size: var(--fs-md); color: var(--text-subtle); font-weight: 400; }
.favorites-page__grid { margin-top: 20px; }
</style>
