<script setup lang="ts">
/** Atom: Beden seçeneği düğmesi (stokta yoksa üstü çizili ve devre dışı) */
withDefaults(defineProps<{ label: string, selected?: boolean, disabled?: boolean, compact?: boolean }>(), {
  selected: false,
  disabled: false,
  compact: false,
})
const emit = defineEmits<{ select: [] }>()
</script>

<template>
  <button
    type="button"
    class="size-option"
    :class="{ 'is-selected': selected, 'size-option--compact': compact }"
    :aria-pressed="selected"
    :disabled="disabled"
    @click="emit('select')"
  >
    {{ label }}
  </button>
</template>

<style scoped>
.size-option {
  min-width: 0;
  height: 40px;
  padding: 0 8px;
  border: 1px solid var(--border);
  border-radius: 2px;
  background: var(--surface);
  font-size: var(--fs-base);
  color: var(--text);
  transition: border-color 0.15s, background-color 0.15s;
}

.size-option:hover:not(:disabled) { border-color: var(--brand-text); }
.size-option.is-selected { border-color: var(--brand); background: var(--brand); color: #fff; }

.size-option:disabled {
  color: var(--text-subtle);
  background: linear-gradient(to top right, transparent calc(50% - 1px), var(--border) 50%, transparent calc(50% + 1px)), var(--surface-3);
  cursor: not-allowed;
}

.size-option--compact { height: 28px; padding: 0 6px; font-size: var(--fs-xs); }
</style>
