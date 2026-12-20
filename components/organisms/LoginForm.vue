<script setup lang="ts">
/** Organism: Giriş formu (modal ve /giris sayfasında ortak) — istemci doğrulaması + Firebase/yerel auth */
import { DEMO_USER } from '~/services/seed'

const props = withDefaults(defineProps<{ redirect?: string | null, idPrefix?: string }>(), { redirect: null, idPrefix: 'login' })
const emit = defineEmits<{ success: [], forgot: [], register: [] }>()

const { t } = useLocale()
const { login, mode } = useAuth()
const errorMessage = useErrorMessage()

const { values, errors, submitting, validate, touch } = useFormValidation(
  { email: '', password: '', remember: true },
  { email: [rules.required(), rules.email()], password: [rules.required()] },
)
const serverError = ref('')

async function submit() {
  serverError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    await login({ email: values.email, password: values.password, remember: values.remember }, props.redirect)
    emit('success')
  }
  catch (error) {
    serverError.value = errorMessage(error)
  }
  finally {
    submitting.value = false
  }
}

function fillDemo() {
  values.email = DEMO_USER.email
  values.password = DEMO_USER.password
}
</script>

<template>
  <form class="auth-form" novalidate @submit.prevent="submit">
    <div v-if="mode === 'local'" class="auth-form__demo">
      <AppIcon name="info" :size="18" />
      <div>
        <p>{{ t('auth.demoMode') }}</p>
        <p>{{ t('auth.demoAccount', { email: DEMO_USER.email, password: DEMO_USER.password }) }}</p>
        <button type="button" class="auth-form__demo-btn" @click="fillDemo">
          {{ t('auth.fillDemo') }}
        </button>
      </div>
    </div>

    <p v-if="serverError" class="auth-form__error" role="alert">
      <AppIcon name="circle-alert" :size="18" />{{ serverError }}
    </p>

    <FormField v-slot="{ id, invalid, describedby }" :id="`${idPrefix}-email`" :label="t('auth.email')" :error="errors.email" hide-label required>
      <AppInput
        :id="id"
        v-model="values.email"
        type="email"
        autocomplete="email"
        :placeholder="t('auth.email')"
        :invalid="invalid"
        :aria-describedby="describedby"
        size="lg"
        data-autofocus
        @blur="touch('email')"
      >
        <template #suffix>
          <AppIcon name="user" :size="18" />
        </template>
      </AppInput>
    </FormField>

    <FormField v-slot="{ id, invalid, describedby }" :id="`${idPrefix}-password`" :label="t('auth.password')" :error="errors.password" hide-label required>
      <PasswordInput
        :id="id"
        v-model="values.password"
        :placeholder="t('auth.password')"
        :invalid="invalid"
        :aria-describedby="describedby"
        size="lg"
        @blur="touch('password')"
      />
    </FormField>

    <div class="auth-form__row">
      <AppCheckbox v-model="values.remember">
        {{ t('auth.remember') }}
      </AppCheckbox>
      <button type="button" class="auth-form__link" @click="emit('forgot')">
        {{ t('auth.forgot') }}
      </button>
    </div>

    <AppButton type="submit" variant="primary" size="lg" block uppercase :loading="submitting">
      {{ t('auth.submitLogin') }}
    </AppButton>

    <p class="auth-form__switch">
      {{ t('auth.notMember') }}
      <button type="button" class="auth-form__link auth-form__link--strong" @click="emit('register')">
        {{ t('auth.joinNow') }}
      </button>
    </p>
  </form>
</template>

<style scoped>
.auth-form { display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 440px; margin-inline: auto; }

.auth-form__demo {
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: var(--surface-2);
  font-size: var(--fs-sm);
  color: var(--text-2);
}

.auth-form__demo :deep(svg) { margin-top: 2px; color: var(--badge); }
.auth-form__demo-btn { margin-top: 6px; padding: 0; border: 0; background: none; font-size: var(--fs-sm); font-weight: 500; color: var(--brand-text); text-decoration: underline; }

.auth-form__error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: color-mix(in srgb, var(--danger) 10%, transparent);
  font-size: var(--fs-sm);
  color: var(--danger);
}

.auth-form__row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.auth-form__link { padding: 0; border: 0; background: none; font-size: var(--fs-sm); color: var(--text-2); text-decoration: underline; }
.auth-form__link--strong { font-weight: 500; color: var(--badge); text-decoration: none; }
.auth-form__switch { padding-top: 16px; border-top: 1px solid var(--border-soft); text-align: center; font-size: var(--fs-sm); }
</style>
