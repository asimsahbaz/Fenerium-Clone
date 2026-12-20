<script setup lang="ts">
/** Molecule: Fiyat aralığı filtresi (en az / en çok + uygula) */
const props = defineProps<{ min: number | null, max: number | null, boundsMin: number, boundsMax: number }>()
const emit = defineEmits<{ apply: [min: number | null, max: number | null] }>()
const { t, price } = useLocale()

const minText = ref(props.min?.toString() ?? '')
const maxText = ref(props.max?.toString() ?? '')

watch(() => [props.min, props.max], () => {
  minText.value = props.min?.toString() ?? ''
  maxText.value = props.max?.toString() ?? ''
})

function apply() {
  const toNum = (v: string) => (v.trim() === '' || Number.isNaN(Number(v)) ? null : Math.max(0, Number(v)))
  let min = toNum(minText.value)
  let max = toNum(maxText.value)
  if (min !== null && max !== null && min > max) [min, max] = [max, min]
  emit('apply', min, max)
}
</script>

<template>
  <form class="price-range" @submit.prevent="apply">
    <div class="price-range__inputs">
      <AppInput v-model="minText" type="number" size="md" inputmode="numeric" :placeholder="t('listing.min')" :aria-label="t('listing.min')" />
      <span aria-hidden="true">–</span>
      <AppInput v-model="maxText" type="number" size="md" inputmode="numeric" :placeholder="t('listing.max')" :aria-label="t('listing.max')" />
    </div>
    <p class="price-range__bounds">
      {{ price(boundsMin) }} – {{ price(boundsMax) }}
    </p>
    <AppButton type="submit" variant="outline" size="sm" block>
      {{ t('common.apply') }}
    </AppButton>
  </form>
</template>

<style scoped>
.price-range { display: flex; flex-direction: column; gap: 10px; }
.price-range__inputs { display: flex; align-items: center; gap: 8px; color: var(--text-muted); }
.price-range__bounds { font-size: var(--fs-xs); color: var(--text-subtle); }
</style>
