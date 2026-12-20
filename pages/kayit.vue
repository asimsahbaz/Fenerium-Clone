<script setup lang="ts">
/** Kayıt sayfası — CSR, auth şablonu, guest middleware */
definePageMeta({ layout: 'auth', middleware: 'guest' })

const route = useRoute()
const { t } = useLocale()
const redirect = computed(() => (typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/hesabim'))

useHead({ title: () => t('auth.registerTitle'), meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <AuthCard :kicker="t('auth.registerTitle')">
    <RegisterForm :redirect="redirect" @login="navigateTo({ path: '/giris', query: route.query })" />
  </AuthCard>
</template>
