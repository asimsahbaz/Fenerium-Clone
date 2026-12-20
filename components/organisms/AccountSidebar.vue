<script setup lang="ts">
/** Organism: Hesabım yan menüsü */
const { t } = useLocale()
const auth = useAuthStore()
const { logout } = useAuth()
const route = useRoute()

const isActive = (to: string) => (to === '/hesabim' ? route.path === '/hesabim' : route.path.startsWith(to))
</script>

<template>
  <aside class="account-nav" :aria-label="t('account.title')">
    <div class="account-nav__hello">
      <span class="account-nav__avatar" aria-hidden="true">{{ initials(auth.fullName || auth.firstName || '?') }}</span>
      <div>
        <p class="account-nav__greet">
          {{ t('account.hello', { name: auth.firstName }) }}
        </p>
        <p class="account-nav__email">
          {{ auth.user?.email }}
        </p>
      </div>
    </div>
    <nav>
      <ul class="account-nav__list">
        <li v-for="link in ACCOUNT_LINKS" :key="link.to">
          <NuxtLink :to="link.to" class="account-nav__link" :class="{ 'is-active': isActive(link.to) }" :aria-current="isActive(link.to) ? 'page' : undefined">
            <AppIcon :name="link.icon" :size="18" />{{ t(link.key) }}
          </NuxtLink>
        </li>
        <li>
          <button type="button" class="account-nav__link account-nav__logout" @click="logout">
            <AppIcon name="logout" :size="18" />{{ t('header.logout') }}
          </button>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<style scoped>
.account-nav { align-self: start; border: 1px solid var(--border-soft); border-radius: var(--radius); background: var(--surface); overflow: hidden; }
.account-nav__hello { display: flex; align-items: center; gap: 12px; padding: 18px; background: var(--brand); color: #fff; }

.account-nav__avatar {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--c-yellow);
  color: var(--c-navy);
  font-weight: 700;
}

.account-nav__greet { font-weight: 500; }
.account-nav__email { font-size: var(--fs-xs); opacity: 0.8; word-break: break-all; }
.account-nav__list { padding: 8px 0; }

.account-nav__link {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 18px;
  border: 0;
  border-left: 3px solid transparent;
  background: none;
  font-size: var(--fs-base);
  color: var(--text-2);
  text-align: left;
}

.account-nav__link:hover { background: var(--surface-2); color: var(--brand-text); }
.account-nav__link.is-active { border-left-color: var(--c-yellow); background: var(--surface-2); color: var(--brand-text); font-weight: 500; }
.account-nav__logout { color: var(--danger); }

@media (max-width: 1023px) {
  .account-nav__list { display: flex; overflow-x: auto; padding: 0; }
  .account-nav__link { white-space: nowrap; border-left: 0; border-bottom: 3px solid transparent; }
  .account-nav__link.is-active { border-bottom-color: var(--c-yellow); }
}
</style>
