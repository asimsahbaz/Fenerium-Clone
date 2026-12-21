<script setup lang="ts">
/**
 * Organism: Ödeme formu (SİMÜLASYON).
 * Kart bilgileri yalnızca istemcide doğrulanır (Luhn, son kullanma, CVV) ve HİÇBİR YERE kaydedilmez/gönderilmez;
 * siparişe yalnızca kart markası ve taksit sayısı yazılır.
 */
import type { CardBrand, PaymentMethod } from '~/types'

const props = defineProps<{ total: number }>()
const emit = defineEmits<{ submit: [payment: { method: PaymentMethod, cardBrand: CardBrand | null, installments: number }] }>()
const { t, price } = useLocale()
const checkout = useCheckoutStore()

const method = ref<PaymentMethod>('card')
const brand = ref<CardBrand | null>(null)

const { values, errors, validate, touch } = useFormValidation(
  { holder: '', number: '', expiry: '', cvv: '', installments: 1, accept: false },
  {
    holder: [rules.required(), rules.minLength(5)],
    number: [rules.required(), rules.cardNumber()],
    expiry: [rules.required(), rules.expiry()],
    cvv: [rules.required(), rules.cvv(() => brand.value)],
    accept: [rules.accepted()],
  },
)

const transferForm = useFormValidation({ accept: false }, { accept: [rules.accepted()] })

watch(() => values.number, (raw) => {
  const formatted = formatCardNumber(raw)
  if (formatted !== raw) values.number = formatted
  brand.value = detectCardBrand(formatted)
})

watch(() => values.expiry, (raw) => {
  const formatted = formatExpiry(raw)
  if (formatted !== raw) values.expiry = formatted
})

watch(() => values.cvv, (raw) => {
  const digits = raw.replace(/\D/g, '').slice(0, 4)
  if (digits !== raw) values.cvv = digits
})

const installmentRows = computed(() => installmentOptions(props.total))
const installmentsModel = computed<number | null>({
  get: () => values.installments,
  set: (v) => {
    values.installments = v ?? 1
  },
})

/** Tutarın tamamı hediye kartıyla karşılandıysa kart/havale gerekmez */
const fullyCovered = computed(() => props.total <= 0)

function onSubmit() {
  if (checkout.placing) return
  if (fullyCovered.value) {
    if (!transferForm.validate()) return
    emit('submit', { method: 'gift-card', cardBrand: null, installments: 1 })
    return
  }
  if (method.value === 'card') {
    if (!validate()) return
    emit('submit', { method: 'card', cardBrand: brand.value, installments: values.installments })
  }
  else {
    if (!transferForm.validate()) return
    emit('submit', { method: 'transfer', cardBrand: null, installments: 1 })
  }
}
</script>

<template>
  <form class="payment" novalidate @submit.prevent="onSubmit">
    <template v-if="fullyCovered">
      <p class="payment__transfer">
        {{ t('checkout.giftCardCovers') }}
      </p>
      <AppCheckbox v-model="transferForm.values.accept" :invalid="Boolean(transferForm.errors.accept)">
        {{ t('checkout.acceptTerms') }}
      </AppCheckbox>
      <p v-if="transferForm.errors.accept" class="payment__error" role="alert">
        {{ t('validation.terms') }}
      </p>
    </template>
    <template v-else>
    <div class="payment__methods" role="radiogroup" :aria-label="t('checkout.paymentTitle')">
      <AppRadio v-model="method" value="card" name="pay-method" card>
        <span class="payment__method"><AppIcon name="credit-card" :size="20" />{{ t('checkout.methodCard') }}</span>
      </AppRadio>
      <AppRadio v-model="method" value="transfer" name="pay-method" card>
        <span class="payment__method"><AppIcon name="send" :size="20" />{{ t('checkout.methodTransfer') }}</span>
      </AppRadio>
    </div>

    <p class="payment__demo" role="note">
      <AppIcon name="alert" :size="18" />{{ t('checkout.demoCard') }}
    </p>

    <template v-if="method === 'card'">
      <div class="payment__grid">
        <FormField id="pay-holder" v-slot="{ id, invalid, describedby }" :label="t('checkout.cardHolder')" :error="errors.holder" required class="payment__full">
          <AppInput :id="id" v-model="values.holder" autocomplete="off" :invalid="invalid" :aria-describedby="describedby" @blur="touch('holder')" />
        </FormField>
        <FormField id="pay-number" v-slot="{ id, invalid, describedby }" :label="t('checkout.cardNumber')" :error="errors.number" required class="payment__full">
          <AppInput :id="id" v-model="values.number" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" :invalid="invalid" :aria-describedby="describedby" @blur="touch('number')">
            <template #suffix>
              <span v-if="brand" class="payment__brand">{{ brand.toUpperCase() }}</span>
              <AppIcon v-else name="credit-card" :size="18" />
            </template>
          </AppInput>
        </FormField>
        <FormField id="pay-expiry" v-slot="{ id, invalid, describedby }" :label="t('checkout.expiry')" :error="errors.expiry" required>
          <AppInput :id="id" v-model="values.expiry" inputmode="numeric" autocomplete="off" placeholder="AA/YY" :invalid="invalid" :aria-describedby="describedby" @blur="touch('expiry')" />
        </FormField>
        <FormField id="pay-cvv" v-slot="{ id, invalid, describedby }" :label="t('checkout.cvv')" :error="errors.cvv" required>
          <AppInput :id="id" v-model="values.cvv" type="password" inputmode="numeric" autocomplete="off" placeholder="•••" :invalid="invalid" :aria-describedby="describedby" @blur="touch('cvv')" />
        </FormField>
      </div>

      <fieldset class="payment__installments">
        <legend>{{ t('checkout.installments') }}</legend>
        <AppRadio
          v-for="row in installmentRows"
          :key="row.count"
          v-model="installmentsModel"
          :value="row.count"
          name="installments"
          card
        >
          <span class="payment__inst">
            <span>{{ row.count === 1 ? t('product.single') : t('product.nInstallments', { n: row.count }) }}</span>
            <span>{{ row.count > 1 ? `${row.count} x ${price(row.monthly)}` : price(row.monthly) }}</span>
          </span>
        </AppRadio>
      </fieldset>

      <AppCheckbox v-model="values.accept" :invalid="Boolean(errors.accept)">
        {{ t('checkout.acceptTerms') }}
        <NuxtLink to="/bilgi/on-bilgilendirme-formu" target="_blank" class="payment__link">({{ t('common.viewAll') }})</NuxtLink>
      </AppCheckbox>
      <p v-if="errors.accept" class="payment__error" role="alert">
        {{ t('validation.terms') }}
      </p>
    </template>

    <template v-else>
      <p class="payment__transfer">
        {{ t('checkout.transferInfo') }}
      </p>
      <AppCheckbox v-model="transferForm.values.accept" :invalid="Boolean(transferForm.errors.accept)">
        {{ t('checkout.acceptTerms') }}
      </AppCheckbox>
      <p v-if="transferForm.errors.accept" class="payment__error" role="alert">
        {{ t('validation.terms') }}
      </p>
    </template>
    </template>

    <AppButton type="submit" variant="primary" size="lg" block :loading="checkout.placing">
      <AppIcon name="lock" :size="18" />{{ checkout.placing ? t('checkout.processing') : `${t('checkout.placeOrder')} · ${price(total)}` }}
    </AppButton>
    <p class="payment__note">
      <AppIcon name="shield" :size="14" />{{ t('checkout.cardNotStored') }}
    </p>
  </form>
</template>

<style scoped>
.payment { display: flex; flex-direction: column; gap: 18px; }
.payment__methods { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.payment__method { display: inline-flex; align-items: center; gap: 8px; font-weight: 500; }

.payment__demo {
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: color-mix(in srgb, var(--warning) 12%, transparent);
  font-size: var(--fs-sm);
  color: var(--text-2);
}

.payment__demo :deep(svg) { flex-shrink: 0; color: var(--warning); }
.payment__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 16px; }
.payment__full { grid-column: 1 / -1; }
.payment__brand { font-size: var(--fs-xs); font-weight: 700; color: var(--brand-text); letter-spacing: 0.04em; }
.payment__installments { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; border: 0; }
.payment__installments legend { margin-bottom: 8px; font-size: var(--fs-sm); font-weight: 500; color: var(--text-2); }
.payment__inst { display: flex; justify-content: space-between; gap: 12px; width: 100%; font-size: var(--fs-base); }
.payment__link { color: var(--badge); }
.payment__error { margin-top: -10px; font-size: var(--fs-sm); color: var(--danger); }
.payment__transfer { padding: 14px; border-radius: var(--radius); background: var(--surface-2); font-size: var(--fs-base); color: var(--text-2); }
.payment__note { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: var(--fs-xs); color: var(--text-muted); }

@media (max-width: 600px) {
  .payment__methods, .payment__grid { grid-template-columns: 1fr; }
}
</style>
