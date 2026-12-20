<script setup lang="ts">
/** Organism: Bilgilendirme sayfası içeriği (başlığın ilk kısmı kalın — hedef sitedeki stil) */
import type { InfoPage } from '~/content/info-pages'

defineProps<{ page: InfoPage }>()
const { t, locale, date } = useLocale()
</script>

<template>
  <article class="info-article">
    <h1 class="info-article__title">
      <strong>{{ page.titleStrong }}</strong> {{ page.titleRest }}
    </h1>
    <p v-if="locale === 'en'" class="info-article__lang">
      <AppIcon name="globe" :size="16" />{{ t('info.turkishOnly') }}
    </p>
    <div class="prose">
      <p class="info-article__lead">
        {{ page.description }}
      </p>
      <section v-for="section in page.sections" :key="section.heading">
        <h2>{{ section.heading }}</h2>
        <p v-for="(p, i) in section.paragraphs" :key="i">
          {{ p }}
        </p>
        <ul v-if="section.list">
          <li v-for="item in section.list" :key="item">
            {{ item }}
          </li>
        </ul>
      </section>
    </div>
    <slot />
    <p class="info-article__updated">
      {{ t('info.lastUpdated', { date: date(page.updatedAt) }) }}
    </p>
  </article>
</template>

<style scoped>
.info-article__title { margin-bottom: 24px; font-size: 40px; font-weight: 400; line-height: 1.15; }
.info-article__title strong { font-weight: 700; }
.info-article__lang { display: flex; align-items: center; gap: 6px; margin-bottom: 16px; padding: 10px 12px; border-radius: var(--radius); background: var(--surface-2); font-size: var(--fs-sm); }
.info-article__lead { font-size: var(--fs-md); color: var(--text-2); }
.info-article__updated { margin-top: 32px; font-size: var(--fs-xs); color: var(--text-subtle); }

@media (max-width: 767px) {
  .info-article__title { font-size: 30px; }
}
</style>
