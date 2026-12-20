<script setup lang="ts">
/**
 * Organism: Üst duyuru çubuğu — dönen kampanya mesajları, üye ol bağlantısı, dil ve tema seçimi.
 */
import type { MessageKey } from '~/locales'

const { t, locale, setLocale } = useLocale()
const auth = useAuthStore()
const ui = useUiStore()
const { toggle: toggleTheme } = useTheme()

const MESSAGES: MessageKey[] = ['header.announcements.member', 'header.announcements.shipping', 'header.announcements.installment', 'header.announcements.demo']
const index = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    index.value = (index.value + 1) % MESSAGES.length
  }, 4500)
})
onBeforeUnmount(() => clearInterval(timer))

const current = computed(() => MESSAGES[index.value] ?? 'header.announcements.member')
</script>

<template>
  <div class="announcement">
    <div class="container announcement__inner">
      <p class="announcement__msg" aria-live="off">
        <Transition name="fade" mode="out-in">
          <span :key="current" class="announcement__text">
            <AppIcon name="star" :size="16" class="announcement__icon" />{{ t(current) }}
          </span>
        </Transition>
      </p>
      <div class="announcement__actions">
        <ClientOnly>
          <button v-if="!auth.isLoggedIn" type="button" class="announcement__link announcement__link--yellow" @click="ui.openLogin(null, 'register')">
            {{ t('header.register') }}
          </button>
          <template #fallback>
            <span class="announcement__link announcement__link--yellow">{{ t('header.register') }}</span>
          </template>
        </ClientOnly>
        <button type="button" class="announcement__link" :aria-label="t('header.languageSwitch')" @click="setLocale(locale === 'tr' ? 'en' : 'tr')">
          <AppIcon name="globe" :size="15" />{{ t('header.language') }}
        </button>
        <button type="button" class="announcement__link announcement__theme" :aria-label="t('header.themeToggle')" :title="t('header.themeToggle')" @click="toggleTheme">
          <AppIcon name="moon" :size="15" class="theme-icon theme-icon--moon" />
          <AppIcon name="sun" :size="15" class="theme-icon theme-icon--sun" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.announcement { background: var(--brand); color: #fff; }

.announcement__inner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
}

.announcement__msg { min-width: 0; font-size: var(--fs-md); font-weight: 500; text-align: center; }
.announcement__text { display: inline-flex; align-items: center; gap: 8px; }
.announcement__icon { color: var(--c-yellow); fill: var(--c-yellow); }

.announcement__actions {
  position: absolute;
  right: var(--gutter);
  display: flex;
  align-items: center;
  gap: 18px;
}

.announcement__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: none;
  font-size: var(--fs-base);
  color: #fff;
}

.announcement__link--yellow { color: var(--c-yellow-soft); }
.announcement__link:hover { text-decoration: underline; }
.theme-icon--sun { display: none; }
:global(html.dark) .theme-icon--sun { display: inline-block; }
:global(html.dark) .theme-icon--moon { display: none; }

@media (max-width: 1023px) {
  .announcement__inner { justify-content: space-between; gap: 12px; min-height: 36px; }
  .announcement__msg { font-size: var(--fs-sm); text-align: left; }
  .announcement__actions { position: static; gap: 12px; }
  .announcement__link { font-size: var(--fs-sm); }
  .announcement__link--yellow { display: none; }
}
</style>
