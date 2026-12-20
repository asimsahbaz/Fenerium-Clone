<script setup lang="ts" generic="T extends string | number">
/** Atom: Radyo düğmesi (kart görünümü için `card` varyantı) */
defineOptions({ inheritAttrs: false })

const model = defineModel<T | null>({ default: null })

withDefaults(defineProps<{ value: T, name: string, disabled?: boolean, card?: boolean }>(), { disabled: false, card: false })
</script>

<template>
  <label class="radio" :class="{ 'radio--card': card, 'is-checked': model === value, 'is-disabled': disabled }">
    <input v-model="model" type="radio" class="radio__input" :name="name" :value="value" :disabled="disabled" v-bind="$attrs">
    <span class="radio__dot" aria-hidden="true" />
    <span class="radio__label"><slot /></span>
  </label>
</template>

<style scoped>
.radio {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
  font-size: var(--fs-base);
}

.radio__input { position: absolute; opacity: 0; width: 1px; height: 1px; }

.radio__dot {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: var(--surface);
  transition: border 0.15s;
}

.radio__input:checked + .radio__dot { border: 6px solid var(--brand); }
.radio__input:focus-visible + .radio__dot { outline: 2px solid var(--badge); outline-offset: 2px; }
.radio__label { flex: 1; min-width: 0; }

.radio--card {
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  transition: border-color 0.15s, background-color 0.15s;
}

.radio--card.is-checked { border-color: var(--border-strong); background: var(--surface-2); }
.radio.is-disabled { opacity: 0.5; cursor: not-allowed; }
</style>
