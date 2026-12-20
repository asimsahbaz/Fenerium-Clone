<script setup lang="ts">
/** Atom: Metin girişi. Ek öznitelikler (aria-*, required, name...) doğrudan <input>'a geçer. */
defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })

withDefaults(defineProps<{
  id?: string
  type?: 'text' | 'email' | 'password' | 'tel' | 'search' | 'number' | 'date'
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  readonly?: boolean
  size?: 'md' | 'lg'
  variant?: 'default' | 'soft'
}>(), { id: undefined, type: 'text', placeholder: undefined, size: 'md', variant: 'default' })

const emit = defineEmits<{ blur: [event: FocusEvent], focus: [event: FocusEvent], enter: [] }>()

const input = ref<HTMLInputElement | null>(null)
defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div class="field-input" :class="[`field-input--${size}`, `field-input--${variant}`, { 'is-invalid': invalid, 'is-disabled': disabled }]">
    <span v-if="$slots.prefix" class="field-input__affix"><slot name="prefix" /></span>
    <input
      :id="id"
      ref="input"
      v-model="model"
      class="field-input__control"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
      @blur="emit('blur', $event)"
      @focus="emit('focus', $event)"
      @keydown.enter="emit('enter')"
    >
    <span v-if="$slots.suffix" class="field-input__affix"><slot name="suffix" /></span>
  </div>
</template>

<style scoped>
.field-input {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 48px;
  padding: 0 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  transition: border-color 0.15s, box-shadow 0.15s;
}

.field-input--md { height: 44px; }
.field-input--lg { height: 52px; }
.field-input--soft { background: var(--surface-2); border-color: var(--border-strong); }

.field-input:focus-within {
  border-color: var(--border-strong);
  box-shadow: 0 0 0 3px rgb(54 108 224 / 15%);
}

.field-input.is-invalid { border-color: var(--danger); }
.field-input.is-disabled { opacity: 0.6; }

.field-input__control {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  font-size: var(--fs-base);
  color: var(--text);
}

.field-input__control::placeholder { color: var(--text-subtle); }
.field-input__control:focus-visible { outline: none; }

.field-input__affix {
  display: inline-flex;
  align-items: center;
  color: var(--text-subtle);
}
</style>
