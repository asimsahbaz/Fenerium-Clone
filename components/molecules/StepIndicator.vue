<script setup lang="ts">
/** Molecule: Ödeme adım göstergesi (1 Adres — 2 Kargo — 3 Ödeme) */
import type { StepItem } from '~/types'

const props = defineProps<{ steps: StepItem[], current: string }>()
const currentIndex = computed(() => props.steps.findIndex(s => s.key === props.current))
</script>

<template>
  <ol class="steps">
    <li
      v-for="(step, i) in steps"
      :key="step.key"
      class="steps__item"
      :class="{ 'is-done': i < currentIndex, 'is-current': i === currentIndex }"
      :aria-current="i === currentIndex ? 'step' : undefined"
    >
      <NuxtLink v-if="i < currentIndex" :to="step.to" class="steps__link">
        <span class="steps__num"><AppIcon name="check" :size="14" :stroke-width="3" /></span>
        <span class="steps__label">{{ step.label }}</span>
      </NuxtLink>
      <span v-else class="steps__link">
        <span class="steps__num">{{ i + 1 }}</span>
        <span class="steps__label">{{ step.label }}</span>
      </span>
    </li>
  </ol>
</template>

<style scoped>
.steps { display: flex; align-items: center; gap: 8px; }
.steps__item { display: flex; align-items: center; gap: 8px; color: var(--text-subtle); }
.steps__item:not(:last-child)::after { content: ''; width: 48px; height: 1px; background: var(--border); }
.steps__link { display: inline-flex; align-items: center; gap: 8px; font-size: var(--fs-base); }

.steps__num {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: var(--fs-sm);
  font-weight: 500;
}

.steps__item.is-current { color: var(--brand-text); font-weight: 500; }
.steps__item.is-current .steps__num { background: var(--brand); border-color: var(--brand); color: #fff; }
.steps__item.is-done { color: var(--success); }

@media (max-width: 560px) {
  .steps__item:not(:last-child)::after { width: 16px; }
  .steps__label { font-size: var(--fs-sm); }
}
</style>
