<script setup lang="ts">
/** Atom: Ayraç çizgisi (isteğe bağlı ortada metin) */
withDefaults(defineProps<{ spacing?: number }>(), { spacing: 16 })
</script>

<template>
  <div class="divider" :class="{ 'divider--text': $slots.default }" :style="{ marginBlock: `${spacing}px` }" role="separator">
    <span v-if="$slots.default" class="divider__text"><slot /></span>
  </div>
</template>

<style scoped>
.divider { height: 1px; background: var(--border-soft); }

.divider--text {
  display: flex;
  align-items: center;
  gap: 12px;
  height: auto;
  background: none;
  color: var(--text-subtle);
  font-size: var(--fs-sm);
}

.divider--text::before,
.divider--text::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-soft);
}
</style>
