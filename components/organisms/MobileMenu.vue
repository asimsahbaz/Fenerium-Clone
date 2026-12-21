<script setup lang="ts">
/** Organism: Mobil menü çekmecesi — giriş/üye ol şeridi, görselli kategori kartları, hızlı bağlantılar */
const ui = useUiStore()
const auth = useAuthStore()
const { t, locale, setLocale, tp } = useLocale()

const open = computed({
  get: () => ui.activeDrawer === 'mobileMenu',
  set: (value: boolean) => {
    if (!value) ui.closeDrawer()
  },
})

const route = useRoute()
watch(() => route.fullPath, () => ui.closeDrawer())

const tiles = computed(() => MAIN_NAV.filter(i => i.image))
const plainLinks = computed(() => MAIN_NAV.filter(i => !i.image))
</script>

<template>
  <DrawerShell v-model:open="open" side="left" width="min(440px, 100vw)" :body-padding="false">
    <template #header>
      <NuxtLink to="/" class="mobile-menu__logo" @click="ui.closeDrawer()">
        <AppLogo />
      </NuxtLink>
    </template>

    <div class="mobile-menu__auth">
      <template v-if="auth.isLoggedIn">
        <NuxtLink to="/hesabim" class="mobile-menu__auth-btn">
          <AppIcon name="user" :size="20" />{{ t('header.hello', { name: auth.firstName }) }}
        </NuxtLink>
      </template>
      <template v-else>
        <button type="button" class="mobile-menu__auth-btn" @click="ui.openLogin()">
          <AppIcon name="login" :size="20" />{{ t('header.login') }}
        </button>
        <button type="button" class="mobile-menu__auth-btn" @click="ui.openLogin(null, 'register')">
          <AppIcon name="user-plus" :size="20" />{{ t('header.register') }}
        </button>
      </template>
      <NuxtLink to="/hesabim/favorilerim" class="mobile-menu__fav" :aria-label="t('header.favorites')">
        <AppIcon name="heart" :size="22" />
      </NuxtLink>
    </div>

    <nav class="mobile-menu__nav" :aria-label="t('a11y.mainNav')">
      <ul class="mobile-menu__tiles">
        <li v-for="item in tiles" :key="item.id">
          <CategoryTile :label="tp(item.label)" :to="item.to" :image="item.image" />
        </li>
      </ul>
      <ul class="mobile-menu__plain">
        <li v-for="item in plainLinks" :key="item.id">
          <NuxtLink :to="item.to" class="mobile-menu__plain-link" :class="{ 'is-highlight': item.highlight }">
            {{ tp(item.label) }}<AppIcon name="chevron-right" :size="18" />
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <ul class="mobile-menu__quick no-scrollbar">
      <li v-for="link in QUICK_LINKS" :key="link.to">
        <NuxtLink :to="link.to">
          {{ tp(link.label) }}
        </NuxtLink>
      </li>
    </ul>

    <template #footer>
      <div class="mobile-menu__bottom">
        <NuxtLink to="/kisiye-ozel">
          {{ t('header.personalized') }}
        </NuxtLink>
        <button type="button" :aria-label="t('header.languageSwitch')" @click="setLocale(locale === 'tr' ? 'en' : 'tr')">
          <AppIcon name="globe" :size="18" />{{ locale === 'tr' ? 'EN' : 'TR' }}
        </button>
      </div>
    </template>
  </DrawerShell>
</template>

<style scoped>
.mobile-menu__logo :deep(.logo__word) { font-size: 26px; }

.mobile-menu__auth {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  background: var(--brand);
}

.mobile-menu__auth-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border: 0;
  background: none;
  font-size: var(--fs-base);
  color: #fff;
}

.mobile-menu__fav { margin-left: auto; padding: 8px; color: #fff; }
.mobile-menu__nav { padding: 16px; }
.mobile-menu__tiles { display: flex; flex-direction: column; gap: 12px; }
.mobile-menu__plain { margin-top: 12px; }

.mobile-menu__plain-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 4px;
  border-bottom: 1px solid var(--border-soft);
  font-size: var(--fs-base);
  font-weight: 700;
  color: var(--brand-text);
}

.mobile-menu__plain-link.is-highlight { color: var(--c-navy); background: var(--c-yellow); padding-inline: 12px; border-radius: 2px; }

.mobile-menu__quick {
  display: flex;
  gap: 22px;
  padding: 18px 16px;
  overflow-x: auto;
  white-space: nowrap;
  background: var(--surface-muted);
  font-size: var(--fs-base);
  font-weight: 500;
  color: var(--brand-text);
}

.mobile-menu__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -16px -20px;
  padding: 18px 20px;
  background: var(--brand);
  color: #fff;
  font-size: var(--fs-base);
  font-weight: 500;
}

.mobile-menu__bottom button { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; color: #fff; font-weight: 500; }
</style>
