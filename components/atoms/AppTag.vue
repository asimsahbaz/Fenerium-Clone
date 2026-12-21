<script setup lang="ts">
/** Atom: Kaldırılabilir etiket (seçili filtreler gibi) */
withDefaults(defineProps<{ removable?: boolean, removeLabel?: string }>(), { removable: true, removeLabel: undefined })
const { t } = useLocale()
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="tag">
    <span class="tag__text"><slot /></span>
    <button v-if="removable" type="button" class="tag__remove" :aria-label="removeLabel ?? t('a11y.remove')" @click="emit('remove')">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </button>
  </span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 6px 0 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  background: var(--surface-2);
  font-size: var(--fs-sm);
  color: var(--brand-text);
}

.tag__remove {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
}

.tag__remove:hover { background: var(--surface); }
</style>
