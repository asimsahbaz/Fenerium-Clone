<script setup lang="ts">
/** Ödeme 1. adım — teslimat adresi seçimi / ekleme (Firestore "addresses") */
import type { Address } from '~/types'

definePageMeta({ checkoutStep: 'adres' })

const { t } = useLocale()
const account = useAccountStore()
const checkout = useCheckoutStore()
const errorMessage = useErrorMessage()

const modalOpen = ref(false)
const editing = ref<Address | null>(null)
const showError = ref(false)
const loadError = ref('')

onMounted(async () => {
  try {
    await account.loadAddresses()
    if (!checkout.addressId || !account.addresses.some(a => a.id === checkout.addressId)) {
      checkout.addressId = account.defaultAddress?.id ?? null
    }
  }
  catch (error) {
    loadError.value = errorMessage(error)
  }
})

function openNew() {
  editing.value = null
  modalOpen.value = true
}

function openEdit(address: Address) {
  editing.value = address
  modalOpen.value = true
}

function onSaved(address: Address) {
  checkout.addressId = address.id
}

function next() {
  if (!checkout.addressId) {
    showError.value = true
    return
  }
  navigateTo('/odeme/kargo')
}
</script>

<template>
  <section class="step">
    <header class="step__head">
      <h1 class="step__title">
        {{ t('checkout.deliveryAddress') }}
      </h1>
      <AppButton variant="outline" size="sm" @click="openNew">
        <AppIcon name="plus" :size="16" />{{ t('checkout.addAddress') }}
      </AppButton>
    </header>

    <div v-if="account.loading.addresses && !account.addresses.length" class="step__grid">
      <AppSkeleton v-for="n in 2" :key="n" height="170px" />
    </div>
    <ErrorState v-else-if="loadError" :message="loadError" @retry="account.loadAddresses(true)" />
    <EmptyState v-else-if="!account.addresses.length" icon="pin" :title="t('checkout.noAddress')" compact>
      <AppButton variant="primary" @click="openNew">
        {{ t('checkout.addAddress') }}
      </AppButton>
    </EmptyState>
    <div v-else class="step__grid" role="radiogroup" :aria-label="t('checkout.deliveryAddress')">
      <AddressCard
        v-for="a in account.addresses"
        :key="a.id"
        :address="a"
        selectable
        :selected="checkout.addressId === a.id"
        :actions="false"
        role="radio"
        :aria-checked="checkout.addressId === a.id"
        tabindex="0"
        @select="checkout.addressId = $event; showError = false"
        @keydown.enter.space.prevent="checkout.addressId = a.id"
        @dblclick="openEdit(a)"
      />
    </div>
    <p v-if="showError && !checkout.addressId" class="step__error" role="alert">
      {{ t('checkout.selectAddress') }}
    </p>

    <footer class="step__footer">
      <AppButton to="/sepet" variant="ghost">
        <AppIcon name="arrow-left" :size="16" />{{ t('checkout.editCart') }}
      </AppButton>
      <AppButton variant="primary" size="lg" @click="next">
        {{ t('checkout.toShipping') }}<AppIcon name="arrow-right" :size="18" />
      </AppButton>
    </footer>

    <AddressModal v-model:open="modalOpen" :address="editing" @saved="onSaved" />
  </section>
</template>

<style scoped>
.step { display: flex; flex-direction: column; gap: 20px; }
.step__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.step__title { font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
.step__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.step__error { font-size: var(--fs-sm); color: var(--danger); }
.step__footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 16px; border-top: 1px solid var(--border-soft); }

@media (max-width: 700px) {
  .step__grid { grid-template-columns: 1fr; }
}
</style>
