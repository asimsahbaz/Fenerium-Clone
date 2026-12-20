<script setup lang="ts">
/** Organism: Üye ol formu — 2 sütunlu yerleşim (hedef sitedeki gibi), istemci tarafı doğrulama */
import type { GenderPreference, SelectOption, SportBranch } from '~/types'

const props = withDefaults(defineProps<{ redirect?: string | null }>(), { redirect: null })
const emit = defineEmits<{ success: [], login: [] }>()

const { t } = useLocale()
const { register } = useAuth()
const errorMessage = useErrorMessage()

const { values, errors, submitting, validate, touch } = useFormValidation(
  {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: null as string | null,
    birthDate: '',
    branch: null as string | null,
    password: '',
    passwordRepeat: '',
    acceptTerms: false,
    marketing: false,
  },
  {
    firstName: [rules.required(), rules.minLength(2), rules.maxLength(40)],
    lastName: [rules.required(), rules.minLength(2), rules.maxLength(40)],
    email: [rules.required(), rules.email()],
    phone: [rules.required(), rules.phone()],
    birthDate: [rules.pastDate()],
    password: [rules.required(), rules.password()],
    passwordRepeat: [rules.required(), rules.sameAs('password')],
    acceptTerms: [rules.accepted()],
  },
)

const serverError = ref('')

const genderOptions = computed<SelectOption<string>[]>(() => (['kadin', 'erkek', 'belirtmek-istemiyorum'] as const).map(g => ({ value: g, label: t(`auth.genders.${g}`) })))
const branchOptions = computed<SelectOption<string>[]>(() => (['futbol', 'basketbol', 'voleybol'] as const).map(b => ({ value: b, label: t(`auth.branches.${b}`) })))

const toGender = (v: string | null): GenderPreference | null => (v === 'kadin' || v === 'erkek' || v === 'belirtmek-istemiyorum' ? v : null)
const toBranch = (v: string | null): SportBranch | null => (v === 'futbol' || v === 'basketbol' || v === 'voleybol' ? v : null)

async function submit() {
  serverError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    await register({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      phone: values.phone,
      password: values.password,
      gender: toGender(values.gender),
      birthDate: values.birthDate || null,
      branch: toBranch(values.branch),
      acceptTerms: values.acceptTerms,
      marketingConsent: values.marketing,
    }, props.redirect)
    emit('success')
  }
  catch (error) {
    serverError.value = errorMessage(error)
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="register" novalidate @submit.prevent="submit">
    <p v-if="serverError" class="register__error" role="alert">
      <AppIcon name="circle-alert" :size="18" />{{ serverError }}
    </p>
    <div class="register__grid">
      <FormField id="reg-first" v-slot="{ id, invalid, describedby }" :label="t('auth.firstName')" :error="errors.firstName" required>
        <AppInput :id="id" v-model="values.firstName" autocomplete="given-name" :invalid="invalid" :aria-describedby="describedby" data-autofocus @blur="touch('firstName')" />
      </FormField>
      <FormField id="reg-last" v-slot="{ id, invalid, describedby }" :label="t('auth.lastName')" :error="errors.lastName" required>
        <AppInput :id="id" v-model="values.lastName" autocomplete="family-name" :invalid="invalid" :aria-describedby="describedby" @blur="touch('lastName')" />
      </FormField>
      <FormField id="reg-email" v-slot="{ id, invalid, describedby }" :label="t('auth.email')" :error="errors.email" required>
        <AppInput :id="id" v-model="values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedby" @blur="touch('email')" />
      </FormField>
      <FormField id="reg-phone" v-slot="{ id, invalid, describedby }" :label="t('auth.phone')" :error="errors.phone" required>
        <AppInput :id="id" v-model="values.phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="5XX XXX XX XX" :invalid="invalid" :aria-describedby="describedby" @blur="touch('phone')">
          <template #prefix>
            <span class="register__cc">+90</span>
          </template>
        </AppInput>
      </FormField>
      <FormField id="reg-gender" v-slot="{ id }" :label="`${t('auth.gender')} (${t('common.optional')})`">
        <AppSelect :id="id" v-model="values.gender" :options="genderOptions" :placeholder="t('common.select')" />
      </FormField>
      <FormField id="reg-birth" v-slot="{ id, invalid, describedby }" :label="`${t('auth.birthDate')} (${t('common.optional')})`" :error="errors.birthDate">
        <AppInput :id="id" v-model="values.birthDate" type="date" autocomplete="bday" :invalid="invalid" :aria-describedby="describedby" @blur="touch('birthDate')" />
      </FormField>
      <FormField id="reg-branch" v-slot="{ id }" :label="`${t('auth.branch')} (${t('common.optional')})`">
        <AppSelect :id="id" v-model="values.branch" :options="branchOptions" :placeholder="t('common.select')" />
      </FormField>
      <div class="register__spacer" aria-hidden="true" />
      <FormField id="reg-password" v-slot="{ id, invalid, describedby }" :label="t('auth.password')" :error="errors.password" :hint="t('validation.password')" required>
        <PasswordInput :id="id" v-model="values.password" autocomplete="new-password" :invalid="invalid" :aria-describedby="describedby" @blur="touch('password')" />
      </FormField>
      <FormField id="reg-password2" v-slot="{ id, invalid, describedby }" :label="t('auth.passwordRepeat')" :error="errors.passwordRepeat" required>
        <PasswordInput :id="id" v-model="values.passwordRepeat" autocomplete="new-password" :invalid="invalid" :aria-describedby="describedby" @blur="touch('passwordRepeat')" />
      </FormField>
    </div>

    <div class="register__consents">
      <AppCheckbox v-model="values.acceptTerms" :invalid="Boolean(errors.acceptTerms)" aria-describedby="reg-terms-error">
        {{ t('auth.terms') }}
        <NuxtLink to="/bilgi/uyelik-sozlesmesi" target="_blank" class="register__link">({{ t('common.viewAll') }})</NuxtLink>
      </AppCheckbox>
      <p v-if="errors.acceptTerms" id="reg-terms-error" class="register__consent-error" role="alert">
        {{ t(errors.acceptTerms.key) }}
      </p>
      <AppCheckbox v-model="values.marketing">
        {{ t('auth.marketing') }}
      </AppCheckbox>
    </div>

    <AppButton type="submit" variant="primary" size="lg" block uppercase :loading="submitting">
      {{ t('auth.submitRegister') }}
    </AppButton>
    <p class="register__switch">
      {{ t('auth.haveAccount') }}
      <button type="button" class="register__switch-btn" @click="emit('login')">
        {{ t('auth.loginNow') }}
      </button>
    </p>
  </form>
</template>

<style scoped>
.register { display: flex; flex-direction: column; gap: 20px; }
.register__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; }
.register__cc { font-size: var(--fs-base); color: var(--text-2); }
.register__consents { display: flex; flex-direction: column; gap: 12px; }
.register__consent-error { margin-top: -6px; font-size: var(--fs-sm); color: var(--danger); }
.register__link { color: var(--badge); }

.register__error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: color-mix(in srgb, var(--danger) 10%, transparent);
  font-size: var(--fs-sm);
  color: var(--danger);
}

.register__switch { text-align: center; font-size: var(--fs-sm); }
.register__switch-btn { padding: 0; border: 0; background: none; font-weight: 500; color: var(--badge); }

@media (max-width: 600px) {
  .register__grid { grid-template-columns: 1fr; }
  .register__spacer { display: none; }
}
</style>
