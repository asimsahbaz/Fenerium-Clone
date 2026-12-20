<script setup lang="ts">
/**
 * Mağazalarımız — SSR. Mağaza listesi Express API'den (/api/stores) gelir.
 * Şehir seçimi URL'de tutulur (?sehir=) böylece filtrelenmiş görünüm paylaşılabilir ve SSR'da da doğru render edilir.
 */
import type { SelectOption, StoreLocation } from '~/types'

const route = useRoute()
const { t } = useLocale()
const api = useApi()

const { data: stores, status, error, refresh } = await useAsyncData('stores', () => api.get<StoreLocation[]>('/stores'))

const city = computed<string | null>({
  get: () => (typeof route.query.sehir === 'string' && route.query.sehir ? route.query.sehir : null),
  set: value => navigateTo({ query: { ...route.query, sehir: value ?? undefined } }, { replace: true }),
})
const search = ref('')
const debouncedSearch = useDebounce(search, 250)
const activeId = ref<string | null>(null)

const cityOptions = computed<SelectOption<string>[]>(() => {
  const cities = [...new Set((stores.value ?? []).map(s => s.city))].sort((a, b) => a.localeCompare(b, 'tr'))
  return cities.map(c => ({ value: c, label: c }))
})

const filtered = computed(() => {
  const q = debouncedSearch.value.trim().toLocaleLowerCase('tr')
  return (stores.value ?? []).filter(s => (!city.value || s.city === city.value)
    && (!q || `${s.name} ${s.district} ${s.city}`.toLocaleLowerCase('tr').includes(q)))
})

usePageSeo({
  title: () => t('stores.title'),
  description: () => t('stores.subtitle'),
})
</script>

<template>
  <div class="container stores-page">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('stores.title'), to: null }]" />
    <header class="stores-page__head">
      <h1 class="page-title">
        {{ t('stores.title') }}
      </h1>
      <p class="muted">
        {{ t('stores.subtitle') }}
      </p>
    </header>

    <ErrorState v-if="error" :message="t('errorPage.apiDown')" :retrying="status === 'pending'" @retry="refresh()" />
    <template v-else>
      <div class="stores-page__filters">
        <FormField id="store-city" v-slot="{ id }" :label="t('stores.selectCity')" hide-label>
          <AppSelect :id="id" v-model="city" :options="cityOptions" :placeholder="t('stores.allCities')" />
        </FormField>
        <FormField id="store-search" v-slot="{ id }" :label="t('stores.search')" hide-label>
          <AppInput :id="id" v-model="search" type="search" :placeholder="t('stores.search')">
            <template #prefix>
              <AppIcon name="search" :size="18" />
            </template>
          </AppInput>
        </FormField>
        <AppTag v-if="city" :remove-label="t('common.clear')" @remove="city = null">
          {{ city }}
        </AppTag>
      </div>

      <div class="stores-page__body">
        <StoreMap
          class="stores-page__map"
          :stores="stores ?? []"
          :selected-city="city"
          :active-id="activeId"
          :label="t('stores.title')"
          :note="t('stores.mapNote')"
          @select="city = $event"
        />
        <div class="stores-page__list" aria-live="polite">
          <p class="stores-page__count">
            {{ t('stores.count', { n: filtered.length }) }}
          </p>
          <h2 class="sr-only">
            {{ t('stores.listTitle') }}
          </h2>
          <EmptyState v-if="!filtered.length" icon="store" :title="t('stores.empty')" compact />
          <ul v-else class="stores-page__cards">
            <li v-for="s in filtered" :key="s.id">
              <StoreCard :store="s" :active="activeId === s.id" @focus="activeId = $event" />
            </li>
          </ul>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.stores-page { padding-block: 8px 40px; }
.stores-page__head { margin: 8px 0 20px; }
.stores-page__filters { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 20px; }
.stores-page__filters > :deep(.form-field) { width: 260px; }
.stores-page__body { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 28px; align-items: start; }
.stores-page__map { position: sticky; top: 150px; }
.stores-page__count { margin-bottom: 10px; font-size: var(--fs-sm); color: var(--text-muted); }
.stores-page__cards { display: flex; flex-direction: column; gap: 12px; max-height: 640px; overflow-y: auto; padding-right: 4px; }

@media (max-width: 1023px) {
  .stores-page__body { grid-template-columns: 1fr; }
  .stores-page__map { position: static; }
  .stores-page__cards { max-height: none; }
}

@media (max-width: 600px) {
  .stores-page__filters > :deep(.form-field) { width: 100%; }
}
</style>
