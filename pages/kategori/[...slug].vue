<script setup lang="ts">
/**
 * Kategori listeleme — SSR. Dinamik + iç içe rota: /kategori/erkek, /kategori/erkek/futbol/forma
 * Filtre/sıralama/sayfa durumu URL sorgusunda tutulur (useListingQuery).
 */
const route = useRoute()
const { t } = useLocale()

const path = computed(() => {
  const slug = route.params.slug
  return Array.isArray(slug) ? slug.join('/') : String(slug ?? '')
})

const { data: resolved, error: categoryError } = await useCategory(path)
throwPageError(categoryError.value)

const listing = useListingQuery(() => ({ category: resolved.value?.category.slug }))
const { data, status, error, refresh } = await useProductList(() => `cat:${path.value}`, listing.query)

const isGenderRoot = computed(() => ['erkek', 'kadin', 'cocuk'].includes(path.value.split('/')[0] ?? ''))
const title = computed(() => resolved.value?.breadcrumbs.slice(1).map(b => b.label).join(' ') ?? '')

usePageSeo({
  title,
  description: () => `${resolved.value?.category.description ?? ''} ${t('listing.results', { n: data.value?.pagination.total ?? 0 })}.`,
  image: () => data.value?.items[0]?.image,
})
</script>

<template>
  <div class="container category-page">
    <div class="category-page__top">
      <Breadcrumb v-if="resolved" :items="resolved.breadcrumbs" />
    </div>
    <header v-if="resolved" class="category-page__header">
      <h1 class="category-page__title">
        {{ title }}
      </h1>
      <ul v-if="resolved.children.length" class="category-page__chips no-scrollbar">
        <li v-for="c in resolved.children" :key="c.slug">
          <NuxtLink :to="`/kategori/${c.path}`" class="category-page__chip">
            {{ c.name }}<span>{{ c.productCount }}</span>
          </NuxtLink>
        </li>
      </ul>
    </header>
    <ProductListing
      :result="data ?? null"
      :pending="status === 'pending'"
      :error="error"
      :query="listing.query.value"
      :active-count="listing.activeCount.value"
      :page-link="listing.pageLink"
      :hide-gender="isGenderRoot"
      @change="listing.update"
      @clear="listing.clear"
      @retry="refresh()"
    />
  </div>
</template>

<style scoped>
.category-page { padding-block: 20px 40px; }
.category-page__top { margin-bottom: 18px; }
.category-page__header { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; margin-bottom: 24px; }
.category-page__title { font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }
.category-page__chips { display: flex; gap: 8px; overflow-x: auto; }

.category-page__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  font-size: var(--fs-sm);
  white-space: nowrap;
  color: var(--brand-text);
}

.category-page__chip span { font-size: var(--fs-xs); color: var(--text-subtle); }
.category-page__chip:hover { border-color: var(--brand-text); }
</style>
