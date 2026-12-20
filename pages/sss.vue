<script setup lang="ts">
/**
 * Sıkça Sorulan Sorular — SSG. Sorular build sırasında Express API'den (/api/faq) çekilip HTML'e gömülür;
 * kategori filtresi ve arama istemcide çalışır. FAQPage yapılandırılmış verisi eklenir.
 */
import type { FaqItem } from '~/types'

definePageMeta({ layout: 'info' })

const { t } = useLocale()
const api = useApi()
const { data: faq, status, error, refresh } = await useAsyncData('faq', () => api.get<FaqItem[]>('/faq'))

const category = ref<string | null>(null)
const search = ref('')
const categories = computed(() => [...new Set((faq.value ?? []).map(f => f.category))])
const visible = computed(() => {
  const q = search.value.trim().toLocaleLowerCase('tr')
  return (faq.value ?? []).filter(f => (!category.value || f.category === category.value)
    && (!q || `${f.question} ${f.answer}`.toLocaleLowerCase('tr').includes(q)))
})

usePageSeo({
  title: () => t('info.faqTitle'),
  description: 'Sipariş, kargo, iade, ödeme ve kişiye özel ürünler hakkında sık sorulan sorular.',
  type: 'article',
})

useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': (faq.value ?? []).map(f => ({
        '@type': 'Question',
        'name': f.question,
        'acceptedAnswer': { '@type': 'Answer', 'text': f.answer },
      })),
    }),
  }],
})
</script>

<template>
  <article class="faq">
    <h1 class="faq__title">
      <strong>{{ t('info.faqTitle') }}</strong>
    </h1>
    <ErrorState v-if="error" :message="t('common.error')" :retrying="status === 'pending'" @retry="refresh()" />
    <template v-else>
      <div class="faq__tools">
        <div class="faq__chips" role="group" :aria-label="t('info.faqCategories')">
          <button type="button" class="faq__chip" :class="{ 'is-active': !category }" :aria-pressed="!category" @click="category = null">
            {{ t('info.faqAll') }}
          </button>
          <button v-for="c in categories" :key="c" type="button" class="faq__chip" :class="{ 'is-active': category === c }" :aria-pressed="category === c" @click="category = c">
            {{ c }}
          </button>
        </div>
        <FormField id="faq-search" v-slot="{ id }" :label="t('info.faqSearch')" hide-label class="faq__search">
          <AppInput :id="id" v-model="search" type="search" :placeholder="t('info.faqSearch')">
            <template #prefix>
              <AppIcon name="search" :size="18" />
            </template>
          </AppInput>
        </FormField>
      </div>
      <EmptyState v-if="!visible.length" icon="search" :title="t('info.faqEmpty')" compact />
      <div v-else class="faq__list">
        <AccordionItem v-for="(item, i) in visible" :id="`faq-${item.id}`" :key="item.id" :title="item.question" :initially-open="i === 0" variant="flat" level="h2">
          <p>{{ item.answer }}</p>
        </AccordionItem>
      </div>
      <p class="faq__more">
        {{ t('info.faqMore') }} <NuxtLink to="/iletisim">{{ t('info.contactUs') }}</NuxtLink>
      </p>
    </template>
  </article>
</template>

<style scoped>
.faq__title { margin-bottom: 24px; font-size: 40px; font-weight: 400; line-height: 1.15; }
.faq__title strong { font-weight: 700; }
.faq__tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.faq__chips { display: flex; flex-wrap: wrap; gap: 8px; }
.faq__chip { padding: 8px 14px; border: 1px solid var(--border); border-radius: 99px; font-size: var(--fs-sm); color: var(--text-2); background: var(--surface); }
.faq__chip:hover { border-color: var(--brand); }
.faq__chip.is-active { border-color: var(--brand); background: var(--brand); color: #fff; }
.faq__search { width: 280px; }
.faq__list { border-top: 1px solid var(--border); }
.faq__list p { font-size: var(--fs-base); line-height: 1.7; color: var(--text-2); }
.faq__more { margin-top: 24px; font-size: var(--fs-sm); color: var(--text-muted); }
.faq__more a { color: var(--badge); text-decoration: underline; }

@media (max-width: 767px) {
  .faq__title { font-size: 30px; }
  .faq__search { width: 100%; }
}
</style>
