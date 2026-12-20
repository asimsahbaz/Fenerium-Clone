<script setup lang="ts">
/** Molecule: Marka kartı (kurgusal markalar — yazı tabanlı logo) */
import type { Brand } from '~/types'

withDefaults(defineProps<{ brand: Brand, variant?: 'card' | 'logo' }>(), { variant: 'card' })
const { t } = useLocale()
</script>

<template>
  <NuxtLink v-if="variant === 'logo'" :to="`/marka/${brand.slug}`" class="brand-logo" :title="brand.name">
    {{ brand.logoText }}
  </NuxtLink>
  <NuxtLink v-else :to="`/marka/${brand.slug}`" class="brand-card">
    <span class="brand-card__logo" :style="{ '--brand-color': brand.color }">{{ brand.logoText }}</span>
    <span class="brand-card__name">{{ brand.name }}</span>
    <span class="brand-card__tagline">{{ brand.tagline }}</span>
    <span v-if="brand.productCount" class="brand-card__count">{{ t('brands.products', { n: brand.productCount }) }}</span>
  </NuxtLink>
</template>

<style scoped>
.brand-logo {
  display: grid;
  place-items: center;
  height: 64px;
  padding: 0 12px;
  font-family: var(--font-display);
  font-size: 24px;
  letter-spacing: 0.08em;
  color: var(--text-subtle);
  white-space: nowrap;
  transition: color 0.2s;
}

.brand-logo:hover { color: var(--brand-text); }

.brand-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 22px;
  border: 1px solid var(--border-soft);
  border-radius: var(--radius);
  background: var(--surface);
  transition: box-shadow 0.2s, border-color 0.2s;
}

.brand-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-md); }

.brand-card__logo {
  display: grid;
  place-items: center;
  height: 84px;
  margin-bottom: 8px;
  border-radius: var(--radius);
  background: var(--brand-color);
  color: #fff;
  font-family: var(--font-display);
  font-size: 30px;
  letter-spacing: 0.08em;
}

.brand-card__name { font-size: var(--fs-md); font-weight: 500; color: var(--brand-text); }
.brand-card__tagline { font-size: var(--fs-sm); color: var(--text-muted); }
.brand-card__count { margin-top: auto; padding-top: 8px; font-size: var(--fs-xs); color: var(--text-subtle); }
</style>
