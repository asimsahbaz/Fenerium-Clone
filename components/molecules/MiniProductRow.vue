<script setup lang="ts">
/** Molecule: Küçük ürün satırı (arama paneli, popüler ürünler listesi) */
import type { ProductSummary } from '~/types'

defineProps<{ product: ProductSummary }>()
const emit = defineEmits<{ navigate: [] }>()
</script>

<template>
  <NuxtLink :to="`/urun/${product.slug}`" class="mini-row" @click="emit('navigate')">
    <span class="mini-row__img"><AppImage :src="product.image" :alt="product.name" :width="60" :height="80" /></span>
    <span class="mini-row__body">
      <span class="mini-row__name">{{ product.name }}</span>
      <AppPrice :value="product.price" />
    </span>
  </NuxtLink>
</template>

<style scoped>
.mini-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px;
  border-radius: var(--radius);
  background: var(--surface);
  transition: box-shadow 0.15s;
}

.mini-row:hover { box-shadow: var(--shadow-md); }
.mini-row__img { flex-shrink: 0; width: 56px; }
.mini-row__body { display: flex; flex-direction: column; gap: 10px; min-width: 0; }

.mini-row__name {
  font-size: var(--fs-sm);
  line-height: 1.35;
  color: var(--text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
