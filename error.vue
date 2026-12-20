<script setup lang="ts">
/**
 * Genel hata sayfası (Nuxt error.vue). Yakalanmayan hatalarda ve createError({ fatal: true }) ile gösterilir.
 * 404 için ayrı görünüm, diğer kodlar için "tekrar dene" seçeneği sunulur.
 */
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t, locale } = useLocale()

const statusCode = computed(() => props.error.statusCode || 500)

useHead({
  htmlAttrs: { lang: () => locale.value },
  title: () => (statusCode.value === 404 ? t('errorPage.notFoundTitle') : t('errorPage.generic')),
  meta: [{ name: 'robots', content: 'noindex' }],
  script: [{ innerHTML: THEME_INIT_SCRIPT, tagPosition: 'head' }],
})

function goHome() {
  clearError({ redirect: '/' })
}

function retry() {
  if (import.meta.client) window.location.reload()
}
</script>

<template>
  <NuxtLayout name="default">
    <ErrorView :status-code="statusCode" @home="goHome" @retry="retry" />
  </NuxtLayout>
  <GlobalOverlays />
</template>
