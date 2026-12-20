<script setup lang="ts">
/** Giriş sayfası — CSR, auth şablonu, guest middleware (girişliyse hesaba yönlendirir) */
definePageMeta({ layout: 'auth', middleware: 'guest' })

const route = useRoute()
const { t } = useLocale()
const redirect = computed(() => (typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/hesabim'))
const withRedirect = (path: string) => ({ path, query: route.query.redirect ? { redirect: route.query.redirect } : {} })

useHead({ title: () => t('auth.loginTitle'), meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <AuthCard :kicker="t('auth.loginTitle')">
    <LoginForm :redirect="redirect" @register="navigateTo(withRedirect('/kayit'))" @forgot="navigateTo('/sifremi-unuttum')" />
  </AuthCard>
</template>
