<script setup lang="ts">
/** Molecule: Boş durum ekranı (boş sepet, sonuç yok, favori yok...) */
import type { IconName } from '~/utils/icons'

withDefaults(defineProps<{ icon?: IconName, title: string, description?: string, compact?: boolean }>(), {
  icon: 'search',
  description: undefined,
  compact: false,
})
</script>

<template>
  <div class="empty-state" :class="{ 'empty-state--compact': compact }">
    <span class="empty-state__icon"><AppIcon :name="icon" :size="compact ? 28 : 40" /></span>
    <h2 class="empty-state__title">
      {{ title }}
    </h2>
    <p v-if="description" class="empty-state__desc">
      {{ description }}
    </p>
    <div v-if="$slots.default" class="empty-state__actions">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 56px 16px;
  text-align: center;
}

.empty-state--compact { padding: 32px 16px; }

.empty-state__icon {
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--brand-text);
}

.empty-state--compact .empty-state__icon { width: 64px; height: 64px; }
.empty-state__title { font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }
.empty-state__desc { max-width: 420px; font-size: var(--fs-base); color: var(--text-muted); }
.empty-state__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 8px; }
</style>
