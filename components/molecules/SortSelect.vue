<script setup lang="ts">
/** Molecule: Sıralama seçimi */
import type { ProductSortKey, SelectOption } from '~/types'

const model = defineModel<ProductSortKey>({ required: true })
const { t } = useLocale()

const KEYS: ProductSortKey[] = ['recommended', 'newest', 'bestseller', 'price-asc', 'price-desc', 'rating', 'discount']
const options = computed<SelectOption<ProductSortKey>[]>(() => KEYS.map(key => ({ value: key, label: t(`listing.sortOptions.${key}`) })))

const selected = computed<ProductSortKey | null>({
  get: () => model.value,
  set: (value) => {
    if (value) model.value = value
  },
})
</script>

<template>
  <div class="sort-select">
    <label for="sort-select" class="sr-only">{{ t('listing.sort') }}</label>
    <AppSelect id="sort-select" v-model="selected" :options="options" size="sm" />
  </div>
</template>

<style scoped>
.sort-select { width: 230px; max-width: 100%; }
</style>
