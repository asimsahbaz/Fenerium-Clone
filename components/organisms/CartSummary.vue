<script setup lang="ts">
/**
 * Organism: Sipariş özeti — ara toplam, kampanya/kupon indirimleri, kişiselleştirme, kargo, toplam.
 * Sepet sayfasında kupon girişi de içerir; ödeme adımlarında seçilen kargoya göre toplam gösterir.
 */
import type { CartTotals } from '~/types'

const props = withDefaults(defineProps<{ totals: CartTotals, couponEditable?: boolean, shippingLabel?: string | null }>(), {
  couponEditable: true,
  shippingLabel: null,
})

const { t, price } = useLocale()
const cart = useCartStore()
const couponCode = ref('')
const couponState = ref<'idle' | 'loading' | 'invalid' | 'min-total' | 'first-order' | 'gift-card'>('idle')
const couponError = computed(() => couponState.value !== 'idle' && couponState.value !== 'loading')
// Kupon uygulanmış ama sepet sonradan alt sınırın altına düştüyse kullanıcıya söylenir
const couponNotMet = computed(() => Boolean(cart.coupon) && props.totals.couponDiscount === 0)
const couponMin = ref(0)

async function applyCoupon() {
  if (!couponCode.value.trim()) return
  couponState.value = 'loading'
  const result = await cart.applyCoupon(couponCode.value)
  couponState.value = result.status === 'applied' ? 'idle' : result.status
  couponMin.value = result.minTotal ?? 0
  if (result.status === 'applied') couponCode.value = ''
}

const progress = computed(() => Math.min(100, ((FREE_SHIPPING_THRESHOLD - props.totals.freeShippingRemaining) / FREE_SHIPPING_THRESHOLD) * 100))
</script>

<template>
  <aside class="summary" :aria-label="t('cart.summary')">
    <h2 class="summary__title">
      {{ t('cart.summary') }}
    </h2>

    <div v-if="couponEditable" class="summary__coupon">
      <div v-if="cart.coupon" class="summary__coupon-applied">
        <AppIcon name="tag" :size="16" />
        <span><strong>{{ cart.coupon.code }}</strong> — {{ cart.coupon.description }}</span>
        <button type="button" :aria-label="t('cart.removeCoupon')" @click="cart.removeCoupon()">
          <AppIcon name="close" :size="16" />
        </button>
      </div>
      <form v-else class="summary__coupon-form" @submit.prevent="applyCoupon">
        <label for="coupon-code" class="sr-only">{{ t('cart.coupon') }}</label>
        <AppInput id="coupon-code" v-model="couponCode" size="md" :placeholder="t('cart.couponPlaceholder')" :invalid="couponError" aria-describedby="coupon-msg" />
        <AppButton type="submit" variant="outline" :loading="couponState === 'loading'">
          {{ t('common.apply') }}
        </AppButton>
      </form>
      <p id="coupon-msg" class="summary__coupon-msg" :class="{ 'is-error': couponError || couponNotMet }" role="status">
        <template v-if="couponState === 'invalid'">
          {{ t('cart.couponInvalid') }}
        </template>
        <template v-else-if="couponState === 'min-total'">
          {{ t('cart.couponMin', { amount: price(couponMin) }) }}
        </template>
        <template v-else-if="couponState === 'first-order'">
          {{ t('cart.couponFirstOrder') }}
        </template>
        <template v-else-if="couponState === 'gift-card'">
          {{ t('cart.couponIsGiftCard') }}
        </template>
        <template v-else-if="cart.coupon && couponNotMet">
          {{ t('cart.couponNotMet', { code: cart.coupon.code, amount: price(cart.coupon.minTotal) }) }}
        </template>
        <template v-else-if="!cart.coupon">
          {{ t('cart.couponHint') }}
        </template>
      </p>
    </div>

    <dl class="summary__lines">
      <div>
        <dt>{{ t('cart.subtotal') }} <small>({{ t('cart.items', { n: totals.itemCount }) }})</small></dt>
        <dd>{{ price(totals.subtotal) }}</dd>
      </div>
      <div v-if="totals.campaignDiscount > 0" class="is-discount">
        <dt>{{ t('cart.campaignDiscount') }}</dt>
        <dd>-{{ price(totals.campaignDiscount) }}</dd>
      </div>
      <div v-if="totals.couponDiscount > 0" class="is-discount">
        <dt>{{ t('cart.couponDiscount') }}</dt>
        <dd>-{{ price(totals.couponDiscount) }}</dd>
      </div>
      <div v-if="totals.customizationTotal > 0">
        <dt>{{ t('cart.customization') }}</dt>
        <dd>{{ price(totals.customizationTotal) }}</dd>
      </div>
      <div>
        <dt>{{ t('cart.shipping') }}<small v-if="shippingLabel"> ({{ shippingLabel }})</small></dt>
        <dd :class="{ 'is-free': totals.shipping === 0 }">
          {{ totals.shipping === 0 ? t('common.free') : price(totals.shipping) }}
        </dd>
      </div>
      <div v-if="(totals.giftCardPayment ?? 0) > 0" class="is-discount">
        <dt>{{ t('order.paymentGiftCard') }}</dt>
        <dd>-{{ price(totals.giftCardPayment ?? 0) }}</dd>
      </div>
      <div class="summary__total">
        <dt>{{ t('cart.total') }}</dt>
        <dd>{{ price(totals.total) }}</dd>
      </div>
    </dl>

    <div v-if="totals.freeShippingRemaining > 0" class="summary__ship">
      <p>{{ t('cart.freeShippingLeft', { amount: price(totals.freeShippingRemaining) }) }}</p>
      <span class="summary__bar"><span :style="{ width: `${progress}%` }" /></span>
    </div>

    <slot />

    <p class="summary__secure">
      <AppIcon name="lock" :size="14" />{{ t('cart.secureNote') }}
    </p>
  </aside>
</template>

<style scoped>
.summary {
  position: sticky;
  top: 180px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 22px;
  border: 1px solid var(--border-soft);
  border-radius: var(--radius);
  background: var(--surface);
}

.summary__title { font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }
.summary__coupon-form { display: flex; gap: 8px; }
.summary__coupon-applied { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: var(--radius); background: color-mix(in srgb, var(--success) 10%, transparent); color: var(--success); font-size: var(--fs-sm); }
.summary__coupon-applied span { flex: 1; }
.summary__coupon-applied button { border: 0; background: none; color: inherit; }
.summary__coupon-msg { margin-top: 6px; font-size: var(--fs-xs); color: var(--text-muted); }
.summary__coupon-msg.is-error { color: var(--danger); }
.summary__lines { display: flex; flex-direction: column; gap: 10px; margin: 0; padding-top: 14px; border-top: 1px solid var(--border-soft); font-size: var(--fs-base); }
.summary__lines div { display: flex; justify-content: space-between; gap: 12px; }
.summary__lines dd { margin: 0; font-weight: 500; white-space: nowrap; }
.summary__lines small { color: var(--text-subtle); }
.summary__lines .is-discount { color: var(--success); }
.summary__lines .is-free { color: var(--success); }
.summary__total { padding-top: 12px; border-top: 1px solid var(--border-soft); font-size: var(--fs-lg); color: var(--brand-text); }
.summary__ship { display: flex; flex-direction: column; gap: 6px; font-size: var(--fs-sm); color: var(--text-2); }
.summary__bar { height: 6px; border-radius: 3px; background: var(--border-soft); overflow: hidden; }
.summary__bar span { display: block; height: 100%; background: var(--c-yellow); }
.summary__secure { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: var(--fs-xs); color: var(--text-muted); }
</style>
