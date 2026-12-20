<script setup lang="ts">
/** Organism: Şifre sıfırlama formu (Firebase: sendPasswordResetEmail) */
const emit = defineEmits<{ back: [] }>()
const { t } = useLocale()
const auth = useAuthStore()
const errorMessage = useErrorMessage()

const { values, errors, submitting, validate, touch } = useFormValidation({ email: '' }, { email: [rules.required(), rules.email()] })
const sent = ref(false)
const serverError = ref('')

async function submit() {
  serverError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    await auth.resetPassword(values.email)
    sent.value = true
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
  <form class="forgot" novalidate @submit.prevent="submit">
    <h3 class="forgot__title">
      {{ t('auth.resetTitle') }}
    </h3>
    <template v-if="!sent">
      <p class="forgot__info">
        {{ t('auth.resetInfo') }}
      </p>
      <p v-if="serverError" class="forgot__error" role="alert">
        {{ serverError }}
      </p>
      <FormField v-slot="{ id, invalid, describedby }" id="forgot-email" :label="t('auth.email')" :error="errors.email" required>
        <AppInput :id="id" v-model="values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedby" size="lg" data-autofocus @blur="touch('email')" />
      </FormField>
      <AppButton type="submit" variant="primary" size="lg" block :loading="submitting">
        {{ t('auth.sendReset') }}
      </AppButton>
    </template>
    <div v-else class="forgot__sent" role="status">
      <AppIcon name="circle-check" :size="28" />
      <p>{{ t('auth.resetSent') }}</p>
    </div>
    <button type="button" class="forgot__back" @click="emit('back')">
      <AppIcon name="arrow-left" :size="16" />{{ t('auth.backToLogin') }}
    </button>
  </form>
</template>

<style scoped>
.forgot { display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 440px; margin-inline: auto; }
.forgot__title { font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }
.forgot__info { font-size: var(--fs-base); color: var(--text-muted); }
.forgot__error { font-size: var(--fs-sm); color: var(--danger); }
.forgot__sent { display: flex; align-items: center; gap: 12px; padding: 16px; border-radius: var(--radius); background: color-mix(in srgb, var(--success) 10%, transparent); color: var(--success); font-size: var(--fs-base); }
.forgot__back { display: inline-flex; align-items: center; gap: 6px; align-self: center; padding: 0; border: 0; background: none; font-size: var(--fs-sm); color: var(--text-2); }
</style>
