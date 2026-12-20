<script setup lang="ts">
/** Siparişlerim — liste */
const { t } = useLocale()
const account = useAccountStore()
const failed = ref(false)

async function load(force = false) {
  failed.value = false
  try {
    await account.loadOrders(force)
  }
  catch {
    failed.value = true
  }
}
onMounted(() => load())

useHead({ title: () => t('account.nav.orders') })
</script>

<template>
  <div class="orders-page">
    <h1 class="page-title">
      {{ t('account.nav.orders') }}
    </h1>
    <div v-if="account.loading.orders && !account.orders.length" class="orders-page__list">
      <AppSkeleton v-for="n in 2" :key="n" height="150px" />
    </div>
    <ErrorState v-else-if="failed" :message="t('common.error')" @retry="load(true)" />
    <EmptyState v-else-if="!account.orders.length" icon="package" :title="t('account.orders.empty')">
      <AppButton to="/" variant="primary">
        {{ t('cart.continueShopping') }}
      </AppButton>
    </EmptyState>
    <ul v-else class="orders-page__list">
      <li v-for="order in account.orders" :key="order.id">
        <OrderCard :order="order" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.orders-page__list { display: flex; flex-direction: column; gap: 16px; margin-top: 20px; }
</style>
