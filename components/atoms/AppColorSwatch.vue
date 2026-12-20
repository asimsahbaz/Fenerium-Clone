<script setup lang="ts">
/** Atom: Renk örneği. "cubuklu" kodu sarı-lacivert çizgili desenle gösterilir. */
withDefaults(defineProps<{ hex: string, code?: string, selected?: boolean, size?: number }>(), {
  code: undefined,
  selected: false,
  size: 24,
})
</script>

<template>
  <span
    class="swatch"
    :class="{ 'is-selected': selected, 'is-striped': code === 'cubuklu', 'is-light': hex.toLowerCase() === '#ffffff' }"
    :style="{ '--swatch': hex, width: `${size}px`, height: `${size}px` }"
    aria-hidden="true"
  />
</template>

<style scoped>
.swatch {
  display: inline-block;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--swatch);
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 10%);
}

.swatch.is-striped { background: repeating-linear-gradient(90deg, #ffed00 0 4px, #1d3075 4px 8px); }
.swatch.is-light { box-shadow: inset 0 0 0 1px var(--border); }
.swatch.is-selected { outline: 2px solid var(--brand-text); outline-offset: 2px; }
</style>
