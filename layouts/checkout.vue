<!--
  Template: Ödeme akışı iskeleti — sade header, adım göstergesi, güvenli ödeme rozeti.
  Adım bilgisi rotanın meta alanından (definePageMeta({ checkoutStep })) okunur; veri çekilmez.
-->
<script setup lang="ts">
import type { StepItem } from '~/types'

const { t } = useLocale()
const route = useRoute()

const steps = computed<StepItem[]>(() => [
  { key: 'adres', label: t('checkout.steps.address'), to: '/odeme/adres' },
  { key: 'kargo', label: t('checkout.steps.shipping'), to: '/odeme/kargo' },
  { key: 'odeme-yontemi', label: t('checkout.steps.payment'), to: '/odeme/odeme-yontemi' },
])
const current = computed(() => route.meta.checkoutStep ?? 'adres')
</script>

<template>
  <div class="checkout-layout">
    <a href="#main-content" class="skip-link">{{ t('a11y.skip') }}</a>
    <header class="checkout-layout__header">
      <div class="container checkout-layout__bar">
        <NuxtLink to="/" aria-label="Tribün Store — Anasayfa">
          <AppLogo />
        </NuxtLink>
        <StepIndicator :steps="steps" :current="current" class="checkout-layout__steps" />
        <span class="checkout-layout__secure"><AppIcon name="shield" :size="18" />{{ t('checkout.secure') }}</span>
      </div>
      <div class="container checkout-layout__steps-mobile">
        <StepIndicator :steps="steps" :current="current" />
      </div>
    </header>
    <main id="main-content" class="checkout-layout__main container" tabindex="-1">
      <slot />
    </main>
    <footer class="checkout-layout__footer">
      <p class="container">
        <AppIcon name="lock" :size="14" />{{ t('cart.secureNote') }} · {{ t('footer.disclaimer') }}
      </p>
    </footer>
  </div>
</template>

<style scoped>
.checkout-layout { display: flex; flex-direction: column; min-height: 100vh; background: var(--surface-3); }
.checkout-layout__header { background: var(--surface); border-bottom: 1px solid var(--border-soft); }
.checkout-layout__bar { display: flex; align-items: center; justify-content: space-between; gap: 24px; height: 88px; }
.checkout-layout__secure { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-sm); font-weight: 500; color: var(--success); }
.checkout-layout__steps-mobile { display: none; padding-bottom: 14px; }
.checkout-layout__main { flex: 1; padding-block: 32px 56px; outline: none; }
.checkout-layout__footer { padding: 16px 0; border-top: 1px solid var(--border-soft); font-size: var(--fs-xs); color: var(--text-muted); }
.checkout-layout__footer p { display: flex; align-items: center; gap: 6px; }

@media (max-width: 900px) {
  .checkout-layout__steps { display: none; }
  .checkout-layout__steps-mobile { display: block; }
  .checkout-layout__bar { height: 72px; }
}
</style>
