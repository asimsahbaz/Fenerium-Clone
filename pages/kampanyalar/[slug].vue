<script setup lang="ts">
/** Kampanya detay — SSR, dinamik rota. Kampanya bilgisi + koşullar + kampanyalı ürünler. */
const route = useRoute()
const { t, date } = useLocale()
const slug = computed(() => String(route.params.slug))

const { data: campaign, error: campaignError } = await useCampaign(slug)
throwPageError(campaignError.value)

const listing = useListingQuery(() => ({ campaign: slug.value }))
const { data, status, error, refresh } = await useProductList(() => `campaign:${slug.value}`, listing.query)

usePageSeo({
  title: () => campaign.value?.title ?? t('campaigns.title'),
  description: () => campaign.value?.subtitle ?? '',
  image: () => campaign.value?.poster,
})
</script>

<template>
  <div class="container campaign-page">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('campaigns.title'), to: '/kampanyalar' }, { label: campaign?.title ?? '', to: null }]" />
    <header v-if="campaign" class="campaign-page__hero">
      <AppImage :src="campaign.poster" :alt="campaign.title" class="campaign-page__poster" priority rounded />
      <div class="campaign-page__info">
        <AppBadge variant="yellow" size="md">
          {{ t('campaigns.endsAt', { date: date(campaign.endsAt) }) }}
        </AppBadge>
        <h1 class="campaign-page__title">
          {{ campaign.title }}
        </h1>
        <p class="campaign-page__subtitle">
          {{ campaign.subtitle }}
        </p>
        <p class="campaign-page__desc">
          {{ campaign.description }}
        </p>
        <AccordionItem id="campaign-terms" :title="t('campaigns.terms')" initially-open>
          <ul class="campaign-page__terms">
            <li v-for="term in campaign.terms" :key="term">
              {{ term }}
            </li>
          </ul>
        </AccordionItem>
      </div>
    </header>
    <h2 class="campaign-page__products">
      {{ t('campaigns.products') }}
    </h2>
    <ProductListing
      :result="data ?? null"
      :pending="status === 'pending'"
      :error="error"
      :query="listing.query.value"
      :active-count="listing.activeCount.value"
      :page-link="listing.pageLink"
      @change="listing.update"
      @clear="listing.clear"
      @retry="refresh()"
    />
  </div>
</template>

<style scoped>
.campaign-page { padding-block: 20px 40px; }
.campaign-page__hero { display: grid; grid-template-columns: 300px 1fr; gap: 40px; margin: 20px 0 40px; }
.campaign-page__info { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
.campaign-page__info .accordion { align-self: stretch; margin-top: 8px; }
.campaign-page__title { font-size: 32px; font-weight: 500; color: var(--brand-text); }
.campaign-page__subtitle { font-size: var(--fs-lg); }
.campaign-page__desc { max-width: 640px; font-size: var(--fs-base); color: var(--text-2); line-height: 1.7; }
.campaign-page__terms { padding-left: 18px; list-style: disc; }
.campaign-page__products { margin-bottom: 20px; font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }

@media (max-width: 767px) {
  .campaign-page__hero { grid-template-columns: 1fr; gap: 20px; }
  .campaign-page__poster { max-width: 260px; }
}
</style>
