<script setup lang="ts">
/**
 * Ödeme akışı (üst rota) — CSR. Alt rotalar: /odeme/adres → /odeme/kargo → /odeme/odeme-yontemi
 * Middleware: auth (giriş şart) + cart-not-empty (boş sepetle girilemez). Alt sayfalarda checkout-step.
 */
definePageMeta({
  layout: 'checkout',
  middleware: ['auth', 'cart-not-empty'],
})

const { t } = useLocale()
const checkout = useCheckoutStore()
const cart = useCartStore()

onMounted(() => {
  checkout.loadShippingOptions().catch(() => {})
})

const shippingLabel = computed(() => checkout.selectedShipping?.title ?? null)

useHead({ title: () => t('cart.checkout'), meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="checkout">
    <div class="checkout__main">
      <NuxtPage />
    </div>
    <div class="checkout__side">
      <CartSummary :totals="checkout.totals" :coupon-editable="false" :shipping-label="shippingLabel">
        <ul class="checkout__items">
          <li v-for="item in cart.items" :key="item.id">
            <AppImage :src="item.image" :alt="item.giftCard ? t('giftCard.title') : item.name" :width="44" :height="58" class="checkout__thumb" />
            <span class="checkout__name">{{ item.giftCard ? t('giftCard.title') : item.name }} <small>× {{ item.quantity }}</small></span>
          </li>
        </ul>
        <NuxtLink to="/sepet" class="checkout__edit">
          <AppIcon name="pencil" :size="14" />{{ t('checkout.editCart') }}
        </NuxtLink>
      </CartSummary>
    </div>
  </div>
</template>

<style scoped>
.checkout { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 32px; align-items: start; }
.checkout__main { min-width: 0; padding: 28px; border-radius: var(--radius); background: var(--surface); border: 1px solid var(--border-soft); }
.checkout__items { display: flex; flex-direction: column; gap: 8px; max-height: 220px; overflow-y: auto; }
.checkout__items li { display: flex; align-items: center; gap: 10px; }
.checkout__thumb { width: 40px; flex-shrink: 0; }
.checkout__name { font-size: var(--fs-sm); color: var(--text-2); }
.checkout__name small { color: var(--text-subtle); }
.checkout__edit { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-sm); color: var(--brand-text); text-decoration: underline; }
.checkout :deep(.summary) { top: 24px; }

@media (max-width: 1023px) {
  .checkout { grid-template-columns: 1fr; }
  .checkout__side { order: -1; }
  .checkout__main { padding: 18px; }
}
</style>
