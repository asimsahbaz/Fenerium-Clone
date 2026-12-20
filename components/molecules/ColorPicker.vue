<script setup lang="ts">
/** Molecule: Renk varyantları — her renk kardeş ürüne bağlantıdır (hedef sitedeki "RENK" küçük görselleri) */
import type { ColorVariant } from '~/types'

defineProps<{ variants: ColorVariant[], currentSlug: string, label: string }>()
</script>

<template>
  <div class="color-picker">
    <p class="color-picker__label">
      {{ label }}
    </p>
    <ul class="color-picker__list">
      <li v-for="v in variants" :key="v.slug">
        <NuxtLink
          :to="`/urun/${v.slug}`"
          class="color-picker__item"
          :class="{ 'is-current': v.slug === currentSlug }"
          :aria-current="v.slug === currentSlug ? 'true' : undefined"
          :title="v.color.name"
          replace
        >
          <AppImage :src="v.image" :alt="v.color.name" ratio="3 / 4" :width="54" :height="72" />
          <span class="color-picker__swatch"><AppColorSwatch :hex="v.color.hex" :code="v.color.code" :size="12" /></span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.color-picker__label { margin-bottom: 8px; font-size: var(--fs-base); color: var(--text-muted); }
.color-picker__list { display: flex; flex-wrap: wrap; gap: 8px; }

.color-picker__item {
  position: relative;
  display: block;
  width: 54px;
  border: 1px solid transparent;
  border-radius: 2px;
  overflow: hidden;
}

.color-picker__item:hover { border-color: var(--border); }
.color-picker__item.is-current { border-color: var(--border-strong); box-shadow: inset 0 0 0 1px var(--border-strong); }
.color-picker__swatch { position: absolute; right: 4px; bottom: 4px; }
</style>
