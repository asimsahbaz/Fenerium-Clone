<script setup lang="ts">
/** Değerlendirmelerim — kullanıcının yazdığı yorumlar (Firestore "reviews", userId filtresi) */
const { t } = useLocale()
const account = useAccountStore()
const toast = useToast()
const errorMessage = useErrorMessage()
const failed = ref(false)

async function load(force = false) {
  failed.value = false
  try {
    await account.loadReviews(force)
  }
  catch {
    failed.value = true
  }
}
onMounted(() => load())

async function remove(id: string) {
  try {
    await account.deleteReview(id)
    toast.success(t('account.reviews.deleted'))
  }
  catch (error) {
    toast.error(errorMessage(error))
  }
}

useHead({ title: () => t('account.nav.reviews') })
</script>

<template>
  <div class="my-reviews">
    <h1 class="page-title">
      {{ t('account.nav.reviews') }}
    </h1>
    <div v-if="account.loading.reviews && !account.reviews.length" class="my-reviews__list">
      <AppSkeleton v-for="n in 2" :key="n" height="110px" />
    </div>
    <ErrorState v-else-if="failed" :message="t('common.error')" @retry="load(true)" />
    <EmptyState v-else-if="!account.reviews.length" icon="message" :title="t('account.reviews.empty')">
      <AppButton to="/hesabim/siparislerim" variant="outline">
        {{ t('account.nav.orders') }}
      </AppButton>
    </EmptyState>
    <div v-else class="my-reviews__list">
      <ReviewItem v-for="r in account.reviews" :key="r.id" :review="r" show-product deletable @delete="remove" />
    </div>
  </div>
</template>

<style scoped>
.my-reviews__list { display: flex; flex-direction: column; margin-top: 12px; }
</style>
