<!--
  Template: Hesabım alanı — site iskeleti + sol yan menü (AccountSidebar) + içerik.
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
    <div class="container account-layout">
      <AccountSidebar class="account-layout__aside" />
      <main id="main-content" class="account-layout__main" tabindex="-1">
        <slot />
      </main>
    </div>
    <SiteFooterLazy />
  </div>
</template>

<style scoped>
.layout { display: flex; flex-direction: column; min-height: 100vh; }

.account-layout {
  flex: 1;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 40px;
  padding-block: 32px 24px;
}

.account-layout__main { min-width: 0; outline: none; }

@media (max-width: 1023px) {
  .account-layout { grid-template-columns: 1fr; gap: 20px; }
}
</style>
