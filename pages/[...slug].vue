<script setup lang="ts">
/**
 * 404 sayfası — eşleşmeyen tüm yolları yakalar (catch-all dinamik rota).
 * SSR'da HTTP durum kodunu 404 yapar; arama motorlarına "noindex" bildirir.
 */
const { t } = useLocale()

if (import.meta.server) {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, 404, 'Page Not Found')
}

useHead({
  title: () => t('errorPage.notFoundTitle'),
  meta: [{ name: 'robots', content: 'noindex' }],
})
</script>

<template>
  <div class="container">
    <ErrorView :status-code="404" @home="navigateTo('/')" />
  </div>
</template>
