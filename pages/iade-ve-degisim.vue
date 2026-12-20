<script setup lang="ts">
/** Bilgilendirme sayfası — SSG (build sırasında önceden render edilir), info şablonu */
definePageMeta({ layout: 'info' })
const page = useInfoPage('iade-ve-degisim')
</script>

<template>
  <InfoArticle :page="page" />
</template>
