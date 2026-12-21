<script setup lang="ts">
/**
 * Organism: Site başlığı — logo, arama, hesap menüsü, sepet, mobil menü ve masaüstü mega menü.
 * Oturum ve sepet sayısı yalnızca istemcide bilindiği için <ClientOnly> içinde gösterilir
 * (SSR HTML'i her zaman "misafir" görünümüyle aynıdır → hidrasyon uyuşmazlığı olmaz).
 */
import { hydrateOnInteraction } from 'vue'

const { t } = useLocale()
// Mega menü ilk etkileşimde hidrasyona girer (dil değişiminde de — bkz. useLocaleLazy)
const MegaMenuLazy = defineLocaleLazy('components/organisms/MegaMenu.vue', () => import('./MegaMenu.vue'), hydrateOnInteraction(['pointerenter', 'click', 'focus']))
const ui = useUiStore()
const auth = useAuthStore()
const cart = useCartStore()
const favorites = useFavoritesStore()
const { logout } = useAuth()
const route = useRoute()

const accountOpen = ref(false)
const accountRef = ref<HTMLElement | null>(null)

function onDocumentClick(event: MouseEvent) {
  if (accountRef.value && event.target instanceof Node && !accountRef.value.contains(event.target)) accountOpen.value = false
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') accountOpen.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKey)
})
watch(() => route.fullPath, () => {
  accountOpen.value = false
})

function onAccountClick() {
  const isDesktop = window.matchMedia('(min-width: 1024px)').matches
  if (isDesktop) {
    accountOpen.value = !accountOpen.value
    return
  }
  if (auth.isLoggedIn) navigateTo('/hesabim')
  else ui.openLogin()
}

function openSearch() {
  ui.openModal('search')
}

function submitSearch(query: string) {
  if (!query) return
  ui.closeModal()
  navigateTo({ path: '/arama', query: { q: query } })
}

async function onLogout() {
  accountOpen.value = false
  await logout()
}
</script>

<template>
  <header class="site-header">
    <div class="site-header__main">
        <div class="container site-header__row">
          <NuxtLink to="/" class="site-header__logo" :aria-label="t('a11y.homeLink')">
            <AppLogo />
          </NuxtLink>

          <div class="site-header__search">
            <SearchBar
              v-model="ui.searchDraft"
              :placeholder="t('header.searchPlaceholder')"
              :button-label="t('search.title')"
              @focus="openSearch"
              @submit="submitSearch"
            />
          </div>

          <div class="site-header__actions">
            <NuxtLink to="/kisiye-ozel" class="site-header__personal">
              {{ t('header.personalized') }}
            </NuxtLink>

            <div ref="accountRef" class="site-header__account">
              <ClientOnly>
                <IconButton
                  icon="user"
                  :label="auth.isLoggedIn ? t('header.account') : t('header.login')"
                  :active="accountOpen"
                  :aria-expanded="accountOpen"
                  aria-haspopup="menu"
                  @click.stop="onAccountClick"
                />
                <template #fallback>
                  <IconButton icon="user" :label="t('header.login')" />
                </template>
              </ClientOnly>
              <Transition name="fade">
                <div v-if="accountOpen" class="account-menu" role="menu">
                  <template v-if="auth.isLoggedIn">
                    <p class="account-menu__title">
                      {{ t('header.hello', { name: auth.firstName }) }}
                    </p>
                    <NuxtLink to="/hesabim" class="account-menu__item" role="menuitem">
                      {{ t('header.account') }}<AppIcon name="user" :size="16" />
                    </NuxtLink>
                    <NuxtLink to="/hesabim/siparislerim" class="account-menu__item" role="menuitem">
                      {{ t('header.myOrders') }}<AppIcon name="package" :size="16" />
                    </NuxtLink>
                    <NuxtLink to="/hesabim/favorilerim" class="account-menu__item" role="menuitem">
                      {{ t('header.favorites') }}<span class="account-menu__count">{{ favorites.count }}</span>
                    </NuxtLink>
                    <button type="button" class="account-menu__item" role="menuitem" @click="onLogout">
                      {{ t('header.logout') }}<AppIcon name="logout" :size="16" />
                    </button>
                  </template>
                  <template v-else>
                    <p class="account-menu__title">
                      {{ t('header.welcome') }}
                    </p>
                    <button type="button" class="account-menu__item" role="menuitem" @click="accountOpen = false; ui.openLogin()">
                      {{ t('header.login') }}<AppIcon name="login" :size="16" />
                    </button>
                    <button type="button" class="account-menu__item" role="menuitem" @click="accountOpen = false; ui.openLogin(null, 'register')">
                      {{ t('header.register') }}<AppIcon name="user-plus" :size="16" />
                    </button>
                  </template>
                </div>
              </Transition>
            </div>

            <ClientOnly>
              <IconButton icon="bag" :label="t('header.cart')" :count="cart.count" @click="ui.openDrawer('miniCart')" />
              <template #fallback>
                <IconButton icon="bag" :label="t('header.cart')" />
              </template>
            </ClientOnly>

            <IconButton class="site-header__burger" icon="menu" :label="t('a11y.openMenu')" @click="ui.openDrawer('mobileMenu')" />
          </div>
        </div>
    </div>
    <MegaMenuLazy class="site-header__nav" />
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
}

.site-header__main { background: var(--surface); }

.site-header__row {
  display: grid;
  grid-template-columns: auto minmax(220px, 300px) auto;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 96px;
}

.site-header__logo { display: inline-flex; }
.site-header__actions { display: flex; align-items: center; gap: 8px; justify-self: end; }
.site-header__personal { margin-right: 16px; font-size: var(--fs-base); font-weight: 500; color: var(--c-gray-700); }
html.dark .site-header__personal { color: var(--text-2); }
.site-header__personal:hover { color: var(--brand-text); }
.site-header__account { position: relative; }
.site-header__burger { display: none; }

.account-menu {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: var(--z-dropdown);
  width: 270px;
  padding: 18px 18px 8px;
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow-lg);
}

.account-menu__title { padding-bottom: 14px; font-size: var(--fs-base); font-weight: 700; color: var(--brand-text); }

.account-menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 14px 0;
  border: 0;
  border-top: 1px solid var(--border-soft);
  background: none;
  font-size: var(--fs-base);
  color: var(--text);
  text-align: left;
}

.account-menu__item:hover { color: var(--brand-text); }
.account-menu__item :deep(svg) { color: var(--text-subtle); }
.account-menu__count { font-size: var(--fs-sm); color: var(--text-subtle); }

@media (max-width: 1023px) {
  .site-header__row {
    grid-template-columns: 1fr auto;
    grid-template-areas: 'logo actions' 'search search';
    gap: 8px 12px;
    height: auto;
    padding-block: 10px 12px;
  }

  .site-header__logo { grid-area: logo; }
  .site-header__actions { grid-area: actions; gap: 0; }
  .site-header__search { grid-area: search; }
  .site-header__personal { display: none; }
  .site-header__burger { display: inline-grid; }
  .site-header__nav { display: none; }
}
</style>
