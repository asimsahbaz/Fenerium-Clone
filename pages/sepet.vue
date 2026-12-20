<script setup lang="ts">
/** Sepet — CSR (kullanıcıya özel, SEO gerekmez). */
const { t } = useLocale()
const { cart, remove } = useCart()
const catalog = useCatalogStore()

cart.ensureRestored()
onMounted(() => catalog.ensureRecentRestored())

useHead({ title: () => t('cart.title'), meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="cart-page">
    <div class="container">
      <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('cart.title'), to: null }]" class="cart-page__crumbs" />
      <h1 class="page-title">
        {{ t('cart.title') }} <span v-if="!cart.isEmpty" class="cart-page__count">({{ t('cart.items', { n: cart.count }) }})</span>
      </h1>

      <EmptyState v-if="cart.isEmpty" icon="bag" :title="t('cart.empty')" :description="t('cart.emptyHint')">
        <AppButton to="/" variant="primary">
          {{ t('cart.continueShopping') }}
        </AppButton>
        <AppButton to="/kampanyalar" variant="outline">
          {{ t('campaigns.title') }}
        </AppButton>
      </EmptyState>

      <div v-else class="cart-page__grid">
        <section class="cart-page__items" :aria-label="t('cart.title')">
          <CartItem v-for="item in cart.items" :key="item.id" :item="item" @remove="remove">
            <template #quantity>
              <QuantitySelector :model-value="item.quantity" :max="item.maxQuantity" @update:model-value="cart.updateQuantity(item.id, $event)" />
            </template>
          </CartItem>
          <NuxtLink to="/" class="cart-page__continue">
            <AppIcon name="arrow-left" :size="16" />{{ t('cart.continueShopping') }}
          </NuxtLink>
        </section>
        <CartSummary :totals="cart.totals">
          <AppButton to="/odeme/adres" variant="primary" size="lg" block>
            {{ t('cart.checkout') }}<AppIcon name="arrow-right" :size="18" />
          </AppButton>
        </CartSummary>
      </div>
    </div>

    <ProductSlider v-if="catalog.recentlyViewed.length" :title="t('product.recentlyViewed')" :products="catalog.recentlyViewed" />
  </div>
</template>

<style scoped>
.cart-page { padding-block: 20px 20px; }
.cart-page__crumbs { margin-bottom: 18px; }
.cart-page__count { font-size: var(--fs-md); color: var(--text-subtle); font-weight: 400; }
.cart-page__grid { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 40px; align-items: start; margin-top: 20px; }
.cart-page__items { border-top: 1px solid var(--border-soft); }
.cart-page__continue { display: inline-flex; align-items: center; gap: 6px; margin-top: 18px; font-size: var(--fs-base); color: var(--brand-text); }

@media (max-width: 1023px) {
  .cart-page__grid { grid-template-columns: 1fr; }
}
</style>
