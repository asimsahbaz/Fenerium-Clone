<!--
  Template (Atomic Design): Varsayılan sayfa iskeleti — duyuru çubuğu + header + içerik + footer.
  Veri çekmez; yalnızca yerleşim ve slot sağlar.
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
    <main id="main-content" class="layout__main" tabindex="-1">
      <slot />
    </main>
    <SiteFooterLazy />
  </div>
</template>

<style scoped>
.layout { display: flex; flex-direction: column; min-height: 100vh; }
.layout__main { flex: 1; outline: none; }
</style>
