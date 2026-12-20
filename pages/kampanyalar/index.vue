<script setup lang="ts">
/** Kampanyalar — SSR. Hedef sitedeki "KAMPANYALAR" poster ızgarası. */
const { t } = useLocale()
const { data: campaigns, status, error, refresh } = await useCampaigns()

usePageSeo({
  title: () => t('campaigns.title'),
  description: () => t('campaigns.seoDescription'),
})
</script>

<template>
  <div class="container campaigns-page">
    <h1 class="campaigns-page__title">
      {{ t('campaigns.title') }}
    </h1>
    <div v-if="status === 'pending' && !campaigns" class="campaigns-page__grid">
      <AppSkeleton v-for="n in 4" :key="n" ratio="3 / 4" />
    </div>
    <ErrorState v-else-if="error" :message="t('errorPage.apiDown')" :retrying="status === 'pending'" @retry="refresh()" />
    <EmptyState v-else-if="!campaigns?.length" icon="tag" :title="t('listing.empty')" />
    <ul v-else class="campaigns-page__grid">
      <li v-for="c in campaigns" :key="c.slug">
        <CampaignCard :campaign="c" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.campaigns-page { padding-block: 24px 40px; }
.campaigns-page__title { margin-bottom: 24px; font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
.campaigns-page__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 28px; }

@media (min-width: 1280px) {
  .campaigns-page__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 600px) {
  .campaigns-page__grid { grid-template-columns: 1fr; }
}
</style>
