<script setup lang="ts">
/**
 * Atom: Yıldız puanı. Varsayılan salt okunur; `interactive` ile radyo grubu gibi seçilebilir.
 */
const model = defineModel<number>({ default: 0 })

const props = withDefaults(defineProps<{
  value?: number
  max?: number
  size?: number
  interactive?: boolean
  label?: string
  /** Etkileşimli modda her yıldızın erişilebilir adı: (n) => "n yıldız" */
  starLabel?: (n: number) => string
}>(), { value: undefined, max: 5, size: 14, interactive: false, label: undefined, starLabel: (n: number) => `${n}` })

const hover = ref(0)
const shown = computed(() => (props.interactive ? hover.value || model.value : props.value ?? model.value))
const fill = (i: number) => Math.max(0, Math.min(1, shown.value - (i - 1))) * 100
const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'
</script>

<template>
  <div v-if="!interactive" class="rating" role="img" :aria-label="label ?? `${shown}/${max}`">
    <span v-for="i in max" :key="i" class="rating__star" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true"><path :d="STAR" class="rating__empty" /></svg>
      <span class="rating__fill" :style="{ width: `${fill(i)}%` }">
        <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true"><path :d="STAR" class="rating__full" /></svg>
      </span>
    </span>
  </div>
  <div v-else class="rating rating--interactive" role="radiogroup" :aria-label="label" @mouseleave="hover = 0">
    <button
      v-for="i in max"
      :key="i"
      type="button"
      role="radio"
      class="rating__btn"
      :aria-checked="model === i"
      :aria-label="starLabel(i)"
      @mouseenter="hover = i"
      @focus="hover = i"
      @blur="hover = 0"
      @click="model = i"
    >
      <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true"><path :d="STAR" :class="i <= shown ? 'rating__full' : 'rating__empty'" /></svg>
    </button>
  </div>
</template>

<style scoped>
.rating { display: inline-flex; align-items: center; gap: 2px; }
.rating__star { position: relative; display: inline-block; }
.rating__fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; }
.rating__empty { fill: var(--border); }
.rating__full { fill: #f5b301; }
.rating__btn { padding: 2px; border: 0; background: none; cursor: pointer; }
.rating__btn:hover { transform: scale(1.1); }
</style>
