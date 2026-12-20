<script setup lang="ts">
/**
 * Organism: Filtre paneli (masaüstünde sol sütun, mobilde çekmece içinde).
 * Facet'ler API'den gelir; seçimler `change` olayıyla sayfaya iletilir (URL güncellenir).
 */
import type { FacetOption, ProductFacets, ProductQuery } from '~/types'

const props = withDefaults(defineProps<{
  facets: ProductFacets | null
  query: ProductQuery
  categoryBase?: string | null
  hideGender?: boolean
  hideBrand?: boolean
  activeCount?: number
}>(), { categoryBase: null, hideGender: false, hideBrand: false, activeCount: 0 })

const emit = defineEmits<{ change: [patch: Partial<ProductQuery>], clear: [] }>()
const { t } = useLocale()

function toggleIn(list: string[] | undefined, value: string): string[] | undefined {
  const set = new Set(list ?? [])
  if (set.has(value)) set.delete(value)
  else set.add(value)
  return set.size ? [...set] : undefined
}

const selectedSizes = computed(() => props.query.size ?? [])
const selectedColors = computed(() => props.query.color ?? [])
const selectedBrands = computed(() => props.query.brand ?? [])
const selectedGenders = computed<string[]>(() => props.query.gender ?? [])

function onGender(option: FacetOption) {
  const next = toggleIn(selectedGenders.value, option.value)
  const genders = next?.filter((g): g is 'erkek' | 'kadin' | 'cocuk' | 'unisex' => ['erkek', 'kadin', 'cocuk', 'unisex'].includes(g))
  emit('change', { gender: genders?.length ? genders : undefined })
}
</script>

<template>
  <div class="filters">
    <FilterGroup v-if="facets?.categories.length" id="f-category" :title="t('listing.filters.category')" initially-open>
      <ul class="filters__cats">
        <li v-for="c in facets.categories" :key="c.value">
          <NuxtLink :to="`/kategori/${c.value}`" class="filters__cat">
            <span>{{ c.label }}</span><span class="filters__n">{{ c.count }}</span>
          </NuxtLink>
        </li>
      </ul>
    </FilterGroup>

    <FilterGroup v-if="facets?.sizes.length" id="f-size" :title="t('listing.filters.size')" :count="selectedSizes.length" :initially-open="selectedSizes.length > 0">
      <div class="filters__sizes">
        <AppSizeOption
          v-for="s in facets.sizes"
          :key="s.value"
          :label="s.label"
          compact
          :selected="selectedSizes.includes(s.value)"
          @select="emit('change', { size: toggleIn(query.size, s.value) })"
        />
      </div>
    </FilterGroup>

    <FilterGroup v-if="facets?.colors.length" id="f-color" :title="t('listing.filters.color')" :count="selectedColors.length" :initially-open="selectedColors.length > 0">
      <ul class="filters__list">
        <li v-for="c in facets.colors" :key="c.value">
          <AppCheckbox :model-value="selectedColors.includes(c.value)" size="sm" @update:model-value="emit('change', { color: toggleIn(query.color, c.value) })">
            <span class="filters__color"><AppColorSwatch :hex="c.hex ?? '#ccc'" :code="c.value" :size="16" />{{ c.label }}</span>
            <span class="filters__n">({{ c.count }})</span>
          </AppCheckbox>
        </li>
      </ul>
    </FilterGroup>

    <FilterGroup v-if="facets && facets.price.max > 0" id="f-price" :title="t('listing.filters.price')" :initially-open="query.minPrice !== undefined || query.maxPrice !== undefined">
      <PriceRangeFilter
        :min="query.minPrice ?? null"
        :max="query.maxPrice ?? null"
        :bounds-min="facets.price.min"
        :bounds-max="facets.price.max"
        @apply="(min, max) => emit('change', { minPrice: min ?? undefined, maxPrice: max ?? undefined })"
      />
    </FilterGroup>

    <FilterGroup v-if="!hideBrand && facets && facets.brands.length > 1" id="f-brand" :title="t('listing.filters.brand')" :count="selectedBrands.length" :initially-open="selectedBrands.length > 0">
      <ul class="filters__list">
        <li v-for="b in facets.brands" :key="b.value">
          <AppCheckbox :model-value="selectedBrands.includes(b.value)" size="sm" @update:model-value="emit('change', { brand: toggleIn(query.brand, b.value) })">
            {{ b.label }} <span class="filters__n">({{ b.count }})</span>
          </AppCheckbox>
        </li>
      </ul>
    </FilterGroup>

    <FilterGroup v-if="!hideGender && facets && facets.genders.length > 1" id="f-gender" :title="t('listing.filters.gender')" :count="selectedGenders.length">
      <ul class="filters__list">
        <li v-for="g in facets.genders" :key="g.value">
          <AppCheckbox :model-value="selectedGenders.includes(g.value)" size="sm" @update:model-value="onGender(g)">
            {{ g.label }} <span class="filters__n">({{ g.count }})</span>
          </AppCheckbox>
        </li>
      </ul>
    </FilterGroup>

    <div class="filters__sale">
      <AppCheckbox :model-value="Boolean(query.onSale)" size="sm" @update:model-value="emit('change', { onSale: $event ? true : undefined })">
        {{ t('listing.onSale') }}
      </AppCheckbox>
    </div>

    <button type="button" class="filters__clear" :disabled="activeCount === 0" @click="emit('clear')">
      {{ t('listing.clear') }}
    </button>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-direction: column; }
.filters__cats { display: flex; flex-direction: column; gap: 2px; }
.filters__cat { display: flex; justify-content: space-between; padding: 6px 0; font-size: var(--fs-sm); color: var(--text-2); }
.filters__cat:hover { color: var(--brand-text); }
.filters__n { color: var(--text-subtle); font-size: var(--fs-xs); margin-left: 4px; }
.filters__sizes { display: flex; flex-wrap: wrap; gap: 6px; }
.filters__list { display: flex; flex-direction: column; gap: 10px; }
.filters__color { display: inline-flex; align-items: center; gap: 8px; }
.filters__sale { padding: 14px 0; border-bottom: 1px solid var(--border); }

.filters__clear {
  margin-top: 16px;
  padding: 0;
  border: 0;
  background: none;
  font-size: var(--fs-base);
  color: var(--text-muted);
  text-decoration: underline;
  text-align: center;
}

.filters__clear:disabled { opacity: 0.5; cursor: default; }
</style>
