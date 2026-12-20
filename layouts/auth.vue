<!--
  Template: Sade kimlik sayfaları iskeleti (giriş, kayıt, şifre sıfırlama).
-->
<script setup lang="ts">
const { t } = useLocale()
const year = new Date().getFullYear()
</script>

<template>
  <div class="auth-layout">
    <a href="#main-content" class="skip-link">{{ t('a11y.skip') }}</a>
    <header class="auth-layout__header">
      <div class="container auth-layout__bar">
        <NuxtLink to="/" class="auth-layout__back">
          <AppIcon name="arrow-left" :size="18" />{{ t('common.home') }}
        </NuxtLink>
        <NuxtLink to="/" aria-label="Tribün Store — Anasayfa">
          <AppLogo />
        </NuxtLink>
        <span class="auth-layout__secure"><AppIcon name="lock" :size="16" />SSL</span>
      </div>
    </header>
    <main id="main-content" class="auth-layout__main" tabindex="-1">
      <div class="auth-layout__card">
        <slot />
      </div>
    </main>
    <footer class="auth-layout__footer">
      <p>{{ t('footer.rights', { year }) }}</p>
      <p>{{ t('footer.disclaimer') }}</p>
    </footer>
  </div>
</template>

<style scoped>
.auth-layout { display: flex; flex-direction: column; min-height: 100vh; background: var(--surface-2); }
.auth-layout__header { background: var(--surface); border-bottom: 1px solid var(--border-soft); }
.auth-layout__bar { display: flex; align-items: center; justify-content: space-between; height: 84px; }
.auth-layout__back, .auth-layout__secure { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-sm); color: var(--text-muted); min-width: 110px; }
.auth-layout__secure { justify-content: flex-end; color: var(--success); }
.auth-layout__main { flex: 1; display: flex; justify-content: center; padding: 40px 16px 56px; outline: none; }

.auth-layout__card {
  width: 100%;
  max-width: 760px;
  align-self: flex-start;
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

.auth-layout__footer { padding: 20px 16px; text-align: center; font-size: var(--fs-xs); color: var(--text-muted); }

@media (max-width: 600px) {
  .auth-layout__back span, .auth-layout__secure { display: none; }
  .auth-layout__main { padding: 0; }
  .auth-layout__card { border-radius: 0; box-shadow: none; }
}
</style>
