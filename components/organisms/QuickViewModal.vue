<script setup lang="ts">
/** Organism: Hızlı ürün önizleme (ürün kartındaki sarı "+" düğmesi) — beden seçip sepete ekleme */
import type { Product } from '~/types'

const ui = useUiStore()
const { t } = useLocale()
const api = useApi()
const { add } = useCart()
const { toggle, isFavorite } = useFavorites()

const open = computed({
  get: () => ui.activeModal === 'quickView',
  set: (value: boolean) => {
    if (!value) ui.closeModal()
  },
})

const product = ref<Product | null>(null)
const loading = ref(false)
const failed = ref(false)
const size = ref<string | null>(null)
const sizeError = ref(false)
const imageIndex = ref(0)

async function load(slug: string) {
  loading.value = true
  failed.value = false
  product.value = null
  size.value = null
  sizeError.value = false
  imageIndex.value = 0
  try {
    product.value = await api.get<Product>(`/products/${encodeURIComponent(slug)}`)
    if (product.value.sizes.length === 1) size.value = product.value.sizes[0]?.size ?? null
  }
  catch {
    failed.value = true
  }
  finally {
    loading.value = false
  }
}

watch(() => ui.quickViewSlug, (slug) => {
  if (slug) load(slug)
}, { immediate: true })

function addToCart() {
  if (!product.value) return
  if (!size.value) {
    sizeError.value = true
    return
  }
  add({ product: product.value, size: size.value })
}

const image = computed(() => product.value?.images[imageIndex.value] ?? product.value?.images[0])
</script>

<template>
  <ModalShell v-model:open="open" size="lg" :title="t('a11y.quickView')">
    <div v-if="loading" class="qv qv--loading">
      <AppSkeleton ratio="3 / 4" />
      <div class="qv__info">
        <AppSkeleton height="28px" width="80%" />
        <AppSkeleton height="40px" width="40%" />
        <AppSkeleton height="90px" />
      </div>
    </div>
    <ErrorState v-else-if="failed" :message="t('errorPage.apiDown')" @retry="ui.quickViewSlug && load(ui.quickViewSlug)" />
    <div v-else-if="product" class="qv">
      <div class="qv__media">
        <AppImage v-if="image" :src="image.src" :alt="image.alt" rounded />
        <div class="qv__thumbs">
          <button
            v-for="(img, i) in product.images"
            :key="img.src"
            type="button"
            class="qv__thumb"
            :class="{ 'is-active': i === imageIndex }"
            :aria-label="img.alt"
            @click="imageIndex = i"
          >
            <AppImage :src="img.src" alt="" :width="60" :height="80" />
          </button>
        </div>
      </div>
      <div class="qv__info">
        <p class="qv__brand">
          {{ product.brandName }}
        </p>
        <h3 class="qv__name">
          {{ product.name }}
        </h3>
        <ProductPrice :price="product.price" :old-price="product.oldPrice" :discount-rate="product.discountRate" />
        <AppBadge v-if="product.cartDiscountRate > 0" variant="blue" size="md">
          {{ t('product.cartDiscountNote', { rate: Math.round(product.cartDiscountRate * 100) }) }}
        </AppBadge>
        <div v-if="product.sizes.length > 1" class="qv__sizes">
          <p class="qv__label">
            {{ t('product.size') }}
          </p>
          <SizePicker v-model="size" :sizes="product.sizes" :label="t('product.size')" :invalid="sizeError && !size" />
          <p v-if="sizeError && !size" class="qv__error" role="alert">
            {{ t('product.selectSize') }}
          </p>
        </div>
        <div class="qv__actions">
          <AppButton variant="primary" size="lg" block :disabled="!product.inStock" @click="addToCart">
            <AppIcon name="bag" :size="18" />{{ product.inStock ? t('product.addToCart') : t('product.outOfStock') }}
          </AppButton>
          <IconButton
            icon="heart"
            variant="circle"
            :label="isFavorite(product.id) ? t('a11y.favoriteRemove') : t('a11y.favoriteAdd')"
            :class="{ 'qv__fav--on': isFavorite(product.id) }"
            @click="toggle(product.id, product.name)"
          />
        </div>
        <NuxtLink :to="`/urun/${product.slug}`" class="qv__link" @click="ui.closeModal()">
          {{ t('product.goToProduct') }}<AppIcon name="arrow-right" :size="16" />
        </NuxtLink>
      </div>
    </div>
  </ModalShell>
</template>

<style scoped>
.qv { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 28px; }
.qv__media { display: flex; flex-direction: column; gap: 10px; }
.qv__thumbs { display: flex; gap: 8px; }
.qv__thumb { width: 54px; padding: 0; border: 1px solid transparent; border-radius: 2px; background: none; overflow: hidden; }
.qv__thumb.is-active { border-color: var(--border-strong); }
.qv__info { display: flex; flex-direction: column; gap: 14px; }
.qv__brand { font-size: var(--fs-xs); letter-spacing: 0.05em; text-transform: uppercase; color: var(--text-subtle); }
.qv__name { font-size: var(--fs-lg); font-weight: 500; line-height: 1.3; }
.qv .badge { align-self: flex-start; }
.qv__label { margin-bottom: 8px; font-size: var(--fs-base); color: var(--text-muted); }
.qv__error { margin-top: 6px; font-size: var(--fs-sm); color: var(--danger); }
.qv__actions { display: flex; align-items: center; gap: 12px; }
.qv__fav--on :deep(svg) { fill: var(--c-yellow); }
.qv__link { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-base); color: var(--brand-text); text-decoration: underline; }

@media (max-width: 700px) {
  .qv { grid-template-columns: 1fr; }
  .qv__media { max-width: 320px; margin-inline: auto; }
}
</style>
