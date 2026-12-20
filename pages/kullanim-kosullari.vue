<script setup lang="ts">
/** Bilgilendirme sayfası — SSG (build sırasında önceden render edilir), info şablonu */
definePageMeta({ layout: 'info' })
const page = useInfoPage('kullanim-kosullari')
</script>

<template>
  <InfoArticle :page="page" />
</template>
