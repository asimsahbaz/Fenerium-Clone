<script setup lang="ts">
/** Molecule: Adet seçici (− [n] +) */
const model = defineModel<number>({ default: 1 })

const props = withDefaults(defineProps<{ min?: number, max?: number, size?: 'sm' | 'md', label?: string }>(), {
  min: 1,
  max: 10,
  size: 'md',
  label: undefined,
})

const { t } = useLocale()

function set(value: number) {
  if (Number.isNaN(value)) return
  model.value = Math.max(props.min, Math.min(props.max, Math.round(value)))
}

function onInput(event: Event) {
  if (event.target instanceof HTMLInputElement) set(Number(event.target.value))
}
</script>

<template>
  <div class="qty" :class="`qty--${size}`" role="group" :aria-label="label ?? t('cart.quantity')">
    <button type="button" class="qty__btn" :disabled="model <= min" :aria-label="t('a11y.decrease')" @click="set(model - 1)">
      <AppIcon name="minus" :size="16" />
    </button>
    <input
      class="qty__input"
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :value="model"
      :aria-label="t('cart.quantity')"
      @change="onInput"
    >
    <button type="button" class="qty__btn" :disabled="model >= max" :aria-label="t('a11y.increase')" @click="set(model + 1)">
      <AppIcon name="plus" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.qty {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}

.qty__btn {
  display: grid;
  place-items: center;
  width: 36px;
  height: 38px;
  border: 0;
  background: none;
  color: var(--brand-text);
}

.qty__btn:disabled { color: var(--text-subtle); cursor: not-allowed; }

.qty__input {
  width: 40px;
  height: 38px;
  border: 0;
  background: none;
  text-align: center;
  font-size: var(--fs-base);
  font-weight: 500;
  appearance: textfield;
  -moz-appearance: textfield;
}

.qty__input::-webkit-outer-spin-button,
.qty__input::-webkit-inner-spin-button { appearance: none; margin: 0; }

.qty--sm .qty__btn { width: 30px; height: 32px; }
.qty--sm .qty__input { width: 32px; height: 32px; font-size: var(--fs-sm); }
</style>
