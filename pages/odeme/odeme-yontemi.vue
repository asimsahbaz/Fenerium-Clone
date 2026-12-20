<script setup lang="ts">
/** Ödeme 3. adım — ödeme bilgileri (simülasyon) ve sipariş oluşturma (Firestore "orders") */
import type { CardBrand, PaymentMethod } from '~/types'

definePageMeta({ checkoutStep: 'odeme-yontemi', middleware: 'checkout-step' })

const { t } = useLocale()
const checkout = useCheckoutStore()
const account = useAccountStore()
const toast = useToast()

onMounted(() => {
  account.loadAddresses().catch(() => {})
  checkout.loadShippingOptions().catch(() => {})
})

const address = computed(() => account.addresses.find(a => a.id === checkout.addressId))

async function placeOrder(payment: { method: PaymentMethod, cardBrand: CardBrand | null, installments: number }) {
  try {
    // 3D Secure doğrulama simülasyonu
    await new Promise(resolve => setTimeout(resolve, 900))
    const order = await checkout.placeOrder(payment)
    await navigateTo(`/siparis-onay/${order.id}`, { replace: true })
  }
  catch {
    toast.error(t('checkout.orderError'))
  }
}
</script>

<template>
  <section class="step">
    <h1 class="step__title">
      {{ t('checkout.paymentTitle') }}
    </h1>
    <div class="step__recap">
      <p v-if="address">
        <AppIcon name="pin" :size="16" /><span>{{ address.title }} — {{ address.line }}, {{ address.district }} / {{ address.city }}</span>
        <NuxtLink to="/odeme/adres">{{ t('common.edit') }}</NuxtLink>
      </p>
      <p v-if="checkout.selectedShipping">
        <AppIcon name="truck" :size="16" /><span>{{ checkout.selectedShipping.title }} · {{ checkout.selectedShipping.estimatedDays }}</span>
        <NuxtLink to="/odeme/kargo">{{ t('common.edit') }}</NuxtLink>
      </p>
    </div>
    <PaymentForm :total="checkout.totals.total" @submit="placeOrder" />
    <AppButton to="/odeme/kargo" variant="ghost" class="step__back">
      <AppIcon name="arrow-left" :size="16" />{{ t('common.back') }}
    </AppButton>
  </section>
</template>

<style scoped>
.step { display: flex; flex-direction: column; gap: 18px; }
.step__title { font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
.step__recap { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; border-radius: var(--radius); background: var(--surface-2); }
.step__recap p { display: flex; align-items: center; gap: 8px; font-size: var(--fs-sm); }
.step__recap span { flex: 1; }
.step__recap a { color: var(--badge); text-decoration: underline; }
.step__back { align-self: flex-start; }
</style>
