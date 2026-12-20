<script setup lang="ts">
/** Molecule: Mobil menüdeki görselli kategori kartı (görsel solda, etiket sağda) */
defineProps<{ label: string, to: string, image?: string | null }>()
const emit = defineEmits<{ navigate: [] }>()
</script>

<template>
  <NuxtLink :to="to" class="category-tile" @click="emit('navigate')">
    <img v-if="image" :src="image" alt="" class="category-tile__img" width="640" height="200" loading="lazy">
    <span class="category-tile__label">{{ label }}</span>
  </NuxtLink>
</template>

<style scoped>
.category-tile {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 96px;
  padding-right: 20px;
  border-radius: 2px;
  background: var(--surface-2);
  overflow: hidden;
}

.category-tile__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: left center;
}

.category-tile__label {
  position: relative;
  font-size: var(--fs-base);
  font-weight: 700;
  color: var(--c-navy);
  letter-spacing: 0.02em;
}
</style>
