<script setup lang="ts">
/**
 * Organism: Uygulama genelindeki pencereler (mini sepet, mobil menü, arama, giriş, hızlı bakış, beden tablosu,
 * bildirimler, çerez bildirimi). app.vue ve error.vue tarafından ortak kullanılır.
 *
 * Performans: pencerelerin kodu ilk açıldıklarında yüklenir (Lazy* bileşenler = ayrı JS parçası).
 * Böylece ilk sayfa yüklemesinde indirilen ve çalıştırılan JavaScript azalır (Lighthouse TBT/LCP).
 */
const ui = useUiStore()

const loaded = reactive({ miniCart: false, mobileMenu: false, search: false, login: false, quickView: false, sizeGuide: false })

watchEffect(() => {
  if (ui.activeDrawer === 'miniCart') loaded.miniCart = true
  if (ui.activeDrawer === 'mobileMenu') loaded.mobileMenu = true
  if (ui.activeModal === 'search') loaded.search = true
  if (ui.activeModal === 'login') loaded.login = true
  if (ui.activeModal === 'quickView') loaded.quickView = true
  if (ui.activeModal === 'sizeGuide') loaded.sizeGuide = true
})

// Sayfa değişince açık çekmece kapanır (ör. bildirimdeki "Sepete Git" bağlantısı)
const route = useRoute()
watch(() => route.path, () => ui.closeDrawer())
</script>

<template>
  <ClientOnly>
    <LazyMobileMenu v-if="loaded.mobileMenu" />
    <LazyMiniCart v-if="loaded.miniCart" />
    <LazySearchOverlay v-if="loaded.search" />
    <LazyLoginModal v-if="loaded.login" />
    <LazyQuickViewModal v-if="loaded.quickView" />
    <LazySizeGuideModal v-if="loaded.sizeGuide" />
    <ToastContainer />
    <LazyCookieBanner />
  </ClientOnly>
</template>
