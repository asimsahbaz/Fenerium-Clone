<script setup lang="ts">
/** Organism: Profil bilgileri formu (Firestore "users/{uid}") */
import type { GenderPreference, SelectOption, SportBranch } from '~/types'

const { t } = useLocale()
const auth = useAuthStore()
const toast = useToast()
const errorMessage = useErrorMessage()

const initial = () => ({
  firstName: auth.profile?.firstName ?? auth.user?.displayName.split(' ')[0] ?? '',
  lastName: auth.profile?.lastName ?? auth.user?.displayName.split(' ').slice(1).join(' ') ?? '',
  phone: auth.profile?.phone ?? '',
  birthDate: auth.profile?.birthDate ?? '',
  gender: (auth.profile?.gender ?? null) as string | null,
  branch: (auth.profile?.branch ?? null) as string | null,
  newsletter: auth.profile?.newsletter ?? false,
})

const { values, errors, submitting, validate, touch, reset } = useFormValidation(initial(), {
  firstName: [rules.required(), rules.minLength(2), rules.maxLength(40)],
  lastName: [rules.required(), rules.minLength(2), rules.maxLength(40)],
  phone: [rules.phone()],
  birthDate: [rules.pastDate()],
})

watch(() => auth.profile, () => reset(initial()))

const genderOptions = computed<SelectOption<string>[]>(() => (['kadin', 'erkek', 'belirtmek-istemiyorum'] as const).map(g => ({ value: g, label: t(`auth.genders.${g}`) })))
const branchOptions = computed<SelectOption<string>[]>(() => (['futbol', 'basketbol', 'voleybol'] as const).map(b => ({ value: b, label: t(`auth.branches.${b}`) })))
const toGender = (v: string | null): GenderPreference | null => (v === 'kadin' || v === 'erkek' || v === 'belirtmek-istemiyorum' ? v : null)
const toBranch = (v: string | null): SportBranch | null => (v === 'futbol' || v === 'basketbol' || v === 'voleybol' ? v : null)

async function submit() {
  if (!validate()) return
  submitting.value = true
  try {
    await auth.updateProfile({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      phone: values.phone.replace(/\D/g, ''),
      birthDate: values.birthDate || null,
      gender: toGender(values.gender),
      branch: toBranch(values.branch),
      newsletter: values.newsletter,
    })
    toast.success(t('account.profile.saved'))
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
  <form class="profile-form" novalidate @submit.prevent="submit">
    <FormField v-slot="{ id, invalid, describedby }" id="pf-first" :label="t('auth.firstName')" :error="errors.firstName" required>
      <AppInput :id="id" v-model="values.firstName" autocomplete="given-name" :invalid="invalid" :aria-describedby="describedby" @blur="touch('firstName')" />
    </FormField>
    <FormField v-slot="{ id, invalid, describedby }" id="pf-last" :label="t('auth.lastName')" :error="errors.lastName" required>
      <AppInput :id="id" v-model="values.lastName" autocomplete="family-name" :invalid="invalid" :aria-describedby="describedby" @blur="touch('lastName')" />
    </FormField>
    <FormField v-slot="{ id }" id="pf-email" :label="t('auth.email')" :hint="t('account.profile.emailReadonly')">
      <AppInput :id="id" :model-value="auth.user?.email ?? ''" type="email" readonly disabled />
    </FormField>
    <FormField v-slot="{ id, invalid, describedby }" id="pf-phone" :label="t('auth.phone')" :error="errors.phone">
      <AppInput :id="id" v-model="values.phone" type="tel" inputmode="tel" :invalid="invalid" :aria-describedby="describedby" @blur="touch('phone')" />
    </FormField>
    <FormField v-slot="{ id, invalid, describedby }" id="pf-birth" :label="t('auth.birthDate')" :error="errors.birthDate">
      <AppInput :id="id" v-model="values.birthDate" type="date" :invalid="invalid" :aria-describedby="describedby" @blur="touch('birthDate')" />
    </FormField>
    <FormField v-slot="{ id }" id="pf-gender" :label="t('auth.gender')">
      <AppSelect :id="id" v-model="values.gender" :options="genderOptions" :placeholder="t('common.select')" />
    </FormField>
    <FormField v-slot="{ id }" id="pf-branch" :label="t('auth.branch')">
      <AppSelect :id="id" v-model="values.branch" :options="branchOptions" :placeholder="t('common.select')" />
    </FormField>
    <div class="profile-form__switch">
      <AppSwitch v-model="values.newsletter" :label="t('account.profile.newsletter')" />
    </div>
    <div class="profile-form__actions">
      <AppButton type="submit" variant="primary" :loading="submitting">
        {{ t('common.save') }}
      </AppButton>
    </div>
  </form>
</template>

<style scoped>
.profile-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; }
.profile-form__switch { display: flex; align-items: flex-end; padding-bottom: 10px; }
.profile-form__actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; }

@media (max-width: 600px) {
  .profile-form { grid-template-columns: 1fr; }
}
</style>
