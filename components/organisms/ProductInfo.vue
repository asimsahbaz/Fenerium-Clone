<script setup lang="ts">
/**
 * Organism: Ürün bilgi sütunu — ad, fiyat, beden, renk varyantı, isim/numara kişiselleştirme,
 * sepete ekleme, bilgi akordeonları ve sayfa kaydırılınca görünen yapışkan "Sepete Ekle" çubuğu.
 */
import type { Player, Product } from '~/types'

const props = defineProps<{ product: Product, players?: Player[] }>()
const { t, price } = useLocale()
const ui = useUiStore()
const { add } = useCart()
const { toggle, isFavorite } = useFavorites()

const size = ref<string | null>(props.product.sizes.length === 1 ? props.product.sizes[0]?.size ?? null : null)
const sizeError = ref(false)
const customize = ref(false)
const showPlayers = ref(false)

const { values, errors, validate, touch, reset } = useFormValidation(
  { number: '', name: '' },
  { number: [rules.jerseyNumber()], name: [rules.jerseyName()] },
)

watch(() => props.product.id, () => {
  size.value = props.product.sizes.length === 1 ? props.product.sizes[0]?.size ?? null : null
  sizeError.value = false
  reset()
})

const selectedStock = computed(() => props.product.sizes.find(s => s.size === size.value)?.stock ?? 0)
const hasCustomization = computed(() => Boolean(values.name.trim() && values.number.trim()))
const favorite = computed(() => isFavorite(props.product.id))

function pickPlayer(player: Player) {
  values.name = (player.name.split(' ').slice(-1)[0] ?? '').toLocaleUpperCase('tr-TR')
  values.number = String(player.number)
  showPlayers.value = false
}

function addToCart() {
  if (!size.value) {
    sizeError.value = true
    document.getElementById('size-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  if (props.product.isCustomizable && (values.name || values.number)) {
    if (!validate()) return
    if (!hasCustomization.value) {
      touch('name')
      touch('number')
      return
    }
  }
  add({
    product: props.product,
    size: size.value,
    customization: props.product.isCustomizable && hasCustomization.value
      ? { name: values.name.toLocaleUpperCase('tr-TR').trim(), number: String(Number(values.number)), fee: CUSTOMIZATION_FEE }
      : null,
  })
}

// Yapışkan alt çubuk: ana "Sepete Ekle" düğmesi görünür alandan çıkınca göster
const mainButton = ref<HTMLElement | null>(null)
const showSticky = ref(false)
let observer: IntersectionObserver | null = null
onMounted(() => {
  if (!mainButton.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(([entry]) => {
    showSticky.value = entry ? !entry.isIntersecting && entry.boundingClientRect.top < 0 : false
  })
  observer.observe(mainButton.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="info">
    <header class="info__head">
      <div>
        <h1 class="info__title">
          {{ product.name }}
        </h1>
        <p class="info__code">
          <span>{{ t('product.code') }}:</span> {{ product.sku }}
        </p>
      </div>
      <button
        type="button"
        class="info__fav"
        :class="{ 'is-active': favorite }"
        :aria-pressed="favorite"
        :aria-label="favorite ? t('a11y.favoriteRemove') : t('a11y.favoriteAdd')"
        @click="toggle(product.id, product.name)"
      >
        <ClientOnly>
          <AppIcon name="heart" :size="30" :stroke-width="1.5" />
          <template #fallback>
            <AppIcon name="heart" :size="30" :stroke-width="1.5" />
          </template>
        </ClientOnly>
        <span>{{ product.favoriteCount + (favorite ? 1 : 0) }}</span>
      </button>
    </header>

    <ProductPrice :price="product.price" :old-price="product.oldPrice" :discount-rate="product.discountRate" />
    <AppBadge v-if="product.cartDiscountRate > 0" variant="blue" size="md" class="info__cart-badge">
      <AppIcon name="tag" :size="14" />{{ t('product.cartDiscountNote', { rate: Math.round(product.cartDiscountRate * 100) }) }}
    </AppBadge>
    <p v-if="product.modelInfo" class="info__model">
      {{ product.modelInfo }}
    </p>

    <div v-if="product.sizes.length > 1" id="size-picker" class="info__block">
      <div class="info__row">
        <span class="info__label">{{ t('product.size') }}</span>
        <button type="button" class="info__guide" @click="ui.openModal('sizeGuide')">
          <AppIcon name="ruler" :size="16" />{{ t('product.sizeGuide') }}
        </button>
      </div>
      <SizePicker v-model="size" :sizes="product.sizes" :label="t('product.size')" :invalid="sizeError && !size" />
      <p v-if="sizeError && !size" class="info__error" role="alert">
        {{ t('product.selectSize') }}
      </p>
      <p v-else-if="size && selectedStock > 0 && selectedStock <= 3" class="info__low">
        {{ t('product.lowStock', { n: selectedStock }) }}
      </p>
    </div>

    <ColorPicker v-if="product.colorVariants.length" class="info__block" :variants="product.colorVariants" :current-slug="product.slug" :label="t('product.color')" />

    <div v-if="product.isCustomizable" class="info__block info__custom">
      <div class="info__row">
        <button type="button" class="info__custom-toggle" :aria-expanded="customize" @click="customize = !customize">
          <span class="info__custom-title">{{ t('product.customize') }}</span>
        </button>
        <button v-if="players?.length" type="button" class="info__player-btn" :aria-expanded="showPlayers" @click="customize = true; showPlayers = !showPlayers">
          <AppIcon name="swap" :size="16" />{{ t('product.player') }}
        </button>
      </div>
      <ul v-if="showPlayers && players" class="info__players">
        <li v-for="p in players" :key="p.id">
          <button type="button" @click="pickPlayer(p)">
            <strong>{{ p.number }}</strong> {{ p.name }}
          </button>
        </li>
      </ul>
      <div class="info__custom-fields">
        <FormField id="pd-number" v-slot="{ id, invalid, describedby }" :label="t('product.number')" :error="errors.number" hide-label>
          <AppInput :id="id" v-model="values.number" inputmode="numeric" maxlength="2" :placeholder="t('product.number')" :invalid="invalid" :aria-describedby="describedby" @blur="touch('number')" />
        </FormField>
        <FormField id="pd-name" v-slot="{ id, invalid, describedby }" :label="t('product.name')" :error="errors.name" hide-label>
          <AppInput :id="id" v-model="values.name" maxlength="12" :placeholder="t('product.name')" :invalid="invalid" :aria-describedby="describedby" @blur="touch('name')" />
        </FormField>
      </div>
      <p class="info__fee">
        {{ t('product.customizationFee', { fee: price(CUSTOMIZATION_FEE) }) }} · {{ t('product.customizationNote') }}
      </p>
    </div>

    <div ref="mainButton" class="info__actions">
      <AppButton variant="primary" size="lg" block :disabled="!product.inStock" @click="addToCart">
        {{ product.inStock ? t('product.addToCart') : t('product.outOfStock') }}
      </AppButton>
      <AppButton to="/magazalar" variant="outline" size="lg" block>
        <AppIcon name="pin" :size="18" />{{ t('product.findInStore') }}
      </AppButton>
    </div>

    <div class="info__accordions">
      <AccordionItem id="acc-desc" level="h2" :title="t('product.description')" initially-open>
        <p>{{ product.description }}</p>
      </AccordionItem>
      <AccordionItem id="acc-features" level="h2" :title="t('product.features')" initially-open>
        <ul class="info__list">
          <li v-for="f in product.features" :key="f">
            {{ f }}
          </li>
        </ul>
      </AccordionItem>
      <AccordionItem id="acc-care" level="h2" :title="t('product.care')">
        <ul class="info__list">
          <li v-for="c in product.care" :key="c">
            {{ c }}
          </li>
        </ul>
      </AccordionItem>
      <AccordionItem id="acc-inst" level="h2" :title="t('product.installments')">
        <InstallmentTable :total="product.price" />
      </AccordionItem>
    </div>

    <Transition name="sticky">
      <div v-if="showSticky" class="sticky-bar" role="region" :aria-label="t('product.addToCart')">
        <div class="container sticky-bar__inner">
          <div v-if="product.sizes.length > 1" class="sticky-bar__sizes">
            <span class="sticky-bar__label">{{ t('product.size') }}</span>
            <SizePicker v-model="size" :sizes="product.sizes" :label="t('product.size')" compact />
          </div>
          <div class="sticky-bar__color">
            <span class="sticky-bar__label">{{ t('product.color') }}</span>
            <AppImage :src="product.image" :alt="product.color.name" :width="30" :height="40" class="sticky-bar__thumb" />
          </div>
          <AppPrice :value="product.price" variant="large" class="sticky-bar__price" />
          <AppButton variant="primary" size="lg" :disabled="!product.inStock" @click="addToCart">
            {{ t('product.addToCart') }}
          </AppButton>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.info { display: flex; flex-direction: column; gap: 16px; }
.info__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.info__title { font-size: 21px; font-weight: 500; line-height: 1.3; }
.info__code { margin-top: 6px; font-size: var(--fs-xs); color: var(--text-muted); }
.info__code span { font-weight: 500; color: var(--text-2); }

.info__fav {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: 0;
  background: none;
  color: #f5c400;
  font-size: var(--fs-xs);
  font-weight: 500;
}

.info__fav span { color: var(--brand-text); }
.info__fav.is-active :deep(svg) { fill: var(--c-yellow); color: #e0b800; }
.info__cart-badge { align-self: flex-start; }
.info__model { font-size: var(--fs-xs); color: var(--text-muted); }
.info__block { display: flex; flex-direction: column; gap: 10px; }
.info__row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.info__label { font-size: var(--fs-base); color: var(--text-muted); }
.info__guide { display: inline-flex; align-items: center; gap: 6px; padding: 0; border: 0; background: none; font-size: var(--fs-base); color: var(--text); }
.info__error { font-size: var(--fs-sm); color: var(--danger); }
.info__low { font-size: var(--fs-sm); font-weight: 500; color: var(--warning); }
.info__custom { padding-bottom: 18px; border-bottom: 1px solid var(--border); }
.info__custom-toggle { padding: 0; border: 0; background: none; }
.info__custom-title { font-size: var(--fs-md); font-weight: 500; color: var(--brand-text); }
.info__player-btn { display: inline-flex; align-items: center; gap: 6px; padding: 0; border: 0; background: none; font-size: var(--fs-md); color: var(--brand-text); text-decoration: underline; text-underline-offset: 3px; }
.info__players { display: flex; flex-wrap: wrap; gap: 6px; }
.info__players button { padding: 6px 10px; border: 1px solid var(--border); border-radius: var(--radius-pill); background: var(--surface); font-size: var(--fs-sm); }
.info__players button:hover { border-color: var(--brand-text); }
.info__custom-fields { display: grid; grid-template-columns: 1fr 1.4fr; gap: 16px; }
.info__fee { font-size: var(--fs-xs); color: var(--text-muted); }
.info__actions { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.info__actions .btn { max-width: 270px; }
.info__accordions { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; }
.info__list { padding-left: 18px; list-style: disc; }

.sticky-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: var(--z-sticky);
  background: var(--surface);
  border-top: 1px solid var(--border);
  box-shadow: 0 -6px 20px rgb(16 24 64 / 10%);
}

.sticky-bar__inner { display: flex; align-items: center; gap: 28px; min-height: 78px; padding-block: 8px; }
.sticky-bar__sizes, .sticky-bar__color { display: flex; flex-direction: column; gap: 4px; }
.sticky-bar__label { font-size: var(--fs-sm); color: var(--text-muted); }
.sticky-bar__thumb { width: 26px; }
.sticky-bar__price { margin-left: auto; }
.sticky-enter-active, .sticky-leave-active { transition: transform 0.25s var(--ease); }
.sticky-enter-from, .sticky-leave-to { transform: translateY(100%); }

@media (max-width: 1023px) {
  .info__actions { align-items: stretch; }
  .info__actions .btn { max-width: none; }
}

@media (max-width: 767px) {
  .sticky-bar__sizes, .sticky-bar__color { display: none; }
  .sticky-bar__inner { gap: 12px; justify-content: space-between; }
  .sticky-bar__price { margin-left: 0; }
}
</style>
