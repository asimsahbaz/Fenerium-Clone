<script setup lang="ts">
/** Molecule: Tek bir değerlendirme */
import type { Review } from '~/types'

withDefaults(defineProps<{ review: Review, showProduct?: boolean, deletable?: boolean }>(), { showProduct: false, deletable: false })
const emit = defineEmits<{ delete: [id: string] }>()
const { t, date, size } = useLocale()
</script>

<template>
  <article class="review">
    <header class="review__head">
      <AppRating :value="review.rating" :size="14" :label="t('a11y.rating', { value: review.rating })" />
      <time class="review__date" :datetime="review.createdAt">{{ date(review.createdAt) }}</time>
    </header>
    <NuxtLink v-if="showProduct" :to="`/urun/${review.productSlug}`" class="review__product">
      {{ review.productName }}
    </NuxtLink>
    <h3 class="review__title">
      {{ review.title }}
    </h3>
    <p class="review__comment">
      {{ review.comment }}
    </p>
    <footer class="review__foot">
      <span class="review__author">{{ review.userName }}</span>
      <span v-if="review.size">· {{ t('reviews.sizeBought', { size: size(review.size) }) }}</span>
      <AppButton v-if="deletable" variant="ghost" size="sm" class="review__delete" @click="emit('delete', review.id)">
        <AppIcon name="trash" :size="14" />{{ t('common.delete') }}
      </AppButton>
    </footer>
  </article>
</template>

<style scoped>
.review { padding: 18px 0; border-bottom: 1px solid var(--border-soft); }
.review__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.review__date { font-size: var(--fs-xs); color: var(--text-subtle); }
.review__product { display: inline-block; margin-top: 6px; font-size: var(--fs-sm); color: var(--brand-text); text-decoration: underline; }
.review__title { margin-top: 8px; font-size: var(--fs-base); font-weight: 500; }
.review__comment { margin-top: 4px; font-size: var(--fs-base); line-height: 1.6; color: var(--text-2); }
.review__foot { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 10px; font-size: var(--fs-xs); color: var(--text-muted); }
.review__author { font-weight: 500; color: var(--text-2); }
.review__delete { margin-left: auto; color: var(--danger); }
</style>
