<script setup lang="ts">
/** Atom: Yükleniyor göstergesi */
withDefaults(defineProps<{ size?: number, label?: string }>(), { size: 28, label: undefined })
const { t } = useLocale()
</script>

<template>
  <span class="spinner" role="status" :style="{ width: `${size}px`, height: `${size}px` }">
    <span class="sr-only">{{ label ?? t('common.loading') }}</span>
  </span>
</template>

<style scoped>
.spinner {
  display: inline-block;
  border: 3px solid var(--border-soft);
  border-top-color: var(--brand-text);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
