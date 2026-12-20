<script setup lang="ts">
/**
 * Organism: Ürün değerlendirmeleri — Firestore "reviews" koleksiyonundan okunur, giriş yapan kullanıcı yazabilir.
 * Kullanıcıya özel veri olduğu için yalnızca istemcide yüklenir.
 */
import type { Product, RatingSummary, Review } from '~/types'

const props = defineProps<{ product: Product }>()
const { t } = useLocale()
const auth = useAuthStore()
const ui = useUiStore()
const toast = useToast()
const errorMessage = useErrorMessage()

const reviews = ref<Review[]>([])
const loading = ref(true)
const failed = ref(false)
const formOpen = ref(false)

const { values, errors, submitting, validate, touch, reset } = useFormValidation(
  { rating: 0, title: '', comment: '' },
  {
    rating: [rules.rating()],
    title: [rules.required(), rules.minLength(3), rules.maxLength(60)],
    comment: [rules.required(), rules.minLength(10), rules.maxLength(500)],
  },
)

async function load() {
  loading.value = true
  failed.value = false
  try {
    reviews.value = await useServices().data.listProductReviews(props.product.id)
  }
  catch {
    failed.value = true
  }
  finally {
    loading.value = false
  }
}

onMounted(load)
watch(() => props.product.id, load)

const summary = computed<RatingSummary>(() => {
  const distribution: RatingSummary['distribution'] = [0, 0, 0, 0, 0]
  for (const r of reviews.value) {
    const i = Math.min(5, Math.max(1, Math.round(r.rating))) - 1
    distribution[i] = (distribution[i] ?? 0) + 1
  }
  const count = reviews.value.length
  const average = count ? reviews.value.reduce((s, r) => s + r.rating, 0) / count : 0
  return { average, count, distribution }
})

function openForm() {
  if (!auth.isLoggedIn) {
    ui.openLogin()
    return
  }
  formOpen.value = true
}

async function submit() {
  if (!validate() || !auth.user) return
  submitting.value = true
  try {
    const created = await useServices().data.addReview({
      productId: props.product.id,
      productSlug: props.product.slug,
      productName: props.product.name,
      userId: auth.user.uid,
      userName: auth.fullName ? `${auth.firstName} ${(auth.profile?.lastName ?? '').slice(0, 1)}.`.trim() : auth.firstName,
      rating: values.rating,
      title: values.title.trim(),
      comment: values.comment.trim(),
      size: null,
    })
    reviews.value = [created, ...reviews.value]
    reset()
    formOpen.value = false
    toast.success(t('reviews.thanks'))
  }
  catch (error) {
    toast.error(errorMessage(error))
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <section id="reviews" class="reviews" aria-labelledby="reviews-title">
    <header class="reviews__head">
      <h2 id="reviews-title" class="reviews__title">
        {{ t('reviews.title') }} <span>({{ summary.count }})</span>
      </h2>
      <AppButton variant="outline" @click="openForm">
        <AppIcon name="pencil" :size="16" />{{ t('reviews.write') }}
      </AppButton>
    </header>

    <form v-if="formOpen" class="reviews__form" novalidate @submit.prevent="submit">
      <div class="reviews__rating">
        <span class="reviews__label">{{ t('reviews.rating') }}</span>
        <AppRating v-model="values.rating" interactive :size="28" :label="t('reviews.rating')" :star-label="(n) => t('reviews.stars', { n })" />
        <span v-if="errors.rating" class="reviews__error" role="alert">{{ t(errors.rating.key) }}</span>
      </div>
      <FormField v-slot="{ id, invalid, describedby }" id="rv-title" :label="t('reviews.titleLabel')" :error="errors.title" required>
        <AppInput :id="id" v-model="values.title" maxlength="60" :invalid="invalid" :aria-describedby="describedby" @blur="touch('title')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="rv-comment" :label="t('reviews.comment')" :error="errors.comment" required>
        <AppTextarea :id="id" v-model="values.comment" :maxlength="500" :invalid="invalid" :aria-describedby="describedby" @blur="touch('comment')" />
      </FormField>
      <div class="reviews__form-actions">
        <AppButton variant="light" @click="formOpen = false">
          {{ t('common.cancel') }}
        </AppButton>
        <AppButton type="submit" variant="primary" :loading="submitting">
          {{ t('reviews.submit') }}
        </AppButton>
      </div>
    </form>

    <div v-if="loading" class="reviews__loading">
      <AppSkeleton v-for="n in 2" :key="n" height="90px" />
    </div>
    <ErrorState v-else-if="failed" :message="t('common.error')" @retry="load" />
    <EmptyState v-else-if="!reviews.length" icon="message" :title="t('reviews.empty')" compact />
    <template v-else>
      <RatingSummary :summary="summary" />
      <div class="reviews__list">
        <ReviewItem v-for="r in reviews" :key="r.id" :review="r" />
      </div>
    </template>
  </section>
</template>

<style scoped>
.reviews { display: flex; flex-direction: column; gap: 20px; }
.reviews__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.reviews__title { font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
.reviews__title span { color: var(--text-subtle); font-size: var(--fs-lg); }
.reviews__form { display: flex; flex-direction: column; gap: 14px; padding: 20px; border: 1px solid var(--border); border-radius: var(--radius); }
.reviews__rating { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
.reviews__label { font-size: var(--fs-sm); font-weight: 500; }
.reviews__error { font-size: var(--fs-sm); color: var(--danger); }
.reviews__form-actions { display: flex; justify-content: flex-end; gap: 10px; }
.reviews__loading { display: flex; flex-direction: column; gap: 12px; }
</style>
