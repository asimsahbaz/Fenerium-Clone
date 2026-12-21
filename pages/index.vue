<script setup lang="ts">
/**
 * Ana sayfa — SSR. Tüm vitrin bölümleri tek istekle (/api/home) sunucuda çekilir.
 */
import { hydrateOnVisible } from 'vue'

const { t } = useLocale()
// Görününce hidrasyona giren vitrin bölümleri (dil değişiminde önce hidrasyona zorlanır — bkz. useLocaleLazy)
const ProductSliderLazy = defineLocaleLazy('components/organisms/ProductSlider.vue', () => import('~/components/organisms/ProductSlider.vue'), hydrateOnVisible())
const JerseyCustomizerLazy = defineLocaleLazy('components/organisms/JerseyCustomizer.vue', () => import('~/components/organisms/JerseyCustomizer.vue'), hydrateOnVisible())
const PromoBannerLazy = defineLocaleLazy('components/organisms/PromoBanner.vue', () => import('~/components/organisms/PromoBanner.vue'), hydrateOnVisible())
const CardSliderLazy = defineLocaleLazy('components/organisms/CardSlider.vue', () => import('~/components/organisms/CardSlider.vue'), hydrateOnVisible())
const LegendBannerLazy = defineLocaleLazy('components/organisms/LegendBanner.vue', () => import('~/components/organisms/LegendBanner.vue'), hydrateOnVisible())
const { data, status, error, refresh } = useHomeData()

usePageSeo({
  title: () => t('home.seoTitle'),
  description: () => t('home.seoDescription'),
})
</script>

<template>
  <div class="home">
    <div v-if="status === 'pending' && !data" class="home__loading" aria-busy="true">
      <AppSkeleton ratio="1320 / 470" radius="0" />
      <div class="container home__skeleton-row">
        <AppSkeleton v-for="n in 4" :key="n" ratio="3 / 4.6" />
      </div>
    </div>

    <div v-else-if="error || !data" class="container">
      <ErrorState :title="t('errorPage.apiDown')" :message="t('errorPage.genericDesc')" :retrying="status === 'pending'" @retry="refresh()" />
    </div>

    <template v-else>
      <div class="container home__hero">
        <HeroCarousel :banners="data.heroBanners" />
      </div>

      <ProductSlider :title="t('home.bestsellers')" :products="data.bestsellers" priority-first />
      <!-- Ekranın altında kalan bölümler görünür olduklarında hydrate edilir (Nuxt delayed hydration → daha az TBT) -->
      <ProductSliderLazy :title="t('home.mostFavorited')" :products="data.mostFavorited" />
      <ProductSliderLazy :title="t('home.newArrivals')" :products="data.newArrivals" />

      <div class="container home__customizer">
        <JerseyCustomizerLazy />
      </div>

      <PromoBannerLazy v-if="data.midBanner" :banner="data.midBanner" class="home__promo" />

      <CardSliderLazy :title="t('home.collections')" :items="data.collections" :per-view="3">
        <template #item="{ item }">
          <CollectionCard :collection="item" />
        </template>
      </CardSliderLazy>

      <CardSliderLazy :title="t('home.players')" :items="data.players" :per-view="3" :per-view-mobile="1.4" tone="soft">
        <template #item="{ item }">
          <PlayerCard :player="item" />
        </template>
      </CardSliderLazy>

      <LegendBannerLazy />

      <section class="container home__brands" :aria-label="t('home.brandsTitle')">
        <ul class="home__brand-list no-scrollbar">
          <li v-for="brand in data.brands" :key="brand.slug">
            <BrandCard :brand="brand" variant="logo" />
          </li>
        </ul>
      </section>
    </template>

  </div>
</template>

<style scoped>
.home__hero { padding-inline: 0; }
.home__loading { display: flex; flex-direction: column; gap: 32px; }
.home__skeleton-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.home__customizer { margin-block: 12px 44px; }
.home__promo { margin-bottom: 12px; }
.home__brands { padding-block: 32px 8px; }
.home__brand-list { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(150px, 1fr); gap: 8px; overflow-x: auto; }

@media (max-width: 767px) {
  .home__skeleton-row { grid-template-columns: repeat(2, 1fr); }
}
</style>
