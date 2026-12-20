<script setup lang="ts">
/** Marka / mağaza sayfası — SSR, dinamik rota. Markanın tüm ürünleri + filtreler. */
const route = useRoute()
const { t } = useLocale()
const slug = computed(() => String(route.params.slug))

const { data: brand, error: brandError } = await useBrand(slug)
throwPageError(brandError.value)

const listing = useListingQuery(() => ({ brand: [slug.value] }))
const { data, status, error, refresh } = await useProductList(() => `brand:${slug.value}`, listing.query)

usePageSeo({
  title: () => t('brands.allProducts', { name: brand.value?.name ?? '' }),
  description: () => brand.value?.description ?? '',
})
</script>

<template>
  <div class="container brand-page">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('brands.title'), to: '/markalar' }, { label: brand?.name ?? '', to: null }]" />
    <header v-if="brand" class="brand-page__hero" :style="{ '--brand-color': brand.color }">
      <span class="brand-page__logo">{{ brand.logoText }}</span>
      <div class="brand-page__text">
        <h1>{{ t('brands.allProducts', { name: brand.name }) }}</h1>
        <p class="brand-page__tagline">
          {{ brand.tagline }}
        </p>
        <p class="brand-page__desc">
          {{ brand.description }}
        </p>
        <p class="brand-page__meta">
          {{ t('brands.founded', { year: brand.founded }) }} · {{ t('brands.products', { n: brand.productCount ?? 0 }) }}
        </p>
      </div>
    </header>
    <ProductListing
      :result="data ?? null"
      :pending="status === 'pending'"
      :error="error"
      :query="listing.query.value"
      :active-count="listing.activeCount.value"
      :page-link="listing.pageLink"
      hide-brand
      @change="listing.update"
      @clear="listing.clear"
      @retry="refresh()"
    />
  </div>
</template>

<style scoped>
.brand-page { padding-block: 20px 40px; }

.brand-page__hero {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 32px;
  align-items: center;
  margin: 18px 0 32px;
  padding: 28px;
  border-radius: var(--radius-lg);
  background: var(--surface-2);
}

.brand-page__logo {
  display: grid;
  place-items: center;
  height: 150px;
  border-radius: var(--radius);
  background: var(--brand-color);
  color: #fff;
  font-family: var(--font-display);
  font-size: 40px;
  letter-spacing: 0.08em;
  text-align: center;
}

.brand-page__text h1 { font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
.brand-page__tagline { margin-top: 4px; font-weight: 500; }
.brand-page__desc { margin-top: 8px; max-width: 680px; font-size: var(--fs-base); color: var(--text-2); }
.brand-page__meta { margin-top: 12px; font-size: var(--fs-sm); color: var(--text-muted); }

@media (max-width: 767px) {
  .brand-page__hero { grid-template-columns: 1fr; padding: 18px; }
  .brand-page__logo { height: 100px; }
}
</style>
