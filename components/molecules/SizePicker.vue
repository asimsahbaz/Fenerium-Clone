<script setup lang="ts">
/** Molecule: Beden seçimi ızgarası (stokta olmayan bedenler devre dışı) */
import type { SizeStock } from '~/types'

const model = defineModel<string | null>({ default: null })
withDefaults(defineProps<{ sizes: SizeStock[], label: string, invalid?: boolean, compact?: boolean }>(), { invalid: false, compact: false })
const { size } = useLocale()
</script>

<template>
  <fieldset class="size-picker" :class="{ 'is-invalid': invalid, 'size-picker--compact': compact }">
    <legend class="sr-only">
      {{ label }}
    </legend>
    <AppSizeOption
      v-for="s in sizes"
      :key="s.size"
      :label="size(s.size)"
      :compact="compact"
      :selected="model === s.size"
      :disabled="s.stock <= 0"
      @select="model = s.size"
    />
  </fieldset>
</template>

<style scoped>
.size-picker {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px 12px;
  margin: 0;
  padding: 0;
  border: 0;
}

.size-picker--compact { display: flex; flex-wrap: wrap; gap: 6px; }
.size-picker.is-invalid :deep(.size-option:not(:disabled)) { border-color: var(--danger); }

@media (max-width: 420px) {
  .size-picker:not(.size-picker--compact) { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
</style>
