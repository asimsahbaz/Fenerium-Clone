<script setup lang="ts">
/**
 * Organism: Masaüstü ana menü + açılır mega menü.
 * Panel CSS :hover / :focus-within ile açılır (JS gerektirmez, SSR uyumlu, klavyeyle gezilebilir).
 */
const { t, tp } = useLocale()
const route = useRoute()

// Bir bağlantıya tıklanınca paneli fare çıkana kadar gizle
const suppressed = ref<string | null>(null)
watch(() => route.fullPath, () => {
  if (import.meta.client && document.activeElement instanceof HTMLElement) document.activeElement.blur()
})
</script>

<template>
  <nav class="mega" :aria-label="t('a11y.mainNav')">
    <ul class="mega__list container">
      <li class="mega__item mega__item--icon">
        <NuxtLink to="/marka/arena-pro" class="mega__icon-link" :title="t('header.techBrand')" :aria-label="t('header.techBrand')">
          <svg viewBox="0 0 32 20" width="28" height="18" aria-hidden="true"><path d="M2 18 L11 2 L15 2 L6 18 Z M12 18 L21 2 L25 2 L16 18 Z M22 18 L27 9 L31 9 L26 18 Z" fill="currentColor" /></svg>
        </NuxtLink>
      </li>
      <li class="mega__item mega__item--icon">
        <NuxtLink to="/kategori/erkek/futbol/forma" class="mega__icon-link" :title="t('header.newSeason')" :aria-label="t('header.newSeason')">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="m12 7 4 3-1.5 4.5h-5L8 10z" /><path d="M12 2v5M16 10l5-1M14.5 14.5l3 4.5M9.5 14.5l-3 4.5M8 10 3 9" /></svg>
        </NuxtLink>
      </li>
      <li
        v-for="item in MAIN_NAV"
        :key="item.id"
        class="mega__item"
        :class="{ 'has-panel': item.groups.length > 0, 'is-suppressed': suppressed === item.id }"
        @mouseleave="suppressed = null"
      >
        <NuxtLink
          :to="item.to"
          class="mega__link"
          :class="{ 'mega__link--highlight': item.highlight }"
          :aria-haspopup="item.groups.length ? 'true' : undefined"
          @click="suppressed = item.id"
        >
          <span>{{ tp(item.label) }}</span>
        </NuxtLink>
        <div v-if="item.groups.length" class="mega__panel">
          <div class="container mega__panel-inner">
            <div v-for="group in item.groups" :key="group.title" class="mega__group">
              <NuxtLink :to="group.to" class="mega__group-title" @click="suppressed = item.id">
                {{ tp(group.title) }}
              </NuxtLink>
              <ul>
                <li v-for="link in group.links" :key="link.to">
                  <NuxtLink :to="link.to" class="mega__sublink" @click="suppressed = item.id">
                    {{ tp(link.label) }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
            <NuxtLink v-if="item.image" :to="item.to" class="mega__promo" @click="suppressed = item.id">
              <img :src="item.image" alt="" width="640" height="200" loading="lazy">
              <span>{{ tp(item.label) }} →</span>
            </NuxtLink>
          </div>
        </div>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.mega {
  position: relative;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.mega__list { display: flex; align-items: center; justify-content: center; gap: 4px; }
.mega__item { position: static; }
.mega__icon-link { display: grid; place-items: center; width: 44px; height: 56px; color: var(--brand-text); }

.mega__link {
  position: relative;
  display: flex;
  align-items: center;
  height: 56px;
  padding: 12px 4px;
  font-size: var(--fs-md);
  font-weight: 600;
  color: var(--brand-text);
}

.mega__link > span { padding: 4px 8px; border-radius: 2px; }
.mega__link--highlight > span { background: var(--c-yellow); color: var(--c-navy); }
.mega__link:hover > span { text-decoration: underline; text-underline-offset: 4px; }

.has-panel > .mega__link::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -1px;
  width: 0;
  height: 0;
  border: 8px solid transparent;
  border-bottom-color: var(--c-navy);
  transform: translateX(-50%);
  opacity: 0;
}

.mega__panel {
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  z-index: var(--z-dropdown);
  visibility: hidden;
  opacity: 0;
  background: var(--surface);
  border-top: 1px solid var(--border);
  box-shadow: var(--shadow-md);
  transition: opacity 0.15s, visibility 0.15s;
}

.has-panel:hover:not(.is-suppressed) > .mega__panel,
.has-panel:focus-within:not(.is-suppressed) > .mega__panel { visibility: visible; opacity: 1; }
.has-panel:hover:not(.is-suppressed) > .mega__link::after,
.has-panel:focus-within:not(.is-suppressed) > .mega__link::after { opacity: 1; }

.mega__panel-inner { display: flex; gap: 48px; padding-block: 32px 36px; }
.mega__group { min-width: 140px; }
.mega__group-title { display: block; margin-bottom: 14px; font-size: 15px; font-weight: 500; color: var(--brand-text); }
.mega__group ul { display: flex; flex-direction: column; gap: 12px; }
.mega__sublink { font-size: 13px; color: var(--text); }
.mega__sublink:hover { color: var(--brand-text); text-decoration: underline; }

.mega__promo {
  position: relative;
  display: block;
  width: 320px;
  margin-left: auto;
  border-radius: var(--radius);
  overflow: hidden;
}

.mega__promo img { width: 100%; height: 100px; object-fit: cover; }
.mega__promo span { position: absolute; right: 16px; bottom: 12px; font-weight: 700; color: var(--c-navy); }

@media (max-width: 1279px) {
  .mega__link { font-size: 15px; }
  .mega__promo { display: none; }
}
</style>
