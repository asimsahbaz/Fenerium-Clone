<script setup lang="ts">
/** Molecule: Mağaza bilgi kartı */
import type { StoreLocation } from '~/types'

withDefaults(defineProps<{ store: StoreLocation, active?: boolean }>(), { active: false })
const emit = defineEmits<{ focus: [id: string] }>()
const { t } = useLocale()
</script>

<template>
  <article class="store-card" :class="{ 'is-active': active }" @mouseenter="emit('focus', store.id)">
    <header class="store-card__head">
      <h3 class="store-card__name">
        {{ store.name }}
      </h3>
      <AppBadge variant="gray">
        {{ t(`stores.types.${store.type}`) }}
      </AppBadge>
    </header>
    <p class="store-card__row">
      <AppIcon name="pin" :size="16" />{{ store.address }}, {{ store.district }} / {{ store.city }}
    </p>
    <p class="store-card__row">
      <AppIcon name="clock" :size="16" /><span class="sr-only">{{ t('stores.hours') }}:</span>{{ store.hours }}
    </p>
    <p class="store-card__row">
      <AppIcon name="phone" :size="16" /><span class="sr-only">{{ t('stores.phone') }}:</span>{{ store.phone }}
    </p>
  </article>
</template>

<style scoped>
.store-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  transition: border-color 0.15s;
}

.store-card.is-active { border-color: var(--border-strong); background: var(--surface-2); }
.store-card__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.store-card__name { font-size: var(--fs-base); font-weight: 500; color: var(--brand-text); }
.store-card__row { display: flex; align-items: flex-start; gap: 8px; font-size: var(--fs-sm); color: var(--text-2); }
.store-card__row :deep(svg) { margin-top: 2px; color: var(--text-subtle); }
</style>
