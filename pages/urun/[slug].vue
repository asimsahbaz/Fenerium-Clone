<script setup lang="ts">
/**
 * Ürün detay — SSR, dinamik rota (/urun/[slug]).
 * Galeri + bilgi sütunu sunucuda; benzer ürünler, yorumlar ve son gezilenler istemcide (lazy) yüklenir.
 */
import type { BreadcrumbItem, Player } from '~/types'

const route = useRoute()
const { t } = useLocale()
const api = useApi()
const catalog = useCatalogStore()
const config = useRuntimeConfig()

const slug = computed(() => String(route.params.slug))
const { data: product, error } = await useProduct(slug)
throwPageError(error.value)

const categoryPath = computed(() => product.value?.categoryPath ?? '')
const { data: category } = await useCategory(categoryPath)
const { data: related } = useRelatedProducts(slug)
const { data: players } = useAsyncData('players', () => api.get<Player[]>('/players'), { server: false, lazy: true })

const crumbs = computed<BreadcrumbItem[]>(() => {
  const base = category.value?.breadcrumbs.map((b, i, arr) => (i === arr.length - 1 ? { ...b, to: `/kategori/${categoryPath.value}` } : b)) ?? [{ label: t('common.home'), to: '/' }]
  return [...base, { label: product.value?.name ?? '', to: null }]
})

const branchPlayers = computed(() => (players.value ?? []).filter(p => p.branch === (product.value?.branch ?? 'futbol')))

onMounted(() => {
  catalog.ensureRecentRestored()
  if (product.value) catalog.trackView(pickSummary(product.value))
})
watch(product, (p) => {
  if (p && import.meta.client) catalog.trackView(pickSummary(p))
})
const recent = computed(() => catalog.recentlyViewed.filter(p => p.id !== product.value?.id))

usePageSeo({
  title: () => product.value?.name ?? '',
  description: () => product.value?.description ?? '',
  image: () => product.value?.image,
  type: 'product',
})

useHead(() => ({
  script: product.value
    ? [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Product',
          'name': product.value.name,
          'sku': product.value.sku,
          'image': `${config.public.siteUrl}${product.value.image}`,
          'description': product.value.description,
          'brand': { '@type': 'Brand', 'name': product.value.brandName },
          'offers': {
            '@type': 'Offer',
            'priceCurrency': 'TRY',
            'price': product.value.price.toFixed(2),
            'availability': product.value.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
        }),
      }]
    : [],
}))
</script>

<template>
  <div v-if="product" class="product-page">
    <div class="container">
      <Breadcrumb :items="crumbs" class="product-page__crumbs" />
      <div class="product-page__main">
        <ProductGallery :images="product.images" :name="product.name" />
        <ProductInfo :product="product" :players="branchPlayers" />
      </div>
    </div>

    <ProductSlider v-if="related?.length" :title="t('product.related')" :products="related" />

    <div class="container product-page__reviews">
      <ClientOnly>
        <ReviewSection :product="product" />
        <template #fallback>
          <AppSkeleton height="120px" />
        </template>
      </ClientOnly>
    </div>

    <ClientOnly>
      <ProductSlider v-if="recent.length" :title="t('product.recentlyViewed')" :products="recent" />
    </ClientOnly>
  </div>
</template>

<style scoped>
.product-page { padding-block: 20px 20px; }
.product-page__crumbs { margin-bottom: 20px; }
.product-page__main { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 48px; align-items: start; }
.product-page__reviews { padding-block: 24px; }

@media (max-width: 1023px) {
  .product-page__main { grid-template-columns: 1fr; gap: 24px; }
}
</style>
