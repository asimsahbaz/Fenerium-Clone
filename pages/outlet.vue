<script setup lang="ts">
/** Outlet — SSR. Geçen sezon ürünleri (kampanya: outlet). */
const { t } = useLocale()
const listing = useListingQuery({ campaign: 'outlet', sort: 'discount' })
const { data, status, error, refresh } = await useProductList('outlet', listing.query)

usePageSeo({
  title: () => t('outlet.title'),
  description: () => t('outlet.description'),
})
</script>

<template>
  <div class="container outlet-page">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('outlet.title'), to: null }]" />
    <header class="outlet-page__banner">
      <h1 class="outlet-page__title">
        {{ t('outlet.title') }}
      </h1>
      <p class="outlet-page__desc">
        {{ t('outlet.description') }}
      </p>
    </header>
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
.outlet-page { padding-block: 20px 40px; }

.outlet-page__banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin: 18px 0 32px;
  padding: 32px 16px;
  border-radius: var(--radius);
  background: linear-gradient(100deg, #172a6b, #2a3f95 60%, #1d3075);
  text-align: center;
}

.outlet-page__title { font-family: var(--font-display); font-size: 72px; font-style: italic; font-weight: 400; line-height: 0.9; color: var(--c-yellow); }
.outlet-page__desc { font-size: var(--fs-md); color: #fff; }
</style>
