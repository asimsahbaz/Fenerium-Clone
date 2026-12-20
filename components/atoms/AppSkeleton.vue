<script setup lang="ts">
/** Atom: İskelet yükleme bloğu */
withDefaults(defineProps<{ width?: string, height?: string, radius?: string, ratio?: string }>(), {
  width: '100%',
  height: '16px',
  radius: '4px',
  ratio: undefined,
})
</script>

<template>
  <span class="skeleton" aria-hidden="true" :style="{ width, height: ratio ? 'auto' : height, borderRadius: radius, aspectRatio: ratio }" />
</template>

<style scoped>
.skeleton {
  display: block;
  background: linear-gradient(90deg, var(--skeleton) 25%, var(--skeleton-shine) 37%, var(--skeleton) 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}

@keyframes shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
</style>
