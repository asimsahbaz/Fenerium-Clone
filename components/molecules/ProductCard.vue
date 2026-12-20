<script setup lang="ts">
/**
 * Molecule: Ürün kartı (hedef sitedeki yerleşim: görsel + etiket, ad, fiyat ve sarı "+" düğmesi).
 * Favori ve hızlı önizleme işlemleri olay (emit) olarak üst bileşene iletilir.
 */
import type { ProductSummary } from '~/types'

const props = withDefaults(defineProps<{
  product: ProductSummary
  favorite?: boolean
  priority?: boolean
  bordered?: boolean
}>(), { favorite: false, priority: false, bordered: false })

const emit = defineEmits<{ 'quick-view': [slug: string], 'toggle-favorite': [id: string, name: string] }>()
const { t } = useLocale()
const to = computed(() => `/urun/${props.product.slug}`)
const badge = computed(() => props.product.badges[0] ?? null)
</script>

<template>
  <article class="product-card" :class="{ 'product-card--bordered': bordered }">
    <div class="product-card__media">
      <NuxtLink :to="to" class="product-card__image-link" :aria-label="product.name" tabindex="-1">
        <AppImage :src="product.image" :alt="product.name" :priority="priority" rounded class="product-card__image" />
        <AppImage v-if="product.hoverImage" :src="product.hoverImage" alt="" rounded class="product-card__image product-card__image--hover" aria-hidden="true" />
      </NuxtLink>
      <AppBadge v-if="badge" :variant="badge.type === 'new' ? 'yellow' : 'blue'" class="product-card__badge">
        {{ badge.label }}
      </AppBadge>
      <button
        type="button"
        class="product-card__fav"
        :class="{ 'is-active': favorite }"
        :aria-pressed="favorite"
        :aria-label="favorite ? t('a11y.favoriteRemove') : t('a11y.favoriteAdd')"
        @click="emit('toggle-favorite', product.id, product.name)"
      >
        <AppIcon name="heart" :size="18" />
      </button>
      <span v-if="!product.inStock" class="product-card__soldout">{{ t('product.outOfStock') }}</span>
    </div>
    <h3 class="product-card__title">
      <NuxtLink :to="to">
        {{ product.name }}
      </NuxtLink>
    </h3>
    <div class="product-card__footer">
      <div class="product-card__prices">
        <AppPrice :value="product.price" />
        <AppPrice v-if="product.oldPrice" :value="product.oldPrice" variant="old" />
      </div>
      <button
        type="button"
        class="product-card__add"
        :aria-label="`${t('a11y.quickView')}: ${product.name}`"
        @click="emit('quick-view', product.slug)"
      >
        <AppIcon name="plus" :size="16" :stroke-width="2.5" />
      </button>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
  border-radius: var(--radius);
  background: var(--surface);
  transition: box-shadow 0.2s;
}

.product-card:hover { box-shadow: var(--shadow-md); }
.product-card--bordered { border: 1px solid var(--border-soft); }
.product-card__media { position: relative; }
.product-card__image-link { display: block; position: relative; }
.product-card__media .product-card__image--hover { position: absolute; inset: 0; opacity: 0; transition: opacity 0.25s; }

@media (hover: hover) {
  .product-card:hover .product-card__image--hover { opacity: 1; }
}

.product-card__badge { position: absolute; top: 10px; left: 10px; }

.product-card__fav {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: rgb(255 255 255 / 85%);
  color: var(--c-navy);
  opacity: 0;
  transition: opacity 0.2s, color 0.2s;
}

.product-card:hover .product-card__fav,
.product-card__fav:focus-visible,
.product-card__fav.is-active { opacity: 1; }
.product-card__fav.is-active :deep(svg) { fill: var(--c-yellow); color: var(--c-navy); }

@media (hover: none) {
  .product-card__fav { opacity: 1; }
}

.product-card__soldout {
  position: absolute;
  inset: auto 10px 10px;
  padding: 6px;
  border-radius: 2px;
  background: rgb(255 255 255 / 90%);
  color: var(--c-gray-700);
  font-size: var(--fs-sm);
  text-align: center;
}

.product-card__title {
  margin-top: 16px;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.33;
  color: var(--text);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(13px * 1.33 * 2);
}

.product-card__title a:hover { color: var(--brand-text); }

.product-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 16px;
}

.product-card__prices { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 8px; }

.product-card__add {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: var(--c-yellow);
  color: var(--c-navy);
  transition: transform 0.15s;
}

.product-card__add:hover { transform: scale(1.12); }

@media (max-width: 767px) {
  .product-card { padding: 10px; }
  .product-card__title { margin-top: 10px; }
}
</style>
