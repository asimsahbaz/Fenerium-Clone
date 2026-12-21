<script setup lang="ts">
/** Organism: Bilgilendirme sayfaları sol menüsü */
const route = useRoute()
const { t, tp } = useLocale()
</script>

<template>
  <nav class="info-nav" :aria-label="t('footer.infoPages')">
    <ul>
      <li v-for="link in INFO_PAGES" :key="link.to">
        <NuxtLink :to="link.to" class="info-nav__link" :class="{ 'is-active': route.path === link.to }" :aria-current="route.path === link.to ? 'page' : undefined">
          {{ tp(link.label) }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.info-nav { align-self: start; }

.info-nav__link {
  display: block;
  padding: 18px 16px;
  border-bottom: 1px solid var(--border);
  font-size: var(--fs-sm);
  color: var(--text);
}

.info-nav__link:hover { color: var(--brand-text); }
.info-nav__link.is-active { color: var(--brand-text); font-weight: 500; background: var(--surface-2); }
</style>
