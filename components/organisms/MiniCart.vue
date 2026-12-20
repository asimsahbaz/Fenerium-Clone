<script setup lang="ts">
/** Organism: Mini sepet çekmecesi */
const ui = useUiStore()
const { cart, remove } = useCart()
const { t, price } = useLocale()

const open = computed({
  get: () => ui.activeDrawer === 'miniCart',
  set: (value: boolean) => {
    if (!value) ui.closeDrawer()
  },
})

const progress = computed(() => Math.min(100, ((FREE_SHIPPING_THRESHOLD - cart.totals.freeShippingRemaining) / FREE_SHIPPING_THRESHOLD) * 100))

async function go(path: string) {
  ui.closeDrawer()
  await navigateTo(path)
}
</script>

<template>
  <DrawerShell v-model:open="open" :title="`${t('cart.title')} (${cart.count})`" width="min(440px, 100vw)">
    <template v-if="!cart.isEmpty">
      <div class="mini-cart__shipping">
        <p v-if="cart.totals.freeShippingRemaining > 0">
          <AppIcon name="truck" :size="16" />{{ t('cart.freeShippingLeft', { amount: price(cart.totals.freeShippingRemaining) }) }}
        </p>
        <p v-else class="is-free">
          <AppIcon name="truck" :size="16" />{{ t('cart.freeShippingReached') }}
        </p>
        <span class="mini-cart__bar" role="progressbar" :aria-valuenow="Math.round(progress)" aria-valuemin="0" aria-valuemax="100"><span :style="{ width: `${progress}%` }" /></span>
      </div>
      <ul class="mini-cart__list">
        <li v-for="item in cart.items" :key="item.id">
          <CartItem :item="item" compact @remove="remove">
            <template #quantity>
              <QuantitySelector
                :model-value="item.quantity"
                :max="item.maxQuantity"
                size="sm"
                @update:model-value="cart.updateQuantity(item.id, $event)"
              />
            </template>
          </CartItem>
        </li>
      </ul>
    </template>
    <EmptyState v-else icon="bag" :title="t('cart.empty')" :description="t('cart.emptyHint')" compact>
      <AppButton variant="primary" @click="go('/')">
        {{ t('cart.continueShopping') }}
      </AppButton>
    </EmptyState>

    <template v-if="!cart.isEmpty" #footer>
      <dl class="mini-cart__totals">
        <div>
          <dt>{{ t('cart.subtotal') }}</dt><dd>{{ price(cart.totals.subtotal) }}</dd>
        </div>
        <div v-if="cart.totals.campaignDiscount > 0" class="is-discount">
          <dt>{{ t('cart.campaignDiscount') }}</dt><dd>-{{ price(cart.totals.campaignDiscount) }}</dd>
        </div>
        <div class="is-total">
          <dt>{{ t('cart.total') }}</dt><dd>{{ price(cart.totals.total) }}</dd>
        </div>
      </dl>
      <div class="mini-cart__actions">
        <AppButton variant="outline" block @click="go('/sepet')">
          {{ t('cart.viewCart') }}
        </AppButton>
        <AppButton variant="primary" block @click="go('/odeme/adres')">
          {{ t('cart.checkout') }}
        </AppButton>
      </div>
    </template>
  </DrawerShell>
</template>

<style scoped>
.mini-cart__shipping { display: flex; flex-direction: column; gap: 8px; padding: 14px 0; font-size: var(--fs-sm); color: var(--text-2); }
.mini-cart__shipping p { display: flex; align-items: center; gap: 8px; }
.mini-cart__shipping .is-free { color: var(--success); font-weight: 500; }
.mini-cart__bar { height: 6px; border-radius: 3px; background: var(--border-soft); overflow: hidden; }
.mini-cart__bar span { display: block; height: 100%; background: var(--c-yellow); transition: width 0.3s; }
.mini-cart__totals { display: flex; flex-direction: column; gap: 6px; margin: 0 0 14px; font-size: var(--fs-base); }
.mini-cart__totals div { display: flex; justify-content: space-between; }
.mini-cart__totals dd { margin: 0; font-weight: 500; }
.mini-cart__totals .is-discount { color: var(--success); }
.mini-cart__totals .is-total { padding-top: 8px; border-top: 1px solid var(--border-soft); font-size: var(--fs-md); color: var(--brand-text); }
.mini-cart__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
