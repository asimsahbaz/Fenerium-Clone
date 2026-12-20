<script setup lang="ts">
/**
 * Bilgilendirme alt sayfaları — dinamik rota, SSG.
 * Önceden render edilen yollar nuxt.config.ts → staticPages listesindedir; bilinmeyen slug 404 döner.
 */
definePageMeta({ layout: 'info' })
const route = useRoute()
const page = useInfoPage(String(route.params.slug))
</script>

<template>
  <InfoArticle :page="page" />
</template>
