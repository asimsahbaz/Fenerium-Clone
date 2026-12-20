<script setup lang="ts">
/** Molecule: Puan özeti — ortalama, yıldızlar ve 5→1 dağılım çubukları */
import type { RatingSummary } from '~/types'

const props = defineProps<{ summary: RatingSummary }>()
const { t } = useLocale()
const max = computed(() => Math.max(1, ...props.summary.distribution))
</script>

<template>
  <div class="rating-summary">
    <div class="rating-summary__score">
      <strong>{{ summary.average.toFixed(1) }}</strong>
      <AppRating :value="summary.average" :size="18" :label="t('a11y.rating', { value: summary.average.toFixed(1) })" />
      <span>{{ t('reviews.count', { n: summary.count }) }}</span>
    </div>
    <ul class="rating-summary__bars">
      <li v-for="star in [5, 4, 3, 2, 1]" :key="star" class="rating-summary__row">
        <span>{{ t('reviews.stars', { n: star }) }}</span>
        <span class="rating-summary__bar"><span :style="{ width: `${((summary.distribution[star - 1] ?? 0) / max) * 100}%` }" /></span>
        <span class="rating-summary__n">{{ summary.distribution[star - 1] ?? 0 }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.rating-summary {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 32px;
  align-items: center;
  padding: 20px;
  border-radius: var(--radius);
  background: var(--surface-2);
}

.rating-summary__score { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: var(--fs-sm); color: var(--text-muted); }
.rating-summary__score strong { font-size: 40px; line-height: 1; color: var(--brand-text); font-weight: 500; }
.rating-summary__bars { display: flex; flex-direction: column; gap: 6px; }
.rating-summary__row { display: grid; grid-template-columns: 70px 1fr 28px; align-items: center; gap: 10px; font-size: var(--fs-sm); color: var(--text-muted); }
.rating-summary__bar { height: 6px; border-radius: 3px; background: var(--border-soft); overflow: hidden; }
.rating-summary__bar span { display: block; height: 100%; background: #f5b301; }
.rating-summary__n { text-align: right; }

@media (max-width: 520px) {
  .rating-summary { grid-template-columns: 1fr; }
}
</style>
