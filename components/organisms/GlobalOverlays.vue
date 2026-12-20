<script setup lang="ts">
/**
 * Organism: Uygulama genelindeki pencereler (mini sepet, mobil menü, arama, giriş, hızlı bakış, beden tablosu,
 * bildirimler, çerez bildirimi). Kapalı başladıkları için yalnızca istemcide render edilir.
 * app.vue ve error.vue tarafından ortak kullanılır.
 */
</script>

<template>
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
