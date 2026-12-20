<script setup lang="ts">
/** Sipariş onayı — CSR, dinamik rota. Sipariş Firestore'dan (veya yerel servisten) okunur. */
import type { Order } from '~/types'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const { t } = useLocale()
const account = useAccountStore()
const auth = useAuthStore()
const checkout = useCheckoutStore()

const order = ref<Order | null>(null)
const loading = ref(true)

onMounted(async () => {
  const id = String(route.params.id)
  try {
    order.value = checkout.lastOrder?.id === id ? checkout.lastOrder : await account.getOrder(id)
  }
  finally {
    loading.value = false
  }
})

useHead({ title: () => t('order.confirmed'), meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="container confirm">
    <div v-if="loading" class="confirm__loading">
      <AppSpinner />
    </div>
    <EmptyState v-else-if="!order" icon="package" :title="t('order.notFound')">
      <AppButton to="/hesabim/siparislerim" variant="primary">
        {{ t('order.viewOrders') }}
      </AppButton>
    </EmptyState>
    <template v-else>
      <header class="confirm__hero">
        <span class="confirm__icon"><AppIcon name="circle-check" :size="44" /></span>
        <h1>{{ t('order.confirmed') }}</h1>
        <p>{{ t('order.thanks', { name: auth.firstName }) }}</p>
        <p class="confirm__number">
          {{ t('order.number') }}: <strong>{{ order.orderNumber }}</strong>
        </p>
        <div class="confirm__actions">
          <AppButton to="/hesabim/siparislerim" variant="primary">
            {{ t('order.viewOrders') }}
          </AppButton>
          <AppButton to="/" variant="outline">
            {{ t('cart.continueShopping') }}
          </AppButton>
        </div>
      </header>
      <OrderDetail :order="order" />
    </template>
  </div>
</template>

<style scoped>
.confirm { padding-block: 32px 40px; }
.confirm__loading { display: grid; place-items: center; padding: 80px; }
.confirm__hero { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-bottom: 32px; padding: 32px 16px; border-radius: var(--radius-lg); background: var(--surface-2); text-align: center; }
.confirm__icon { color: var(--success); }
.confirm__hero h1 { font-size: 28px; font-weight: 500; color: var(--brand-text); }
.confirm__number { font-size: var(--fs-md); }
.confirm__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 12px; }
</style>
