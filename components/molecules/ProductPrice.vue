<script setup lang="ts">
/** Molecule: Fiyat kutusu — güncel fiyat, eski fiyat ve indirim yüzdesi (ürün detay görünümü) */
withDefaults(defineProps<{
  price: number
  oldPrice?: number | null
  discountRate?: number
  boxed?: boolean
}>(), { oldPrice: null, discountRate: 0, boxed: true })
</script>

<template>
  <div class="product-price" :class="{ 'product-price--boxed': boxed }">
    <span class="product-price__current"><AppPrice :value="price" variant="large" /></span>
    <AppPrice v-if="oldPrice" :value="oldPrice" variant="old" />
    <AppBadge v-if="discountRate > 0" variant="navy" size="md">
      %{{ discountRate }}
    </AppBadge>
  </div>
</template>

<style scoped>
.product-price {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.product-price--boxed .product-price__current {
  padding: 10px 20px;
  border-radius: var(--radius);
  background: var(--surface-2);
}
</style>
