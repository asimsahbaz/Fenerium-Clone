<script setup lang="ts">
/** Molecule: Sayfa konumu (Anasayfa > Erkek > Futbol) + schema.org BreadcrumbList */
import type { BreadcrumbItem } from '~/types'

const props = defineProps<{ items: BreadcrumbItem[] }>()
const { t } = useLocale()
const config = useRuntimeConfig()

useHead(() => ({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': props.items.map((item, i) => ({
        '@type': 'ListItem',
        'position': i + 1,
        'name': item.label,
        ...(item.to ? { item: `${config.public.siteUrl}${item.to}` } : {}),
      })),
    }),
  }],
}))
</script>

<template>
  <nav class="breadcrumb" :aria-label="t('a11y.breadcrumb')">
    <ol class="breadcrumb__list">
      <li v-for="(item, i) in items" :key="`${item.label}-${i}`" class="breadcrumb__item">
        <NuxtLink v-if="item.to" :to="item.to" class="breadcrumb__link">
          {{ item.label }}
        </NuxtLink>
        <span v-else aria-current="page">{{ item.label }}</span>
        <AppIcon v-if="i < items.length - 1" name="chevron-right" :size="12" class="breadcrumb__sep" />
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.breadcrumb__list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: var(--fs-sm);
  color: var(--text-muted);
}

.breadcrumb__item { display: inline-flex; align-items: center; gap: 6px; }
.breadcrumb__link:hover { color: var(--brand-text); text-decoration: underline; }
.breadcrumb__sep { color: var(--text-subtle); }
</style>
