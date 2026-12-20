<script setup lang="ts">
/** Sipariş detayı — iç içe dinamik rota (/hesabim/siparislerim/[id]) */
import type { Order } from '~/types'

const route = useRoute()
const { t, date } = useLocale()
const account = useAccountStore()

const order = ref<Order | null>(null)
const loading = ref(true)

onMounted(async () => {
  try {
    order.value = await account.getOrder(String(route.params.id))
  }
  finally {
    loading.value = false
  }
})

useHead({ title: () => (order.value ? `${t('order.details')} ${order.value.orderNumber}` : t('order.details')) })
</script>

<template>
  <div class="order-page">
    <NuxtLink to="/hesabim/siparislerim" class="order-page__back">
      <AppIcon name="arrow-left" :size="16" />{{ t('account.nav.orders') }}
    </NuxtLink>
    <div v-if="loading" class="order-page__loading">
      <AppSpinner />
    </div>
    <EmptyState v-else-if="!order" icon="package" :title="t('order.notFound')" />
    <template v-else>
      <header class="order-page__head">
        <h1 class="page-title">
          {{ t('order.details') }} — {{ order.orderNumber }}
        </h1>
        <p class="muted">
          {{ date(order.createdAt, true) }}
        </p>
      </header>
      <OrderDetail :order="order" />
    </template>
  </div>
</template>

<style scoped>
.order-page__back { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 16px; font-size: var(--fs-sm); color: var(--brand-text); }
.order-page__loading { display: grid; place-items: center; padding: 60px; }
.order-page__head { margin-bottom: 20px; }
.order-page__head p { font-size: var(--fs-sm); }
</style>
