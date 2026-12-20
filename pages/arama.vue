<script setup lang="ts">
/** Arama sonuçları — SSR. /arama?q=forma&sort=price-asc */
import type { ProductListResult } from '~/types'

const { t } = useLocale()
const api = useApi()
const ui = useUiStore()
const listing = useListingQuery()
const q = computed(() => listing.query.value.q?.trim() ?? '')

const { data, status, error, refresh } = await useAsyncData(
  'search-results',
  () => (q.value ? api.get<ProductListResult>('/search', toApiQuery(listing.query.value)) : Promise.resolve(null)),
  { watch: [listing.query] },
)

watch(q, (value) => {
  ui.searchDraft = value
}, { immediate: true })

usePageSeo({
  title: () => (q.value ? `"${q.value}" — ${t('search.pageTitle')}` : t('search.pageTitle')),
  description: () => t('search.resultsFor', { q: q.value, n: data.value?.pagination.total ?? 0 }),
})
</script>

<template>
  <div class="container search-page">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('search.pageTitle'), to: null }]" />
    <h1 class="search-page__title">
      <template v-if="q && data">
        {{ t('search.resultsFor', { q, n: data.pagination.total }) }}
      </template>
      <template v-else>
        {{ t('search.pageTitle') }}
      </template>
    </h1>

    <EmptyState v-if="!q" icon="search" :title="t('search.emptyQuery')">
      <AppButton variant="primary" @click="ui.openModal('search')">
        {{ t('search.title') }}
      </AppButton>
    </EmptyState>
    <ProductListing
      v-else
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
.search-page { padding-block: 20px 40px; }
.search-page__title { margin: 18px 0 24px; font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }
</style>
