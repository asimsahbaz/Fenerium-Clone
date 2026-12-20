<script setup lang="ts">
/** Adreslerim — ekle / düzenle (modal) / sil / varsayılan yap */
import type { Address } from '~/types'

const { t } = useLocale()
const account = useAccountStore()
const toast = useToast()
const errorMessage = useErrorMessage()

const modalOpen = ref(false)
const editing = ref<Address | null>(null)
const confirmId = ref<string | null>(null)
const confirmOpen = computed({
  get: () => confirmId.value !== null,
  set: (v: boolean) => {
    if (!v) confirmId.value = null
  },
})
const failed = ref(false)

async function load(force = false) {
  failed.value = false
  try {
    await account.loadAddresses(force)
  }
  catch {
    failed.value = true
  }
}
onMounted(() => load())

function openNew() {
  editing.value = null
  modalOpen.value = true
}

function openEdit(address: Address) {
  editing.value = address
  modalOpen.value = true
}

async function confirmDelete() {
  if (!confirmId.value) return
  try {
    await account.deleteAddress(confirmId.value)
    toast.success(t('account.addresses.deleted'))
  }
  catch (error) {
    toast.error(errorMessage(error))
  }
  finally {
    confirmId.value = null
  }
}

async function makeDefault(id: string) {
  try {
    await account.setDefaultAddress(id)
  }
  catch (error) {
    toast.error(errorMessage(error))
  }
}

useHead({ title: () => t('account.nav.addresses') })
</script>

<template>
  <div class="addresses-page">
    <header class="addresses-page__head">
      <h1 class="page-title">
        {{ t('account.addresses.title') }}
      </h1>
      <AppButton variant="primary" size="sm" @click="openNew">
        <AppIcon name="plus" :size="16" />{{ t('account.addresses.add') }}
      </AppButton>
    </header>
    <div v-if="account.loading.addresses && !account.addresses.length" class="addresses-page__grid">
      <AppSkeleton v-for="n in 2" :key="n" height="180px" />
    </div>
    <ErrorState v-else-if="failed" :message="t('common.error')" @retry="load(true)" />
    <EmptyState v-else-if="!account.addresses.length" icon="pin" :title="t('account.addresses.empty')">
      <AppButton variant="primary" @click="openNew">
        {{ t('account.addresses.add') }}
      </AppButton>
    </EmptyState>
    <div v-else class="addresses-page__grid">
      <AddressCard
        v-for="a in account.addresses"
        :key="a.id"
        :address="a"
        @edit="openEdit"
        @delete="confirmId = $event"
        @make-default="makeDefault"
      />
    </div>

    <AddressModal v-model:open="modalOpen" :address="editing" />

    <ModalShell v-model:open="confirmOpen" size="sm" :title="t('common.delete')">
      <p class="addresses-page__confirm">
        {{ t('account.addresses.confirmDelete') }}
      </p>
      <template #footer>
        <div class="addresses-page__confirm-actions">
          <AppButton variant="light" @click="confirmId = null">
            {{ t('common.cancel') }}
          </AppButton>
          <AppButton variant="danger" @click="confirmDelete">
            {{ t('common.delete') }}
          </AppButton>
        </div>
      </template>
    </ModalShell>
  </div>
</template>

<style scoped>
.addresses-page__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
.addresses-page__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.addresses-page__confirm { font-size: var(--fs-base); }
.addresses-page__confirm-actions { display: flex; justify-content: flex-end; gap: 10px; }

@media (max-width: 700px) {
  .addresses-page__grid { grid-template-columns: 1fr; }
}
</style>
