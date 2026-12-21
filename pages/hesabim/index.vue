<script setup lang="ts">
/** Profilim */
const { t, date } = useLocale()
const auth = useAuthStore()
const account = useAccountStore()
const favorites = useFavoritesStore()

onMounted(() => {
  favorites.ensureRestored()
  account.loadOrders().catch(() => {})
  account.loadAddresses().catch(() => {})
})

useHead({ title: () => t('account.nav.profile') })
</script>

<template>
  <div class="profile-page">
    <h1 class="page-title">
      {{ t('account.profile.title') }}
    </h1>
    <p v-if="auth.profile" class="muted profile-page__since">
      {{ t('account.profile.memberSince', { date: date(auth.profile.createdAt) }) }}
    </p>
    <ul class="profile-page__stats">
      <li>
        <NuxtLink to="/hesabim/siparislerim">
          <strong :aria-busy="account.loading.orders || undefined">{{ account.loading.orders ? '…' : account.orders.length }}</strong><span>{{ t('account.profile.stats.orders') }}</span>
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/hesabim/favorilerim">
          <strong>{{ favorites.count }}</strong><span>{{ t('account.profile.stats.favorites') }}</span>
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/hesabim/adreslerim">
          <strong :aria-busy="account.loading.addresses || undefined">{{ account.loading.addresses ? '…' : account.addresses.length }}</strong><span>{{ t('account.profile.stats.addresses') }}</span>
        </NuxtLink>
      </li>
    </ul>
    <section class="profile-page__card">
      <ProfileForm />
    </section>
  </div>
</template>

<style scoped>
.profile-page__since { margin-top: 4px; font-size: var(--fs-sm); }
.profile-page__stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 20px 0; }
.profile-page__stats a { display: flex; flex-direction: column; gap: 2px; padding: 16px; border-radius: var(--radius); background: var(--surface-2); }
.profile-page__stats strong { font-size: 28px; font-weight: 500; color: var(--brand-text); }
.profile-page__stats span { font-size: var(--fs-sm); color: var(--text-muted); }
.profile-page__card { padding: 24px; border: 1px solid var(--border-soft); border-radius: var(--radius); }
</style>
