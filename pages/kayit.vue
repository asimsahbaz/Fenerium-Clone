<script setup lang="ts">
/** Kayıt sayfası — CSR, auth şablonu, guest middleware */
definePageMeta({ layout: 'auth', middleware: 'guest' })

const route = useRoute()
const { t } = useLocale()
const redirect = computed(() => safeRedirect(route.query.redirect))

useHead({ title: () => t('auth.registerTitle'), meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <AuthCard :kicker="t('auth.registerTitle')">
    <RegisterForm :redirect="redirect" @login="navigateTo({ path: '/giris', query: route.query })" />
  </AuthCard>
</template>
