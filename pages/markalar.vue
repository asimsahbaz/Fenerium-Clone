<script setup lang="ts">
/** Tüm markalar — SSR */
const { t } = useLocale()
const { data: brands, status, error, refresh } = await useBrands()

usePageSeo({
  title: () => t('brands.title'),
  description: () => (brands.value ?? []).map(b => b.name).join(', '),
})
</script>

<template>
  <div class="container brands-page">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('brands.title'), to: null }]" />
    <h1 class="page-title brands-page__title">
      {{ t('brands.title') }}
    </h1>
    <ErrorState v-if="error" :message="t('errorPage.apiDown')" :retrying="status === 'pending'" @retry="refresh()" />
    <ul v-else class="brands-page__grid">
      <li v-for="brand in brands ?? []" :key="brand.slug">
        <BrandCard :brand="brand" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.brands-page { padding-block: 20px 40px; }
.brands-page__title { margin: 18px 0 24px; }
.brands-page__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
</style>
