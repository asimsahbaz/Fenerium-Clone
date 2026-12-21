<script setup lang="ts">
/** Ödeme 3. adım — ödeme bilgileri (simülasyon) ve sipariş oluşturma (Firestore "orders") */
import type { CardBrand, PaymentMethod } from '~/types'

definePageMeta({ checkoutStep: 'odeme-yontemi', middleware: 'checkout-step' })

const { t, price } = useLocale()
const checkout = useCheckoutStore()
const account = useAccountStore()
const toast = useToast()
const errorMessage = useErrorMessage()

// Hediye kartı ile ödeme (bakiye sipariş anında düşülür)
const giftCode = ref('')
const giftState = ref<'idle' | 'loading' | 'invalid' | 'empty' | 'expired'>('idle')
async function applyGiftCard() {
  if (!giftCode.value.trim()) return
  giftState.value = 'loading'
  try {
    const result = await checkout.applyGiftCard(giftCode.value)
    giftState.value = result === 'applied' ? 'idle' : result
    if (result === 'applied') giftCode.value = ''
  }
  catch {
    giftState.value = 'invalid'
  }
}

onMounted(() => {
  account.loadAddresses().catch(() => {})
  checkout.loadShippingOptions().catch(() => {})
})

const address = computed(() => account.addresses.find(a => a.id === checkout.addressId))

async function placeOrder(payment: { method: PaymentMethod, cardBrand: CardBrand | null, installments: number }) {
  if (checkout.placing) return
  try {
    const order = await checkout.placeOrder(payment)
    await navigateTo(`/siparis-onay/${order.id}`, { replace: true })
  }
  catch (error) {
    const code = error instanceof AppError ? error.code : null
    toast.error(code === 'data/coupon-first-order' || code === 'data/gift-card-balance' ? errorMessage(error) : t('checkout.orderError'))
    if (code === 'data/gift-card-balance') checkout.removeGiftCard()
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
      <p v-if="checkout.digitalOnly">
        <AppIcon name="send" :size="16" /><span>{{ t('checkout.digitalDelivery') }}</span>
      </p>
      <p v-else-if="checkout.selectedShipping">
        <AppIcon name="truck" :size="16" /><span>{{ checkout.selectedShipping.title }} · {{ checkout.selectedShipping.estimatedDays }}</span>
        <NuxtLink to="/odeme/kargo">{{ t('common.edit') }}</NuxtLink>
      </p>
    </div>
    <section v-if="!checkout.digitalOnly" class="step__gift" :aria-label="t('checkout.giftCardTitle')">
      <h2>{{ t('checkout.giftCardTitle') }}</h2>
      <div v-if="checkout.appliedGiftCard" class="step__gift-applied">
        <AppIcon name="gift" :size="16" />
        <span>
          <strong>{{ checkout.appliedGiftCard.code }}</strong> —
          {{ t('checkout.giftCardUsing', { amount: price(checkout.totals.giftCardPayment ?? 0), balance: price(checkout.appliedGiftCard.balance) }) }}
        </span>
        <button type="button" :aria-label="t('checkout.giftCardRemove')" @click="checkout.removeGiftCard()">
          <AppIcon name="close" :size="16" />
        </button>
      </div>
      <form v-else class="step__gift-form" @submit.prevent="applyGiftCard">
        <label for="gift-code" class="sr-only">{{ t('checkout.giftCardTitle') }}</label>
        <AppInput id="gift-code" v-model="giftCode" size="md" placeholder="FNR-XXXX-XXXX-XXXX" autocomplete="off" :invalid="giftState !== 'idle' && giftState !== 'loading'" aria-describedby="gift-msg" />
        <AppButton type="submit" variant="outline" :loading="giftState === 'loading'">
          {{ t('common.apply') }}
        </AppButton>
      </form>
      <p id="gift-msg" class="step__gift-msg" role="status">
        <template v-if="giftState === 'invalid'">
          {{ t('checkout.giftCardInvalid') }}
        </template>
        <template v-else-if="giftState === 'empty'">
          {{ t('checkout.giftCardEmpty') }}
        </template>
        <template v-else-if="giftState === 'expired'">
          {{ t('checkout.giftCardExpired') }}
        </template>
      </p>
    </section>
    <PaymentForm :total="checkout.totals.total" @submit="placeOrder" />
    <AppButton :to="checkout.digitalOnly ? '/odeme/adres' : '/odeme/kargo'" variant="ghost" class="step__back">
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
.step__gift { display: flex; flex-direction: column; gap: 8px; padding: 14px; border: 1px dashed var(--border); border-radius: var(--radius); }
.step__gift h2 { font-size: var(--fs-base); font-weight: 500; color: var(--brand-text); }
.step__gift-form { display: flex; gap: 8px; }
.step__gift-form > :first-child { flex: 1; }
.step__gift-applied { display: flex; align-items: center; gap: 8px; font-size: var(--fs-sm); }
.step__gift-applied span { flex: 1; }
.step__gift-msg { min-height: 1em; font-size: var(--fs-sm); color: var(--danger); }
</style>
