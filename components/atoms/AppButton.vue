<script setup lang="ts">
/**
 * Atom: Buton. `to` verilirse NuxtLink olarak, verilmezse <button> olarak çizilir.
 */
const props = withDefaults(defineProps<{
  variant?: 'primary' | 'accent' | 'outline' | 'light' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  to?: string
  block?: boolean
  loading?: boolean
  disabled?: boolean
  uppercase?: boolean
}>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  to: undefined,
})

const NuxtLink = resolveComponent('NuxtLink')
const isLink = computed(() => Boolean(props.to))
</script>

<template>
  <component
    :is="isLink ? NuxtLink : 'button'"
    :to="isLink ? to : undefined"
    :type="isLink ? undefined : type"
    :disabled="isLink ? undefined : disabled || loading"
    :aria-busy="loading || undefined"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block, 'btn--loading': loading, 'btn--upper': uppercase }]"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    <span class="btn__content"><slot /></span>
  </component>
</template>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: var(--radius);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  text-align: center;
  transition: background-color 0.15s, color 0.15s, border-color 0.15s, opacity 0.15s;
  cursor: pointer;
}

.btn__content {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn--sm { height: 34px; padding: 0 12px; font-size: 13px; }
.btn--md { height: 44px; padding: 0 20px; font-size: 14px; }
.btn--lg { height: 48px; padding: 0 24px; font-size: 16px; }
.btn--block { display: flex; width: 100%; }
.btn--upper { text-transform: uppercase; letter-spacing: 0.02em; }

.btn--primary { background: var(--brand); color: var(--brand-contrast); }
.btn--primary:hover:not(:disabled) { background: var(--c-navy-900); }
.btn--accent { background: var(--accent); color: var(--accent-contrast); border-color: var(--accent); }
.btn--accent:hover:not(:disabled) { background: #f3e100; }
.btn--outline { background: transparent; color: var(--brand-text); border-color: var(--brand-text); }
.btn--outline:hover:not(:disabled) { background: var(--surface-2); }
.btn--light { background: var(--surface); color: var(--brand-text); border-color: var(--border); }
.btn--light:hover:not(:disabled) { border-color: var(--brand-text); }
.btn--ghost { background: transparent; color: var(--brand-text); padding-inline: 8px; }
.btn--ghost:hover:not(:disabled) { text-decoration: underline; }
.btn--danger { background: var(--danger); color: #fff; }

.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn--loading .btn__content { opacity: 0; }

.btn__spinner {
  position: absolute;
  width: 18px;
  height: 18px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: btn-spin 0.7s linear infinite;
}

@keyframes btn-spin {
  to { transform: rotate(360deg); }
}
</style>
