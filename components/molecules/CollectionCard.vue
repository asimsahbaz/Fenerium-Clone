<script setup lang="ts">
/** Molecule: Koleksiyon kartı (görsel + sol altta başlık) */
import type { Collection } from '~/types'

defineProps<{ collection: Collection }>()
</script>

<template>
  <NuxtLink :to="collection.to" class="collection-card">
    <AppImage :src="collection.image" :alt="collection.title" ratio="600 / 760" :width="600" :height="760" />
    <span class="collection-card__title">{{ collection.title }}</span>
  </NuxtLink>
</template>

<style scoped>
.collection-card {
  position: relative;
  display: block;
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.collection-card :deep(img) { transition: transform 0.4s var(--ease); }
.collection-card:hover :deep(img) { transform: scale(1.04); }

.collection-card__title {
  position: absolute;
  left: 28px;
  right: 28px;
  bottom: 24px;
  font-size: 22px;
  font-weight: 400;
  line-height: 1.25;
  color: #fff;
  text-shadow: 0 1px 8px rgb(0 0 0 / 35%);
}
</style>
