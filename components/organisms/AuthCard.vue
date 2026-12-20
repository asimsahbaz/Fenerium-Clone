<script setup lang="ts">
/** Organism: Kimlik sayfalarının kart başlığı (hedef sitedeki modal başlığıyla aynı görünüm) */
defineProps<{ kicker: string }>()
const { t } = useLocale()
</script>

<template>
  <div class="auth-card">
    <header class="auth-card__head">
      <h1 class="auth-card__kicker">
        {{ kicker }}
      </h1>
      <p class="auth-card__tagline">
        <strong>{{ t('auth.taglineStrong') }}</strong><br>{{ t('auth.tagline') }}
      </p>
    </header>
    <div class="auth-card__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.auth-card__head { padding: 28px 40px; background: var(--surface-2); }
.auth-card__kicker { margin-bottom: 8px; font-size: var(--fs-lg); font-weight: 400; }
.auth-card__tagline { font-size: 20px; line-height: 1.3; color: var(--brand-text); }
.auth-card__body { padding: 32px 40px 36px; }

@media (max-width: 600px) {
  .auth-card__head, .auth-card__body { padding-inline: 20px; }
}
</style>
