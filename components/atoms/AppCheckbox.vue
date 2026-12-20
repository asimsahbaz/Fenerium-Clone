<script setup lang="ts">
/** Atom: Onay kutusu (yerel input; klavye ve ekran okuyucu uyumlu) */
defineOptions({ inheritAttrs: false })

const model = defineModel<boolean>({ default: false })

withDefaults(defineProps<{ id?: string, disabled?: boolean, invalid?: boolean, size?: 'sm' | 'md' }>(), { id: undefined, size: 'md' })
</script>

<template>
  <label class="checkbox" :class="[`checkbox--${size}`, { 'is-disabled': disabled, 'is-invalid': invalid }]">
    <input :id="id" v-model="model" type="checkbox" class="checkbox__input" :disabled="disabled" :aria-invalid="invalid || undefined" v-bind="$attrs">
    <span class="checkbox__box" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5" /></svg>
    </span>
    <span v-if="$slots.default" class="checkbox__label"><slot /></span>
  </label>
</template>

<style scoped>
.checkbox {
  display: inline-flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-2);
}

.checkbox__input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}

.checkbox__box {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 1px solid var(--border);
  border-radius: 2px;
  background: var(--surface);
  color: transparent;
  transition: background-color 0.15s, border-color 0.15s;
}

.checkbox--sm .checkbox__box { width: 18px; height: 18px; }
.checkbox__input:checked + .checkbox__box { background: var(--brand); border-color: var(--brand); color: #fff; }
.checkbox__input:focus-visible + .checkbox__box { outline: 2px solid var(--badge); outline-offset: 2px; }
.checkbox.is-invalid .checkbox__box { border-color: var(--danger); }
.checkbox.is-disabled { opacity: 0.5; cursor: not-allowed; }
.checkbox__label { padding-top: 1px; }
</style>
