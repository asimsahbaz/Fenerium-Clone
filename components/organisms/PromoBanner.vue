<script setup lang="ts">
/** Organism: Ara banner ("OUTLET — İNDİRİM — KEŞFET") */
import type { Banner } from '~/types'

defineProps<{ banner: Banner }>()
</script>

<template>
  <div class="container">
    <NuxtLink :to="banner.ctaLink" class="promo">
      <AppLogo compact light class="promo__crest" />
      <span class="promo__text">
        <span class="promo__title">{{ banner.title }}</span>
        <span class="promo__sub" aria-hidden="true">{{ banner.highlight.split('').join(' ') }}</span>
        <span class="sr-only">{{ banner.highlight }}</span>
      </span>
      <span class="promo__cta">{{ banner.ctaLabel }}</span>
    </NuxtLink>
  </div>
</template>

<style scoped>
.promo {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: 128px;
  padding: 16px 56px;
  overflow: hidden;
  background: linear-gradient(100deg, #172a6b, #2a3f95 60%, #1d3075);
}

.promo::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(115deg, transparent 0 60px, rgb(255 255 255 / 4%) 60px 120px);
}

.promo__crest { position: relative; }
.promo__crest :deep(.logo__crest) { width: 52px; height: 52px; }
.promo__text { position: relative; display: flex; flex-direction: column; align-items: center; }
.promo__title { font-family: var(--font-display); font-size: 84px; line-height: 0.9; font-style: italic; color: var(--c-yellow); }
.promo__sub { font-size: 13px; letter-spacing: 0.4em; color: #fff; }

.promo__cta {
  position: relative;
  justify-self: end;
  padding: 6px 34px;
  border-radius: 2px;
  background: var(--c-yellow);
  color: var(--c-navy);
  font-family: var(--font-display);
  font-size: 18px;
  letter-spacing: 0.06em;
}

@media (max-width: 767px) {
  .promo { grid-template-columns: auto 1fr; padding: 16px 20px; gap: 12px; }
  .promo__crest { display: none; }
  .promo__title { font-size: 54px; }
}
</style>
