<script setup lang="ts">
/**
 * Organism: Anlık arama paneli — popüler ürünler, cinsiyet sekmeleri, debounce'lu öneriler.
 */
import type { SearchSuggestions } from '~/types'

const ui = useUiStore()
const { t } = useLocale()
const fetchSuggestions = useSearchSuggestions()

const open = computed({
  get: () => ui.activeModal === 'search',
  set: (value: boolean) => {
    if (!value) ui.closeModal()
  },
})

type GenderTab = 'all' | 'erkek' | 'kadin' | 'cocuk'
const TABS: Array<{ value: GenderTab, key: 'search.all' | 'search.men' | 'search.women' | 'search.kids' }> = [
  { value: 'all', key: 'search.all' },
  { value: 'erkek', key: 'search.men' },
  { value: 'kadin', key: 'search.women' },
  { value: 'cocuk', key: 'search.kids' },
]

const gender = ref<GenderTab>('all')
const query = computed({ get: () => ui.searchDraft, set: (v: string) => { ui.searchDraft = v } })
const debounced = useDebounce(query, 250)
const loading = ref(false)
const failed = ref(false)
const result = ref<SearchSuggestions | null>(null)
const popular = ref<SearchSuggestions | null>(null)
let requestId = 0

async function load() {
  const id = ++requestId
  loading.value = true
  failed.value = false
  try {
    const data = await fetchSuggestions(debounced.value.trim(), gender.value === 'all' ? undefined : gender.value)
    if (id !== requestId) return
    if (!debounced.value.trim()) popular.value = data
    result.value = data
  }
  catch {
    if (id === requestId) failed.value = true
  }
  finally {
    if (id === requestId) loading.value = false
  }
}

watch([open, debounced, gender], ([isOpen]) => {
  if (isOpen) load()
}, { immediate: true })

function submit(q: string) {
  if (!q) return
  ui.closeModal()
  navigateTo({ path: '/arama', query: { q, ...(gender.value !== 'all' ? { gender: gender.value } : {}) } })
}

const hasQuery = computed(() => debounced.value.trim().length >= 2)
</script>

<template>
  <ModalShell v-model:open="open" size="xl" header-tone="soft" :labelledby="'search-title'">
    <template #header>
      <h2 id="search-title" class="search__title">
        {{ t('search.heading') }}
      </h2>
    </template>
    <div class="search">
      <aside class="search__popular">
        <h3 class="search__aside-title">
          {{ t('search.popularProducts') }}
        </h3>
        <ul v-if="popular" class="search__popular-list">
          <li v-for="p in popular.products.slice(0, 4)" :key="p.id">
            <MiniProductRow :product="p" @navigate="ui.closeModal()" />
          </li>
        </ul>
        <div v-else class="search__popular-list">
          <AppSkeleton v-for="n in 4" :key="n" height="96px" />
        </div>
      </aside>

      <section class="search__main">
        <div class="search__bar">
          <SearchBar v-model="query" :placeholder="t('search.placeholder')" :button-label="t('search.title')" autofocus size="lg" @submit="submit" />
          <div class="search__tabs" role="tablist" :aria-label="t('listing.filters.gender')">
            <button
              v-for="tab in TABS"
              :key="tab.value"
              type="button"
              role="tab"
              :aria-selected="gender === tab.value"
              class="search__tab"
              :class="{ 'is-active': gender === tab.value }"
              @click="gender = tab.value"
            >
              {{ t(tab.key) }}
            </button>
          </div>
        </div>

        <div class="search__results" aria-live="polite">
          <div v-if="loading && !result" class="search__loading">
            <AppSpinner />
          </div>
          <p v-else-if="failed" class="search__empty">
            {{ t('errorPage.apiDown') }}
          </p>
          <template v-else-if="result">
            <div v-if="hasQuery && (result.categories.length || result.brands.length)" class="search__chips">
              <NuxtLink v-for="c in result.categories" :key="c.slug" :to="`/kategori/${c.path}`" class="search__chip" @click="ui.closeModal()">
                <AppIcon name="grid" :size="14" />{{ c.name }} <small>/{{ c.path.split('/')[0] }}</small>
              </NuxtLink>
              <NuxtLink v-for="b in result.brands" :key="b.slug" :to="`/marka/${b.slug}`" class="search__chip" @click="ui.closeModal()">
                <AppIcon name="tag" :size="14" />{{ b.name }}
              </NuxtLink>
            </div>
            <ul v-if="result.products.length" class="search__grid">
              <li v-for="p in result.products" :key="p.id">
                <MiniProductRow :product="p" @navigate="ui.closeModal()" />
              </li>
            </ul>
            <div v-else class="search__empty">
              <p>{{ t('search.noResults', { q: debounced }) }}</p>
              <p class="muted">
                {{ t('search.tryAgain') }}
              </p>
            </div>
            <div v-if="!hasQuery" class="search__terms">
              <h3 class="search__aside-title">
                {{ t('search.popularTerms') }}
              </h3>
              <div class="search__chips">
                <button v-for="term in result.popularTerms" :key="term" type="button" class="search__chip" @click="query = term">
                  {{ term }}
                </button>
              </div>
            </div>
            <AppButton v-if="hasQuery && result.products.length" variant="outline" block @click="submit(debounced.trim())">
              {{ t('search.seeAll') }}<AppIcon name="arrow-right" :size="16" />
            </AppButton>
          </template>
        </div>
      </section>
    </div>
  </ModalShell>
</template>

<style scoped>
.search__title { max-width: 520px; font-size: 22px; font-weight: 400; line-height: 1.3; color: var(--text); }
.search { display: grid; grid-template-columns: 260px 1fr; gap: 28px; min-height: 420px; }
.search__popular { padding: 4px 16px 16px; margin: -28px 0 -28px -40px; padding-left: 24px; padding-top: 24px; background: var(--surface-2); }
.search__aside-title { margin-bottom: 14px; font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }
.search__popular-list { display: flex; flex-direction: column; gap: 10px; }
.search__main { display: flex; flex-direction: column; gap: 16px; min-width: 0; }

.search__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
}

.search__bar :deep(.search-bar) { flex: 1; }
.search__bar :deep(.field-input) { border: 0; background: transparent; box-shadow: none; }
.search__tabs { display: flex; gap: 4px; flex-shrink: 0; }

.search__tab {
  height: 38px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--radius);
  background: none;
  font-size: var(--fs-sm);
  color: var(--text-2);
}

.search__tab.is-active { background: var(--c-blue); color: #fff; }
.search__results { display: flex; flex-direction: column; gap: 16px; padding: 16px; border-radius: var(--radius); background: var(--surface-2); }
.search__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.search__loading { display: grid; place-items: center; padding: 48px; }
.search__empty { padding: 24px; text-align: center; font-size: var(--fs-base); }
.search__chips { display: flex; flex-wrap: wrap; gap: 8px; }

.search__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  background: var(--surface);
  font-size: var(--fs-sm);
  color: var(--brand-text);
}

.search__chip small { color: var(--text-subtle); }

@media (max-width: 860px) {
  .search { grid-template-columns: 1fr; }
  .search__popular { display: none; }
  .search__bar { flex-direction: column; align-items: stretch; }
  .search__tabs { overflow-x: auto; }
  .search__grid { grid-template-columns: 1fr; }
}
</style>
