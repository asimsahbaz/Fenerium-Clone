<script setup lang="ts">
/** Molecule: Kampanya posteri kartı (Kampanyalar sayfası) */
import type { Campaign } from '~/types'

defineProps<{ campaign: Campaign }>()
const { t, date } = useLocale()
</script>

<template>
  <article class="campaign-card">
    <NuxtLink :to="campaign.slug === 'outlet' ? '/outlet' : `/kampanyalar/${campaign.slug}`" class="campaign-card__link">
      <AppImage :src="campaign.poster" :alt="campaign.title" rounded />
      <span class="campaign-card__info" :title="t('campaigns.details')">
        <AppIcon name="info" :size="16" :stroke-width="2.5" />
      </span>
    </NuxtLink>
    <div class="campaign-card__body">
      <h2 class="campaign-card__title">
        {{ campaign.title }}
      </h2>
      <p class="campaign-card__subtitle">
        {{ campaign.subtitle }}
      </p>
      <p class="campaign-card__meta">
        <AppIcon name="clock" :size="14" />{{ t('campaigns.endsAt', { date: date(campaign.endsAt) }) }}
        <span v-if="campaign.productCount">· {{ t('campaigns.count', { n: campaign.productCount }) }}</span>
      </p>
    </div>
  </article>
</template>

<style scoped>
.campaign-card { display: flex; flex-direction: column; gap: 14px; }
.campaign-card__link { position: relative; display: block; border-radius: var(--radius); overflow: hidden; }
.campaign-card__link :deep(img) { transition: transform 0.4s var(--ease); }
.campaign-card__link:hover :deep(img) { transform: scale(1.03); }

.campaign-card__info {
  position: absolute;
  top: 12px;
  right: 12px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--c-yellow);
  color: var(--c-navy);
}

.campaign-card__title { font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }
.campaign-card__subtitle { font-size: var(--fs-base); color: var(--text-2); }
.campaign-card__meta { display: flex; align-items: center; gap: 6px; margin-top: 4px; font-size: var(--fs-sm); color: var(--text-muted); }
</style>
