<script setup lang="ts">
/** Organism: 404 ve genel hata görünümü (büyük durum kodu + açıklama + eylemler) */
const props = withDefaults(defineProps<{ statusCode: number, message?: string }>(), { message: undefined })
const emit = defineEmits<{ home: [], retry: [] }>()
const { t } = useLocale()
const is404 = computed(() => props.statusCode === 404)
</script>

<template>
  <section class="error-view" aria-labelledby="error-title">
    <p class="error-view__code" aria-hidden="true">
      {{ is404 ? '404' : statusCode }}
    </p>
    <h1 id="error-title" class="error-view__title">
      {{ is404 ? t('errorPage.notFoundTitle') : t('errorPage.generic') }}
    </h1>
    <p class="error-view__text">
      {{ is404 ? t('errorPage.notFound') : (message || t('errorPage.genericDesc')) }}
    </p>
    <p v-if="!is404" class="error-view__meta">
      {{ t('errorPage.code', { code: statusCode }) }}
    </p>
    <div class="error-view__actions">
      <AppButton variant="primary" size="lg" @click="emit('home')">
        {{ t('errorPage.home') }}
      </AppButton>
      <AppButton v-if="!is404" variant="outline" size="lg" @click="emit('retry')">
        <AppIcon name="refresh" :size="18" />{{ t('errorPage.reload') }}
      </AppButton>
    </div>
    <nav v-if="is404" class="error-view__links" :aria-label="t('errorPage.suggestions')">
      <NuxtLink to="/kategori/erkek">
        {{ t('errorPage.links.men') }}
      </NuxtLink>
      <NuxtLink to="/kampanyalar">
        {{ t('errorPage.links.campaigns') }}
      </NuxtLink>
      <NuxtLink to="/sss">
        {{ t('errorPage.links.faq') }}
      </NuxtLink>
    </nav>
  </section>
</template>

<style scoped>
.error-view { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 64px 16px 80px; text-align: center; }
.error-view__code { font-family: var(--font-display); font-size: clamp(120px, 22vw, 220px); line-height: .9; color: var(--brand-text); letter-spacing: 4px; }
.error-view__title { font-size: var(--fs-2xl, 28px); font-weight: 500; color: var(--brand-text); }
.error-view__text { max-width: 520px; font-size: var(--fs-md); color: var(--text-muted); }
.error-view__meta { font-size: var(--fs-xs); color: var(--text-subtle); }
.error-view__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 12px; }
.error-view__links { display: flex; flex-wrap: wrap; justify-content: center; gap: 18px; margin-top: 12px; font-size: var(--fs-sm); }
.error-view__links a { color: var(--badge); text-decoration: underline; }
</style>
