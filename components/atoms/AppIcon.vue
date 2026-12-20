<script setup lang="ts">
/** Atom: SVG simge. Çizim verisi utils/icons.ts'den gelir (bileşen bağımlılığı yoktur). */
import type { IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{
  name: IconName
  size?: number | string
  strokeWidth?: number
  /** Verilirse simge erişilebilir bir görsel olur; verilmezse dekoratiftir (aria-hidden) */
  label?: string
}>(), { size: 20, strokeWidth: 1.75, label: undefined })

const node = computed(() => ICONS[props.name])
</script>

<template>
  <svg
    class="icon"
    xmlns="http://www.w3.org/2000/svg"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <component :is="tag" v-for="([tag, attrs], i) in node" :key="i" v-bind="attrs" />
  </svg>
</template>

<style scoped>
/* :where() → düşük özgüllük: üst bileşen display/boyut ayarlarını sırası ne olursa olsun ezebilir */
:where(.icon) {
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
}
</style>
