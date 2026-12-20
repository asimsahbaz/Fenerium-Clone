<script setup lang="ts" generic="T extends string | number">
/** Atom: Yerel <select> (erişilebilir, mobilde sistem seçicisini kullanır) */
import type { SelectOption } from '~/types'

defineOptions({ inheritAttrs: false })

const model = defineModel<T | null>({ default: null })

withDefaults(defineProps<{
  id?: string
  options: SelectOption<T>[]
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  size?: 'sm' | 'md'
}>(), { id: undefined, placeholder: undefined, size: 'md' })

const emit = defineEmits<{ blur: [event: FocusEvent] }>()
</script>

<template>
  <div class="select" :class="[`select--${size}`, { 'is-invalid': invalid }]">
    <select
      :id="id"
      v-model="model"
      class="select__control"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
      @blur="emit('blur', $event)"
    >
      <option v-if="placeholder" :value="null" disabled>
        {{ placeholder }}
      </option>
      <option v-for="opt in options" :key="opt.value" :value="opt.value" :disabled="opt.disabled">
        {{ opt.label }}
      </option>
    </select>
    <svg class="select__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
  </div>
</template>

<style scoped>
.select { position: relative; width: 100%; }

.select__control {
  width: 100%;
  height: 44px;
  padding: 0 40px 0 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  font-size: var(--fs-base);
  appearance: none;
  cursor: pointer;
}

.select--sm .select__control { height: 38px; font-size: 13px; }
.select__control:focus { outline: none; border-color: var(--border-strong); box-shadow: 0 0 0 3px rgb(54 108 224 / 15%); }
.select.is-invalid .select__control { border-color: var(--danger); }

.select__chevron {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}
</style>
