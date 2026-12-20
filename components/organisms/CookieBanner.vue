<script setup lang="ts">
/** Organism: Çerez bildirimi (hedef sitedeki "Çerezleri Yönet" kartının sade sürümü). Seçim localStorage'da saklanır. */
const { t } = useLocale()
const visible = ref(false)

onMounted(() => {
  visible.value = readStorage<string | null>(STORAGE_KEYS.cookieConsent, null) === null
})

function choose(value: 'all' | 'essential') {
  writeStorage(STORAGE_KEYS.cookieConsent, value)
  visible.value = false
}
</script>

<template>
  <Transition name="fade">
    <section v-if="visible" class="cookie" role="region" :aria-label="t('cookie.title')">
      <div class="cookie__text">
        <h2 class="cookie__title">
          <AppIcon name="lock" :size="18" />{{ t('cookie.title') }}
        </h2>
        <p>{{ t('cookie.text') }}</p>
      </div>
      <div class="cookie__actions">
        <AppButton variant="primary" size="sm" @click="choose('all')">
          {{ t('cookie.accept') }}
        </AppButton>
        <AppButton variant="light" size="sm" @click="choose('essential')">
          {{ t('cookie.essentials') }}
        </AppButton>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.cookie {
  position: fixed;
  left: 16px;
  bottom: 16px;
  z-index: var(--z-sticky);
  display: flex;
  align-items: center;
  gap: 20px;
  max-width: 620px;
  padding: 16px 20px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-lg);
}

.cookie__title { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; font-size: var(--fs-base); font-weight: 500; color: var(--brand-text); }
.cookie__text p { font-size: var(--fs-sm); color: var(--text-muted); }
.cookie__actions { display: flex; flex-direction: column; gap: 8px; flex-shrink: 0; }

@media (max-width: 600px) {
  .cookie { right: 16px; flex-direction: column; align-items: stretch; }
  .cookie__actions { flex-direction: row; }
}
</style>
