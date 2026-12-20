<script setup lang="ts">
/**
 * Atom: Oranı sabit görsel kutusu (CLS önlemek için width/height verilir).
 * `priority` LCP görseli için tembel yüklemeyi kapatır.
 */
withDefaults(defineProps<{
  src: string
  alt: string
  ratio?: string
  width?: number
  height?: number
  priority?: boolean
  fit?: 'cover' | 'contain'
  rounded?: boolean
}>(), { ratio: '3 / 4', width: 600, height: 800, priority: false, fit: 'cover', rounded: false })
</script>

<template>
  <span class="image" :class="{ 'image--rounded': rounded }" :style="{ aspectRatio: ratio }">
    <img
      :src="src"
      :alt="alt"
      :width="width"
      :height="height"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      :decoding="priority ? undefined : 'async'"
      class="image__img"
      :style="{ objectFit: fit }"
    >
  </span>
</template>

<style scoped>
/*
 * Kök kurallar :where() ile düşük özgüllükte tutulur: üst bileşenin bu öğeye verdiği sınıflar
 * (ör. ürün kartındaki hover görseli, küçük resim genişlikleri) CSS dosyalarının yüklenme sırasından
 * bağımsız olarak her zaman kazanır. Kök öğeye position verilmez.
 */
:where(.image) {
  display: block;
  width: 100%;
  overflow: hidden;
  background: var(--image-bg);
}

:where(.image--rounded) { border-radius: var(--radius-sm); }

.image__img {
  width: 100%;
  height: 100%;
}
</style>
