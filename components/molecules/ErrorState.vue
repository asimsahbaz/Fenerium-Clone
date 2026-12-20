<script setup lang="ts">
/** Molecule: Veri çekme hatası ekranı (tekrar dene düğmeli) */
withDefaults(defineProps<{ title?: string, message?: string, retrying?: boolean }>(), {
  title: undefined,
  message: undefined,
  retrying: false,
})
const emit = defineEmits<{ retry: [] }>()
const { t } = useLocale()
</script>

<template>
  <div class="error-state" role="alert">
    <span class="error-state__icon"><AppIcon name="alert" :size="32" /></span>
    <h2 class="error-state__title">
      {{ title ?? t('common.error') }}
    </h2>
    <p v-if="message" class="error-state__msg">
      {{ message }}
    </p>
    <AppButton variant="outline" :loading="retrying" @click="emit('retry')">
      <AppIcon name="refresh" :size="16" />{{ t('common.retry') }}
    </AppButton>
  </div>
</template>

<style scoped>
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 48px 16px;
  text-align: center;
}

.error-state__icon {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--danger) 10%, transparent);
  color: var(--danger);
}

.error-state__title { font-size: var(--fs-lg); font-weight: 500; }
.error-state__msg { max-width: 460px; font-size: var(--fs-base); color: var(--text-muted); }
</style>
