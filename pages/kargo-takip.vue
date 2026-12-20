<script setup lang="ts">
/**
 * Kargo Takip — SSG kabuk + istemci tarafı sorgu.
 * Form build sırasında statik üretilir; sorgu tarayıcıda Express API'ye (/api/shipments/:no) gider.
 * ?no=TS... parametresiyle gelinirse (sipariş detayındaki bağlantı) otomatik sorgulanır.
 */
import type { ShipmentTracking } from '~/types'
import { ApiRequestError } from '~/composables/useApi'

const route = useRoute()
const router = useRouter()
const { t, date } = useLocale()
const api = useApi()

const result = ref<ShipmentTracking | null>(null)
const notFound = ref(false)
const failed = ref(false)

const { values, errors, submitting, validate, touch } = useFormValidation(
  { trackingNo: '' },
  { trackingNo: [rules.required(), rules.trackingNo()] },
)

async function track() {
  values.trackingNo = values.trackingNo.trim().toUpperCase()
  if (!validate()) return
  submitting.value = true
  notFound.value = false
  failed.value = false
  try {
    result.value = await api.get<ShipmentTracking>(`/shipments/${encodeURIComponent(values.trackingNo)}`)
    router.replace({ query: { no: values.trackingNo } })
  }
  catch (error) {
    result.value = null
    if (error instanceof ApiRequestError && (error.status === 404 || error.status === 400)) notFound.value = true
    else failed.value = true
  }
  finally {
    submitting.value = false
  }
}

onMounted(() => {
  if (typeof route.query.no === 'string' && route.query.no) {
    values.trackingNo = route.query.no
    track()
  }
})

usePageSeo({
  title: () => t('tracking.title'),
  description: () => t('tracking.description'),
})
</script>

<template>
  <div class="container tracking">
    <Breadcrumb :items="[{ label: t('common.home'), to: '/' }, { label: t('tracking.title'), to: null }]" />
    <div class="tracking__card">
      <span class="tracking__icon"><AppIcon name="truck" :size="34" /></span>
      <h1 class="page-title">
        {{ t('tracking.title') }}
      </h1>
      <p class="muted">
        {{ t('tracking.description') }}
      </p>
      <form class="tracking__form" novalidate @submit.prevent="track">
        <FormField id="tracking-no" v-slot="{ id, invalid, describedby }" :label="t('tracking.title')" :error="errors.trackingNo" hide-label>
          <AppInput :id="id" v-model="values.trackingNo" :placeholder="t('tracking.placeholder')" autocomplete="off" spellcheck="false" :invalid="invalid" :aria-describedby="describedby" @blur="touch('trackingNo')" />
        </FormField>
        <AppButton type="submit" variant="primary" :loading="submitting">
          {{ t('tracking.submit') }}
        </AppButton>
      </form>
    </div>

    <div aria-live="polite">
      <EmptyState v-if="notFound" icon="package" :title="t('tracking.notFound')" compact />
      <ErrorState v-else-if="failed" :message="t('errorPage.apiDown')" :retrying="submitting" @retry="track" />
      <section v-else-if="result" class="tracking__result">
        <dl class="tracking__meta">
          <div><dt>{{ t('order.trackingNo') }}</dt><dd>{{ result.trackingNo }}</dd></div>
          <div><dt>{{ t('tracking.carrier') }}</dt><dd>{{ result.carrier }}</dd></div>
          <div><dt>{{ t('tracking.estimated') }}</dt><dd>{{ date(result.estimatedDelivery) }}</dd></div>
        </dl>
        <ol class="tracking__events">
          <li v-for="(e, i) in result.events" :key="i" :class="`is-${e.status}`" :aria-current="e.status === 'current' ? 'step' : undefined">
            <span class="tracking__dot" aria-hidden="true"><AppIcon v-if="e.status === 'done'" name="check" :size="14" :stroke-width="3" /></span>
            <div>
              <p class="tracking__event-title">
                {{ e.title }}
              </p>
              <p class="tracking__event-desc">
                {{ e.description }} · {{ e.location }}
              </p>
              <time v-if="e.date" :datetime="e.date" class="tracking__event-date">{{ date(e.date, true) }}</time>
            </div>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tracking { max-width: 760px; padding-block: 8px 48px; }
.tracking__card { display: flex; flex-direction: column; align-items: center; gap: 8px; margin: 16px 0 28px; padding: 32px 24px; border-radius: var(--radius-lg); background: var(--surface-2); text-align: center; }
.tracking__icon { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--brand); color: var(--accent); }
.tracking__form { display: flex; gap: 10px; width: 100%; max-width: 480px; margin-top: 12px; text-align: left; }
.tracking__form > :first-child { flex: 1; }
.tracking__result { display: flex; flex-direction: column; gap: 20px; }
.tracking__meta { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 0; }
.tracking__meta div { padding: 14px; border: 1px solid var(--border-soft); border-radius: var(--radius); }
.tracking__meta dt { font-size: var(--fs-xs); color: var(--text-muted); }
.tracking__meta dd { margin: 2px 0 0; font-weight: 500; color: var(--brand-text); }
.tracking__events { position: relative; display: flex; flex-direction: column; gap: 18px; padding-left: 4px; }
.tracking__events li { position: relative; display: flex; gap: 14px; }
.tracking__events li:not(:last-child)::before { content: ''; position: absolute; left: 13px; top: 30px; bottom: -16px; width: 2px; background: var(--border); }
.tracking__events li.is-done:not(:last-child)::before { background: var(--success); }
.tracking__dot { display: grid; place-items: center; flex-shrink: 0; width: 28px; height: 28px; border: 2px solid var(--border); border-radius: 50%; background: var(--surface); }
.is-done .tracking__dot { border-color: var(--success); background: var(--success); color: #fff; }
.is-current .tracking__dot { border-color: var(--badge); box-shadow: 0 0 0 4px rgb(54 108 224 / .18); }
.is-upcoming { opacity: .55; }
.tracking__event-title { font-weight: 500; }
.is-current .tracking__event-title { color: var(--badge); }
.tracking__event-desc { font-size: var(--fs-sm); color: var(--text-muted); }
.tracking__event-date { font-size: var(--fs-xs); color: var(--text-subtle); }

@media (max-width: 600px) {
  .tracking__form { flex-direction: column; }
  .tracking__meta { grid-template-columns: 1fr; }
}
</style>
