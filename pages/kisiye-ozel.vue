<script setup lang="ts">
/** Kişiye Özel Ürünler — SSR. Forma kişiselleştirici + kişiselleştirilebilir formalar. */
const route = useRoute()
const { t } = useLocale()

const first = (v: unknown) => (typeof v === 'string' ? v : Array.isArray(v) && typeof v[0] === 'string' ? v[0] : '')
const initialBranch = computed(() => {
  const b = first(route.query.brans)
  return b === 'basketbol' || b === 'voleybol' ? b : 'futbol'
})

const listing = useListingQuery(() => ({ customizable: true }))
const { data, status, error, refresh } = await useProductList('customizable', listing.query)

usePageSeo({
  title: () => t('customizer.pageTitle'),
  description: () => t('customizer.pageDescription'),
})
</script>

<template>
  <div class="container personal-page">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('customizer.pageTitle'), to: null }]" />
    <h1 class="page-title personal-page__title">
      {{ t('customizer.pageTitle') }}
    </h1>
    <p class="personal-page__desc">
      {{ t('customizer.pageDescription') }}
    </p>
    <JerseyCustomizer
      :initial-name="first(route.query.isim)"
      :initial-number="first(route.query.numara)"
      :initial-branch="initialBranch"
      heading-level="h2"
      class="personal-page__customizer"
    />
    <h2 class="personal-page__subtitle">
      {{ t('customizer.customizableProducts') }}
    </h2>
    <ProductListing
      :result="data ?? null"
      :pending="status === 'pending'"
      :error="error"
      :query="listing.query.value"
      :active-count="listing.activeCount.value"
      :page-link="listing.pageLink"
      @change="listing.update"
      @clear="listing.clear"
      @retry="refresh()"
    />
  </div>
</template>

<style scoped>
.personal-page { padding-block: 20px 40px; }
.personal-page__title { margin-top: 18px; }
.personal-page__desc { margin: 6px 0 24px; color: var(--text-muted); font-size: var(--fs-base); }
.personal-page__customizer { margin-bottom: 48px; }
.personal-page__subtitle { margin-bottom: 20px; font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
</style>
