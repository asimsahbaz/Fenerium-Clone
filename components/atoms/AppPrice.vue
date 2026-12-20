<script setup lang="ts">
/** Atom: Fiyat metni — "4.999,95₺" biçiminde (dil tercihine göre). */
const props = withDefaults(defineProps<{
  value: number
  variant?: 'default' | 'old' | 'strong' | 'large'
}>(), { variant: 'default' })

const { price } = useLocale()
const text = computed(() => price(props.value))
</script>

<template>
  <s v-if="variant === 'old'" class="price price--old">{{ text }}</s>
  <span v-else class="price" :class="`price--${variant}`">{{ text }}</span>
</template>

<style scoped>
.price {
  font-weight: 500;
  font-size: var(--fs-base);
  color: var(--price);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.price--old { font-size: var(--fs-xs); font-weight: 400; color: var(--text-subtle); }
.price--strong { font-size: var(--fs-md); font-weight: 700; }
.price--large { font-size: var(--fs-lg); font-weight: 700; }
</style>
