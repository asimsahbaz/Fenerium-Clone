<script setup lang="ts">
/** Molecule: Sayfalama. Sayfalar bağlantı olarak üretilir (SEO ve "yeni sekmede aç" için). */
const props = withDefaults(defineProps<{ page: number, totalPages: number, buildLink: (page: number) => string, window?: number }>(), { window: 1 })

const { t } = useLocale()

type PageItem = { type: 'page', value: number } | { type: 'gap', key: string }

const items = computed<PageItem[]>(() => {
  const { page, totalPages } = props
  const pages = new Set<number>([1, totalPages])
  for (let p = page - props.window; p <= page + props.window; p++) if (p >= 1 && p <= totalPages) pages.add(p)
  const sorted = [...pages].sort((a, b) => a - b)
  const out: PageItem[] = []
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && p - prev > 1) out.push({ type: 'gap', key: `gap-${p}` })
    out.push({ type: 'page', value: p })
  })
  return out
})
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" :aria-label="t('pagination.label')">
    <NuxtLink
      v-if="page > 1"
      :to="buildLink(page - 1)"
      class="pagination__item pagination__arrow"
      :aria-label="t('pagination.prev')"
    >
      <AppIcon name="chevron-left" :size="18" />
    </NuxtLink>
    <template v-for="item in items" :key="item.type === 'page' ? item.value : item.key">
      <span v-if="item.type === 'gap'" class="pagination__gap" aria-hidden="true">…</span>
      <NuxtLink
        v-else
        :to="buildLink(item.value)"
        class="pagination__item"
        :class="{ 'is-current': item.value === page }"
        :aria-current="item.value === page ? 'page' : undefined"
        :aria-label="t('pagination.page', { n: item.value })"
      >
        {{ item.value }}
      </NuxtLink>
    </template>
    <NuxtLink
      v-if="page < totalPages"
      :to="buildLink(page + 1)"
      class="pagination__item pagination__arrow"
      :aria-label="t('pagination.next')"
    >
      <AppIcon name="chevron-right" :size="18" />
    </NuxtLink>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.pagination__item {
  display: grid;
  place-items: center;
  min-width: 40px;
  height: 40px;
  padding: 0 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: var(--fs-base);
  color: var(--text-2);
}

.pagination__item:hover { border-color: var(--brand-text); color: var(--brand-text); }
.pagination__item.is-current { border-color: var(--brand); background: var(--brand); color: #fff; }
.pagination__gap { padding: 0 4px; color: var(--text-subtle); }
</style>
