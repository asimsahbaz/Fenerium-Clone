<script setup lang="ts">
/** Şifre sıfırlama — CSR, auth şablonu, guest middleware */
definePageMeta({ layout: 'auth', middleware: 'guest' })
const { t } = useLocale()
useHead({ title: () => t('auth.resetTitle'), meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <AuthCard :kicker="t('auth.loginTitle')">
    <ForgotPasswordForm @back="navigateTo('/giris')" />
  </AuthCard>
</template>
