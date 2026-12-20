<script setup lang="ts">
/** Molecule: Taksit tablosu (ürün detay "Taksit Seçenekleri" ve ödeme adımı) */
const props = defineProps<{ total: number }>()
const { t, price } = useLocale()
const rows = computed(() => installmentOptions(props.total))
</script>

<template>
  <table class="installments">
    <thead>
      <tr>
        <th scope="col">
          {{ t('product.installmentCount') }}
        </th>
        <th scope="col">
          {{ t('product.monthly') }}
        </th>
        <th scope="col">
          {{ t('product.totalAmount') }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.count">
        <td>{{ row.count === 1 ? t('product.single') : t('product.nInstallments', { n: row.count }) }}</td>
        <td>{{ price(row.monthly) }}</td>
        <td>{{ price(row.total) }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.installments { width: 100%; border-collapse: collapse; font-size: var(--fs-sm); }
.installments th { padding: 10px 8px; text-align: left; font-weight: 500; border-bottom: 1px solid var(--border); }
.installments td { padding: 10px 8px; border-bottom: 1px solid var(--border-soft); color: var(--text-2); }
</style>
