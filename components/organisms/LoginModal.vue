<script setup lang="ts">
/** Organism: Giriş / üye ol modalı (hedef sitedeki "Üye Girişi" penceresi) */
const ui = useUiStore()
const { t } = useLocale()
type View = 'login' | 'register' | 'forgot'
const view = ref<View>('login')

const open = computed({
  get: () => ui.activeModal === 'login',
  set: (value: boolean) => {
    if (!value) ui.closeModal()
  },
})

watch(open, (isOpen) => {
  if (isOpen) view.value = ui.loginTab
}, { immediate: true })

const kicker = computed(() => (view.value === 'register' ? t('auth.registerTitle') : t('auth.loginTitle')))
</script>

<template>
  <ModalShell v-model:open="open" :size="view === 'register' ? 'lg' : 'md'" header-tone="soft" labelledby="login-modal-title">
    <template #header>
      <div class="login-modal__head">
        <p id="login-modal-title" class="login-modal__kicker">
          {{ kicker }}
        </p>
        <p class="login-modal__tagline">
          <strong>{{ t('auth.taglineStrong') }}</strong><br>{{ t('auth.tagline') }}
        </p>
      </div>
    </template>
    <LoginForm v-if="view === 'login'" id-prefix="modal-login" :redirect="ui.loginRedirect" @forgot="view = 'forgot'" @register="view = 'register'" />
    <RegisterForm v-else-if="view === 'register'" :redirect="ui.loginRedirect" @login="view = 'login'" />
    <ForgotPasswordForm v-else @back="view = 'login'" />
  </ModalShell>
</template>

<style scoped>
.login-modal__kicker { margin-bottom: 8px; font-size: var(--fs-lg); color: var(--text); }
.login-modal__tagline { font-size: 20px; line-height: 1.3; color: var(--brand-text); }
.login-modal__tagline strong { font-weight: 700; }
</style>
