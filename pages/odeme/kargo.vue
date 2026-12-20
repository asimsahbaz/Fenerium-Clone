<script setup lang="ts">
/** Ödeme 2. adım — kargo seçimi (seçenekler Express API'den: /api/shipping-options) */
import type { ShippingMethod, ShippingOption } from '~/types'

definePageMeta({ checkoutStep: 'kargo', middleware: 'checkout-step' })

const { t, price } = useLocale()
const checkout = useCheckoutStore()
const cart = useCartStore()
const account = useAccountStore()
const loading = ref(false)
const failed = ref(false)
const showError = ref(false)

async function load() {
  loading.value = true
  failed.value = false
  try {
    await Promise.all([checkout.loadShippingOptions(), account.loadAddresses()])
    if (!checkout.shippingMethod) checkout.shippingMethod = 'standard'
  }
  catch {
    failed.value = true
  }
  finally {
    loading.value = false
  }
}
onMounted(load)

const address = computed(() => account.addresses.find(a => a.id === checkout.addressId))

function costOf(option: ShippingOption): number {
  return computeCartTotals(cart.items, cart.coupon, { price: option.price, freeThreshold: option.freeThreshold }).shipping
}

const method = computed<ShippingMethod | null>({
  get: () => checkout.shippingMethod,
  set: (v) => {
    checkout.shippingMethod = v
    showError.value = false
  },
})

function next() {
  if (!checkout.shippingMethod) {
    showError.value = true
    return
  }
  navigateTo('/odeme/odeme-yontemi')
}
</script>

<template>
  <section class="step">
    <h1 class="step__title">
      {{ t('checkout.shippingMethod') }}
    </h1>
    <p v-if="address" class="step__address">
      <AppIcon name="pin" :size="16" />
      <span><strong>{{ t('checkout.deliveryTo') }}:</strong> {{ address.title }} — {{ address.district }} / {{ address.city }}</span>
      <NuxtLink to="/odeme/adres">{{ t('common.edit') }}</NuxtLink>
    </p>

    <div v-if="loading && !checkout.shippingOptions.length" class="step__options">
      <AppSkeleton v-for="n in 3" :key="n" height="78px" />
    </div>
    <ErrorState v-else-if="failed" :message="t('errorPage.apiDown')" @retry="load" />
    <div v-else class="step__options" role="radiogroup" :aria-label="t('checkout.shippingMethod')">
      <AppRadio v-for="option in checkout.shippingOptions" :key="option.id" v-model="method" :value="option.id" name="shipping" card>
        <span class="ship">
          <span class="ship__main">
            <span class="ship__title"><AppIcon :name="option.id === 'store-pickup' ? 'store' : 'truck'" :size="18" />{{ option.title }}</span>
            <span class="ship__desc">{{ option.description }} · {{ t('checkout.estimated', { days: option.estimatedDays }) }}</span>
          </span>
          <span class="ship__price" :class="{ 'is-free': costOf(option) === 0 }">{{ costOf(option) === 0 ? t('common.free') : price(costOf(option)) }}</span>
        </span>
      </AppRadio>
    </div>
    <p v-if="checkout.shippingMethod === 'store-pickup'" class="step__note">
      <AppIcon name="info" :size="16" />{{ t('checkout.storePickupNote') }}
    </p>
    <p v-if="showError" class="step__error" role="alert">
      {{ t('checkout.selectShipping') }}
    </p>

    <footer class="step__footer">
      <AppButton to="/odeme/adres" variant="ghost">
        <AppIcon name="arrow-left" :size="16" />{{ t('common.back') }}
      </AppButton>
      <AppButton variant="primary" size="lg" @click="next">
        {{ t('checkout.toPayment') }}<AppIcon name="arrow-right" :size="18" />
      </AppButton>
    </footer>
  </section>
</template>

<style scoped>
.step { display: flex; flex-direction: column; gap: 18px; }
.step__title { font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
.step__address { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-radius: var(--radius); background: var(--surface-2); font-size: var(--fs-sm); }
.step__address span { flex: 1; }
.step__address a { color: var(--badge); text-decoration: underline; }
.step__options { display: flex; flex-direction: column; gap: 12px; }
.ship { display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; }
.ship__main { display: flex; flex-direction: column; gap: 4px; }
.ship__title { display: inline-flex; align-items: center; gap: 8px; font-weight: 500; }
.ship__desc { font-size: var(--fs-sm); color: var(--text-muted); }
.ship__price { font-weight: 500; white-space: nowrap; }
.ship__price.is-free { color: var(--success); }
.step__note { display: flex; align-items: center; gap: 8px; font-size: var(--fs-sm); color: var(--text-muted); }
.step__error { font-size: var(--fs-sm); color: var(--danger); }
.step__footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 16px; border-top: 1px solid var(--border-soft); }
</style>
