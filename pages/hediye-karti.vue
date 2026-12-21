<script setup lang="ts">
/**
 * Hediye Kartı — SSG. Kart tasarımcısı istemcide çalışır.
 * Kart SEPETE eklenir ve normal ödeme akışından geçer; kart kodu ancak ödeme tamamlanınca üretilir ve
 * sipariş onayı / sipariş detayında gösterilir (bkz. stores/checkout.ts → placeOrder).
 */
import type { GiftCardDesign } from '~/types'
import { GIFT_CARD_AMOUNTS, GIFT_CARD_DESIGNS } from '~/utils/gift-card'

const { t, price, locale } = useLocale()
const toast = useToast()
const cart = useCartStore()
const ui = useUiStore()

const design = ref<GiftCardDesign>('lacivert')
const amount = ref<number>(500)

const { values, errors, submitting, validate, touch, reset } = useFormValidation({
  recipient: '',
  sender: '',
  message: '',
}, {
  recipient: [rules.required(), rules.minLength(2), rules.maxLength(30)],
  sender: [rules.required(), rules.minLength(2), rules.maxLength(30)],
  message: [rules.maxLength(120)],
})

function submit() {
  if (!validate()) return
  cart.ensureRestored()
  const result = cart.addGiftCard({ amount: amount.value, design: design.value, recipient: values.recipient, sender: values.sender, message: values.message })
  if (!result.ok) {
    toast.error(t('cart.maxQuantity', { n: 5 }))
    return
  }
  cart.persistLocal()
  toast.success(t('giftCard.added'))
  reset()
  ui.openDrawer('miniCart')
}

usePageSeo({
  title: () => t('giftCard.title'),
  description: () => t('giftCard.description'),
})
</script>

<template>
  <div class="container gift">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('giftCard.title'), to: null }]" />
    <header class="gift__head">
      <h1 class="page-title">
        {{ t('giftCard.title') }}
      </h1>
      <p class="muted">
        {{ t('giftCard.description') }}
      </p>
    </header>

    <div class="gift__grid">
      <section class="gift__preview" :aria-label="t('giftCard.preview')">
        <div class="gift-card" :class="`gift-card--${design}`">
          <div class="gift-card__top">
            <AppLogo class="gift-card__logo" :light="design !== 'sari'" />
            <span class="gift-card__label">{{ t('giftCard.title').toLocaleUpperCase(locale) }}</span>
          </div>
          <p class="gift-card__amount">
            {{ price(amount) }}
          </p>
          <div class="gift-card__msg">
            <p v-if="values.recipient">
              {{ t('giftCard.to', { name: values.recipient }) }}
            </p>
            <p v-if="values.message" class="gift-card__text">
              {{ values.message }}
            </p>
            <p v-if="values.sender" class="gift-card__from">
              {{ t('giftCard.from', { name: values.sender }) }}
            </p>
          </div>
        </div>
        <p class="gift__validity">
          <AppIcon name="info" :size="16" />{{ t('giftCard.validity') }}
        </p>
        <p class="gift__validity">
          <AppIcon name="lock" :size="16" />{{ t('giftCard.codeAfterPayment') }}
        </p>
      </section>

      <form class="gift__form" novalidate @submit.prevent="submit">
        <fieldset class="gift__fieldset">
          <legend>{{ t('giftCard.amount') }}</legend>
          <div class="gift__amounts">
            <AppRadio v-for="a in GIFT_CARD_AMOUNTS" :key="a" v-model="amount" :value="a" name="gift-amount" card>
              {{ price(a) }}
            </AppRadio>
          </div>
        </fieldset>
        <fieldset class="gift__fieldset">
          <legend>{{ t('giftCard.design') }}</legend>
          <div class="gift__designs">
            <AppRadio v-for="d in GIFT_CARD_DESIGNS" :key="d" v-model="design" :value="d" name="gift-design" card>
              <span class="gift__swatch" :class="`gift-card--${d}`" aria-hidden="true" />{{ t(`giftCard.designs.${d}`) }}
            </AppRadio>
          </div>
        </fieldset>
        <FormField id="gift-recipient" v-slot="{ id, invalid, describedby }" :label="t('giftCard.recipient')" :error="errors.recipient" required>
          <AppInput :id="id" v-model="values.recipient" :maxlength="30" :invalid="invalid" :aria-describedby="describedby" @blur="touch('recipient')" />
        </FormField>
        <FormField id="gift-sender" v-slot="{ id, invalid, describedby }" :label="t('giftCard.sender')" :error="errors.sender" required>
          <AppInput :id="id" v-model="values.sender" :maxlength="30" :invalid="invalid" :aria-describedby="describedby" @blur="touch('sender')" />
        </FormField>
        <FormField id="gift-message" v-slot="{ id, invalid, describedby }" :label="`${t('giftCard.message')} (${t('common.optional')})`" :error="errors.message">
          <AppTextarea :id="id" v-model="values.message" :rows="3" :maxlength="120" :invalid="invalid" :aria-describedby="describedby" @blur="touch('message')" />
        </FormField>
        <AppButton type="submit" variant="primary" size="lg" block :loading="submitting">
          <AppIcon name="bag" :size="18" />{{ t('giftCard.add') }} · {{ price(amount) }}
        </AppButton>
      </form>
    </div>
  </div>
</template>

<style scoped>
.gift { padding-block: 8px 48px; }
.gift__head { margin: 8px 0 24px; }
.gift__grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 40px; align-items: start; }
.gift__preview { position: sticky; top: 150px; }
.gift__validity { display: flex; align-items: center; gap: 8px; margin-top: 14px; font-size: var(--fs-sm); color: var(--text-muted); }
.gift__form { display: flex; flex-direction: column; gap: 18px; }
.gift__fieldset { border: 0; padding: 0; margin: 0; }
.gift__fieldset legend { margin-bottom: 10px; font-size: var(--fs-base); font-weight: 500; color: var(--brand-text); }
.gift__amounts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.gift__designs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.gift__swatch { display: inline-block; width: 18px; height: 18px; margin-right: 8px; border-radius: 4px; vertical-align: -4px; }

.gift-card {
  position: relative;
  display: flex;
  flex-direction: column;
  aspect-ratio: 1.586;
  padding: 26px 28px;
  border-radius: 18px;
  color: #fff;
  box-shadow: 0 18px 40px rgb(29 48 117 / .28);
  overflow: hidden;
}
.gift-card--lacivert { background: radial-gradient(circle at 85% 15%, #34479a, #1d3075 55%, #141f4f); }
.gift-card--sari { background: radial-gradient(circle at 85% 15%, #fff599, #ffed00 55%, #f2d400); color: #1d3075; }
.gift-card--cubuklu { background: repeating-linear-gradient(90deg, #1d3075 0 28px, #ffed00 28px 56px); }
.gift-card--cubuklu .gift-card__amount, .gift-card--cubuklu .gift-card__msg { background: rgb(29 48 117 / .88); }
.gift-card__top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.gift-card__logo { max-width: 190px; }
.gift-card__label { font-family: var(--font-display); font-size: 22px; letter-spacing: 1px; }
.gift-card__amount { align-self: flex-start; margin-top: auto; padding: 0 6px; border-radius: 6px; font-family: var(--font-display); font-size: 54px; line-height: 1.1; }
.gift-card__msg { align-self: flex-start; max-width: 80%; margin-top: 8px; padding: 0 6px; border-radius: 6px; font-size: var(--fs-sm); line-height: 1.5; }
.gift-card__text { font-style: italic; opacity: .92; word-break: break-word; }
.gift-card__from { opacity: .85; }

@media (max-width: 1023px) {
  .gift__grid { grid-template-columns: 1fr; }
  .gift__preview { position: static; }
}

@media (max-width: 600px) {
  .gift__amounts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .gift-card { padding: 18px; }
  .gift-card__amount { font-size: 38px; }
  .gift-card__logo { max-width: 140px; }
}
</style>
