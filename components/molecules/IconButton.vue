<script setup lang="ts">
/** Molecule: Simge düğmesi + isteğe bağlı sayaç rozeti (header ikonları) */
import type { IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{
  icon: IconName
  label: string
  count?: number
  size?: number
  to?: string
  active?: boolean
  variant?: 'plain' | 'circle' | 'yellow'
}>(), { count: 0, size: 22, to: undefined, active: false, variant: 'plain' })

const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <component
    :is="props.to ? NuxtLink : 'button'"
    :to="props.to"
    :type="props.to ? undefined : 'button'"
    class="icon-btn"
    :class="[`icon-btn--${variant}`, { 'is-active': active }]"
    :aria-label="label"
    :title="label"
  >
    <AppIcon :name="icon" :size="size" />
    <AppBadge v-if="count > 0" variant="count" class="icon-btn__count">
      {{ count > 99 ? '99+' : count }}
    </AppBadge>
  </component>
</template>

<style scoped>
.icon-btn {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-muted);
  transition: color 0.15s, background-color 0.15s;
}

.icon-btn:hover { color: var(--brand-text); }
.icon-btn.is-active { background: var(--brand); color: #fff; border-radius: 0; }

.icon-btn--circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  color: var(--brand-text);
}

.icon-btn--yellow {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--c-yellow);
  color: var(--c-navy);
}

.icon-btn--yellow:hover { background: #f3e100; color: var(--c-navy); }

.icon-btn__count {
  position: absolute;
  top: 3px;
  right: 1px;
}
</style>
