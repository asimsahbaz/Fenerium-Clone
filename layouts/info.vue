<!--
  Template: Bilgilendirme sayfaları — site iskeleti + sol bağlantı listesi (hedef sitedeki statik sayfa yerleşimi).
-->
<script setup lang="ts">
import { hydrateOnVisible } from 'vue'

const { t } = useLocale()
const SiteFooterLazy = defineLocaleLazy('components/organisms/SiteFooter.vue', () => import('~/components/organisms/SiteFooter.vue'), hydrateOnVisible())
</script>

<template>
  <div class="layout">
    <a href="#main-content" class="skip-link">{{ t('a11y.skip') }}</a>
    <AnnouncementBar />
    <SiteHeader />
    <div class="container info-layout">
      <InfoSidebar class="info-layout__aside" />
      <main id="main-content" class="info-layout__main" tabindex="-1">
        <slot />
      </main>
    </div>
    <SiteFooterLazy />
  </div>
</template>

<style scoped>
.layout { display: flex; flex-direction: column; min-height: 100vh; }

.info-layout {
  flex: 1;
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 72px;
  padding-block: 56px 24px;
}

.info-layout__main { min-width: 0; outline: none; }

@media (max-width: 1023px) {
  .info-layout { grid-template-columns: 1fr; gap: 24px; padding-top: 24px; }
  .info-layout__aside { order: 2; }
}
</style>
