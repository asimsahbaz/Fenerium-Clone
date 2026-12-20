<script setup lang="ts">
/**
 * Organism: Adres ekle / düzenle penceresi (ödeme adımı ve Adreslerim sayfasında ortak).
 * Kaydetme account store üzerinden Firestore "addresses" koleksiyonuna yazılır.
 */
import type { Address, SelectOption } from '~/types'

const open = defineModel<boolean>('open', { required: true })
const props = withDefaults(defineProps<{ address?: Address | null }>(), { address: null })
const emit = defineEmits<{ saved: [address: Address] }>()

const { t } = useLocale()
const account = useAccountStore()
const auth = useAuthStore()
const toast = useToast()
const errorMessage = useErrorMessage()

const empty = () => ({
  title: '',
  firstName: auth.profile?.firstName ?? '',
  lastName: auth.profile?.lastName ?? '',
  phone: auth.profile?.phone ?? '',
  city: null as string | null,
  district: '',
  neighborhood: '',
  line: '',
  postalCode: '',
  isDefault: false,
})

const { values, errors, submitting, validate, touch, reset } = useFormValidation(empty(), {
  title: [rules.required(), rules.maxLength(30)],
  firstName: [rules.required(), rules.minLength(2)],
  lastName: [rules.required(), rules.minLength(2)],
  phone: [rules.required(), rules.phone()],
  city: [rules.required()],
  district: [rules.required()],
  neighborhood: [rules.required()],
  line: [rules.required(), rules.minLength(10), rules.maxLength(200)],
  postalCode: [rules.postalCode()],
})

const cityOptions = computed<SelectOption<string>[]>(() => CITIES.map(c => ({ value: c, label: c })))

watch(open, (isOpen) => {
  if (!isOpen) return
  if (props.address) {
    const { id: _i, userId: _u, createdAt: _c, ...rest } = props.address
    reset(rest)
  }
  else reset(empty())
})

async function submit() {
  if (!validate()) return
  submitting.value = true
  try {
    const saved = await account.saveAddress({
      title: values.title.trim(),
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      phone: values.phone.replace(/\D/g, '').replace(/^90/, '').replace(/^0/, ''),
      city: values.city ?? '',
      district: values.district.trim(),
      neighborhood: values.neighborhood.trim(),
      line: values.line.trim(),
      postalCode: values.postalCode.trim(),
      isDefault: values.isDefault,
    }, props.address?.id)
    toast.success(t('account.addresses.saved'))
    emit('saved', saved)
    open.value = false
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
  <ModalShell v-model:open="open" size="lg" :title="address ? t('address.modalEdit') : t('address.modalAdd')">
    <form class="address-form" novalidate @submit.prevent="submit">
      <FormField v-slot="{ id, invalid, describedby }" id="ad-title" :label="t('address.title')" :error="errors.title" required class="address-form__full">
        <AppInput :id="id" v-model="values.title" maxlength="30" :invalid="invalid" :aria-describedby="describedby" data-autofocus @blur="touch('title')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="ad-first" :label="t('address.firstName')" :error="errors.firstName" required>
        <AppInput :id="id" v-model="values.firstName" autocomplete="given-name" :invalid="invalid" :aria-describedby="describedby" @blur="touch('firstName')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="ad-last" :label="t('address.lastName')" :error="errors.lastName" required>
        <AppInput :id="id" v-model="values.lastName" autocomplete="family-name" :invalid="invalid" :aria-describedby="describedby" @blur="touch('lastName')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="ad-phone" :label="t('address.phone')" :error="errors.phone" required>
        <AppInput :id="id" v-model="values.phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="5XX XXX XX XX" :invalid="invalid" :aria-describedby="describedby" @blur="touch('phone')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="ad-city" :label="t('address.city')" :error="errors.city" required>
        <AppSelect :id="id" v-model="values.city" :options="cityOptions" :placeholder="t('common.select')" :invalid="invalid" :aria-describedby="describedby" @blur="touch('city')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="ad-district" :label="t('address.district')" :error="errors.district" required>
        <AppInput :id="id" v-model="values.district" :invalid="invalid" :aria-describedby="describedby" @blur="touch('district')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="ad-neigh" :label="t('address.neighborhood')" :error="errors.neighborhood" required>
        <AppInput :id="id" v-model="values.neighborhood" :invalid="invalid" :aria-describedby="describedby" @blur="touch('neighborhood')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="ad-line" :label="t('address.line')" :error="errors.line" required class="address-form__full">
        <AppTextarea :id="id" v-model="values.line" :rows="3" :maxlength="200" :invalid="invalid" :aria-describedby="describedby" @blur="touch('line')" />
      </FormField>
      <FormField v-slot="{ id, invalid, describedby }" id="ad-postal" :label="`${t('address.postalCode')} (${t('common.optional')})`" :error="errors.postalCode">
        <AppInput :id="id" v-model="values.postalCode" inputmode="numeric" maxlength="5" autocomplete="postal-code" :invalid="invalid" :aria-describedby="describedby" @blur="touch('postalCode')" />
      </FormField>
      <div class="address-form__default">
        <AppCheckbox v-model="values.isDefault">
          {{ t('address.isDefault') }}
        </AppCheckbox>
      </div>
      <div class="address-form__actions">
        <AppButton variant="light" @click="open = false">
          {{ t('common.cancel') }}
        </AppButton>
        <AppButton type="submit" variant="primary" :loading="submitting">
          {{ t('common.save') }}
        </AppButton>
      </div>
    </form>
  </ModalShell>
</template>

<style scoped>
.address-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 18px; }
.address-form__full { grid-column: 1 / -1; }
.address-form__default { display: flex; align-items: flex-end; padding-bottom: 10px; }
.address-form__actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; gap: 10px; padding-top: 8px; }

@media (max-width: 600px) {
  .address-form { grid-template-columns: 1fr; }
}
</style>
