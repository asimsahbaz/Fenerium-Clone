<script setup lang="ts">
/** Organism: "Efsane Çubuklu" tarihçe bandı */
const { t } = useLocale()
</script>

<template>
  <section class="legend">
    <div class="container legend__inner">
      <div class="legend__text">
        <h2 class="legend__title">
          {{ t('home.legendTitle') }}
        </h2>
        <p class="legend__subtitle">
          {{ t('home.legendSubtitle') }}
        </p>
        <AppButton to="/marka/sari-seri" variant="accent" size="lg" class="legend__cta">
          {{ t('home.legendCta') }}
        </AppButton>
      </div>
      <p class="legend__year" aria-hidden="true">
        1980
      </p>
      <p class="legend__caption">
        {{ t('home.legendCaption') }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.legend {
  position: relative;
  margin-block: 24px;
  overflow: hidden;
  color: #fff;
  background:
    repeating-linear-gradient(90deg, rgb(255 255 255 / 3%) 0 40px, transparent 40px 80px),
    radial-gradient(80% 140% at 60% 40%, #3150c5 0%, #1c35a0 45%, #0f1f6b 100%);
}

.legend::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 40%;
  background: linear-gradient(transparent, rgb(8 16 60 / 45%));
}

.legend__inner { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 48px; min-height: 400px; }
.legend__title { font-size: 24px; font-weight: 500; }
.legend__subtitle { margin-top: 4px; font-size: 22px; font-weight: 400; }
.legend__cta { margin-top: 24px; min-width: 200px; }
.legend__year { font-family: Georgia, 'Times New Roman', serif; font-size: clamp(64px, 9vw, 120px); line-height: 1; }
.legend__caption { max-width: 120px; font-size: var(--fs-base); letter-spacing: 0.3em; text-transform: uppercase; }

@media (max-width: 767px) {
  .legend__inner { grid-template-columns: 1fr; gap: 16px; min-height: 0; padding-block: 40px; }
  .legend__caption { max-width: none; }
}
</style>
