<script setup lang="ts">
const { locale } = useLocale()

useHead({
  htmlAttrs: { lang: () => locale.value },
  // Tema sınıfını boyamadan önce uygula (FOUC önleme); içerik değil, yalnızca <html> sınıfı değişir.
  script: [{ innerHTML: THEME_INIT_SCRIPT, tagPosition: 'head' }],
})
</script>

<template>
  <NuxtLoadingIndicator color="#ffed00" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <!-- Global pencereler: yalnızca istemcide (kapalı başladıkları için SSR çıktısı gerekmez) -->
  <ClientOnly>
    <MobileMenu />
    <MiniCart />
    <SearchOverlay />
    <LoginModal />
    <QuickViewModal />
    <SizeGuideModal />
    <ToastContainer />
    <CookieBanner />
  </ClientOnly>
</template>
