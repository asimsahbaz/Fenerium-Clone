<script setup lang="ts">
/**
 * Ana sayfa — SSR. Tüm vitrin bölümleri tek istekle (/api/home) sunucuda çekilir.
 */
const { t } = useLocale()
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
      <LazyProductSlider hydrate-on-visible :title="t('home.mostFavorited')" :products="data.mostFavorited" />
      <LazyProductSlider hydrate-on-visible :title="t('home.newArrivals')" :products="data.newArrivals" />

      <div class="container home__customizer">
        <LazyJerseyCustomizer hydrate-on-visible />
      </div>

      <LazyPromoBanner v-if="data.midBanner" hydrate-on-visible :banner="data.midBanner" class="home__promo" />

      <LazyCardSlider hydrate-on-visible :title="t('home.collections')" :items="data.collections" :per-view="3">
        <template #item="{ item }">
          <CollectionCard :collection="item" />
        </template>
      </LazyCardSlider>

      <LazyCardSlider hydrate-on-visible :title="t('home.players')" :items="data.players" :per-view="3" :per-view-mobile="1.4" tone="soft">
        <template #item="{ item }">
          <PlayerCard :player="item" />
        </template>
      </LazyCardSlider>

      <LazyLegendBanner hydrate-on-visible />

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
