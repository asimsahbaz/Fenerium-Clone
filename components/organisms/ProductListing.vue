<script setup lang="ts">
/**
 * Organism: Listeleme görünümü — filtre paneli (masaüstü yan sütun / mobil çekmece), sıralama,
 * seçili filtre etiketleri, ürün ızgarası, sayfalama ve yükleme/hata/boş durumları.
 * Veriyi sayfa çeker (useProductList); bu organism yalnızca gösterir ve değişiklikleri bildirir.
 */
import type { ProductListResult, ProductQuery, ProductSortKey } from '~/types'

const props = withDefaults(defineProps<{
  result: ProductListResult | null
  pending: boolean
  error: unknown
  query: ProductQuery
  activeCount: number
  pageLink: (page: number) => string
  hideGender?: boolean
  hideBrand?: boolean
}>(), { hideGender: false, hideBrand: false })

const emit = defineEmits<{ change: [patch: Partial<ProductQuery>], clear: [], retry: [] }>()
const { t, price, size } = useLocale()
const ui = useUiStore()

const filtersOpen = computed({
  get: () => ui.activeDrawer === 'filters',
  set: (v: boolean) => {
    if (!v) ui.closeDrawer()
  },
})

const sort = computed<ProductSortKey>({
  get: () => props.query.sort ?? 'recommended',
  set: (value) => emit('change', { sort: value }),
})

interface ActiveTag { key: string, label: string, patch: Partial<ProductQuery> }

const activeTags = computed<ActiveTag[]>(() => {
  const q = props.query
  const facets = props.result?.facets
  const tags: ActiveTag[] = []
  q.size?.forEach(s => tags.push({ key: `size-${s}`, label: `${t('product.size')}: ${size(s)}`, patch: { size: q.size?.filter(x => x !== s) } }))
  q.color?.forEach(c => tags.push({ key: `color-${c}`, label: facets?.colors.find(f => f.value === c)?.label ?? c, patch: { color: q.color?.filter(x => x !== c) } }))
  q.brand?.forEach(b => tags.push({ key: `brand-${b}`, label: facets?.brands.find(f => f.value === b)?.label ?? b, patch: { brand: q.brand?.filter(x => x !== b) } }))
  q.gender?.forEach(g => tags.push({ key: `gender-${g}`, label: facets?.genders.find(f => f.value === g)?.label ?? g, patch: { gender: q.gender?.filter(x => x !== g) } }))
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    tags.push({ key: 'price', label: `${q.minPrice !== undefined ? price(q.minPrice) : '0'} – ${q.maxPrice !== undefined ? price(q.maxPrice) : '∞'}`, patch: { minPrice: undefined, maxPrice: undefined } })
  }
  if (q.onSale) tags.push({ key: 'sale', label: t('listing.onSale'), patch: { onSale: undefined } })
  return tags
})

function removeTag(tag: ActiveTag) {
  const patch = { ...tag.patch }
  for (const key of ['size', 'color', 'brand', 'gender'] as const) {
    const value = patch[key]
    if (Array.isArray(value) && value.length === 0) patch[key] = undefined
  }
  emit('change', patch)
}
</script>

<template>
  <div class="listing">
    <aside class="listing__aside" :aria-label="t('listing.filter')">
      <FilterSidebar
        :facets="result?.facets ?? null"
        :query="query"
        :active-count="activeCount"
        :hide-gender="hideGender"
        :hide-brand="hideBrand"
        @change="emit('change', $event)"
        @clear="emit('clear')"
      />
    </aside>

    <div class="listing__main">
      <div class="listing__toolbar">
        <button type="button" class="listing__filter-btn" @click="ui.openDrawer('filters')">
          <AppIcon name="filter" :size="18" />{{ t('listing.filter') }}
          <AppBadge v-if="activeCount" variant="count">
            {{ activeCount }}
          </AppBadge>
        </button>
        <p class="listing__count" aria-live="polite">
          <template v-if="result">
            {{ t('listing.results', { n: result.pagination.total }) }}
          </template>
        </p>
        <SortSelect v-model="sort" />
      </div>

      <div v-if="activeTags.length" class="listing__tags" :aria-label="t('listing.activeFilters')">
        <AppTag v-for="tag in activeTags" :key="tag.key" :remove-label="`${t('common.clear')}: ${tag.label}`" @remove="removeTag(tag)">
          {{ tag.label }}
        </AppTag>
        <button type="button" class="listing__clear-all" @click="emit('clear')">
          {{ t('listing.clear') }}
        </button>
      </div>

      <ErrorState v-if="error && !result" :title="t('errorPage.apiDown')" :message="t('errorPage.genericDesc')" :retrying="pending" @retry="emit('retry')" />
      <EmptyState v-else-if="result && result.items.length === 0 && !pending" icon="search" :title="t('listing.empty')" :description="t('listing.emptyHint')">
        <AppButton v-if="activeCount" variant="outline" @click="emit('clear')">
          {{ t('listing.clear') }}
        </AppButton>
        <AppButton to="/" variant="primary">
          {{ t('common.home') }}
        </AppButton>
      </EmptyState>
      <template v-else>
        <h2 class="sr-only">
          {{ t('listing.productsHeading') }}
        </h2>
        <ProductGrid :products="result?.items ?? []" :loading="pending" />
        <Pagination
          v-if="result"
          class="listing__pagination"
          :page="result.pagination.page"
          :total-pages="result.pagination.totalPages"
          :build-link="pageLink"
        />
      </template>
    </div>

    <ClientOnly>
      <DrawerShell v-model:open="filtersOpen" side="left" :title="t('listing.filter')" width="min(380px, 100vw)">
        <FilterSidebar
          :facets="result?.facets ?? null"
          :query="query"
          :active-count="activeCount"
          :hide-gender="hideGender"
          :hide-brand="hideBrand"
          @change="emit('change', $event)"
          @clear="emit('clear')"
        />
        <template #footer>
          <AppButton variant="primary" block @click="ui.closeDrawer()">
            {{ t('listing.showResults', { n: result?.pagination.total ?? 0 }) }}
          </AppButton>
        </template>
      </DrawerShell>
    </ClientOnly>
  </div>
</template>

<style scoped>
.listing { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 40px; align-items: start; }
.listing__aside { position: sticky; top: 170px; max-height: calc(100vh - 190px); overflow-y: auto; padding-right: 4px; }
.listing__toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
.listing__count { font-size: var(--fs-sm); color: var(--text-muted); }

.listing__filter-btn {
  display: none;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  font-size: var(--fs-sm);
  color: var(--brand-text);
}

.listing__tags { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 16px; }
.listing__clear-all { border: 0; background: none; font-size: var(--fs-sm); color: var(--text-muted); text-decoration: underline; }
.listing__pagination { margin-top: 32px; }

@media (max-width: 1023px) {
  .listing { grid-template-columns: 1fr; }
  .listing__aside { display: none; }
  .listing__filter-btn { display: inline-flex; }
  .listing__count { flex: 1; }
}

@media (max-width: 480px) {
  .listing__count { display: none; }
}
</style>
