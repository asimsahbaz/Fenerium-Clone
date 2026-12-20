<script setup lang="ts">
/**
 * Hesabım (üst rota) — CSR, account şablonu, auth middleware.
 * İç içe alt rotalar: /hesabim, /hesabim/siparislerim, /hesabim/siparislerim/[id],
 * /hesabim/adreslerim, /hesabim/favorilerim, /hesabim/yorumlarim
 * Not: sayfa geçiş animasyonu için şablonda tek kök eleman (div) bulunmalıdır.
 */
definePageMeta({ layout: 'account', middleware: 'auth' })
const { t } = useLocale()
useHead({ titleTemplate: `%s | ${t('account.title')} | Tribün Store`, meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="account-page">
    <NuxtPage />
  </div>
</template>
