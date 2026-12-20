<script setup lang="ts">
/** Atom: Aç/kapa anahtarı (role="switch") */
const model = defineModel<boolean>({ default: false })

withDefaults(defineProps<{ label: string, disabled?: boolean }>(), { disabled: false })
</script>

<template>
  <button
    type="button"
    role="switch"
    class="switch"
    :aria-checked="model"
    :disabled="disabled"
    @click="model = !model"
  >
    <span class="switch__track" aria-hidden="true"><span class="switch__thumb" /></span>
    <span class="switch__label">{{ label }}</span>
  </button>
</template>

<style scoped>
.switch {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  border: 0;
  background: none;
  font-size: var(--fs-base);
  color: var(--text-2);
}

.switch__track {
  position: relative;
  width: 40px;
  height: 22px;
  border-radius: var(--radius-pill);
  background: var(--border);
  transition: background-color 0.2s;
}

.switch__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s var(--ease);
}

.switch[aria-checked='true'] .switch__track { background: var(--brand); }
.switch[aria-checked='true'] .switch__thumb { transform: translateX(18px); }
.switch:disabled { opacity: 0.5; }
</style>
