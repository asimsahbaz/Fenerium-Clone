<script setup lang="ts">
/** Organism: Ürün ızgarası — favori ve hızlı önizleme bağlantıları store üzerinden; yükleme iskeleti */
import type { ProductSummary } from '~/types'

const props = withDefaults(defineProps<{ products: ProductSummary[], loading?: boolean, columns?: 3 | 4, skeletonCount?: number }>(), {
  loading: false,
  columns: 3,
  skeletonCount: 6,
})

// İlk ürün görseli genellikle LCP öğesidir: erken indirilsin
const lcpImage = computed(() => props.products[0]?.image ?? null)
useHead(() => ({
  link: lcpImage.value ? [{ rel: 'preload', as: 'image', href: lcpImage.value, fetchpriority: 'high', tagPriority: 'critical' }] : [],
}))

const ui = useUiStore()
const favorites = useFavoritesStore()
const { toggle } = useFavorites()
</script>

<template>
  <ul class="grid" :class="[`grid--${columns}`, { 'is-loading': loading }]" :aria-busy="loading || undefined">
    <template v-if="loading && products.length === 0">
      <li v-for="n in skeletonCount" :key="`s${n}`" class="grid__skeleton" aria-hidden="true">
        <AppSkeleton ratio="3 / 4" />
        <AppSkeleton height="14px" width="85%" />
        <AppSkeleton height="14px" width="40%" />
      </li>
    </template>
    <li v-for="(p, i) in products" v-else :key="p.id">
      <ProductCard
        :product="p"
        :priority="i < 3"
        :favorite="favorites.has(p.id)"
        @quick-view="ui.openQuickView"
        @toggle-favorite="toggle"
      />
    </li>
  </ul>
</template>

<style scoped>
.grid { display: grid; gap: 16px 12px; transition: opacity 0.2s; }
.grid.is-loading { opacity: 0.55; pointer-events: none; }
.grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.grid--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.grid__skeleton { display: flex; flex-direction: column; gap: 12px; padding: 16px; }

@media (min-width: 1280px) {
  .grid--3 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media (max-width: 1023px) {
  .grid--3, .grid--4 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 767px) {
  .grid--3, .grid--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 8px; }
}
</style>
