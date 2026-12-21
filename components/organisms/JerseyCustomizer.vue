<script setup lang="ts">
/**
 * Organism: Forma kişiselleştirici — branş/forma/beden seçimi + isim/numara, canlı önizleme ve sepete ekleme.
 * Ana sayfa bölümü ve /kisiye-ozel sayfasında kullanılır.
 */
import type { Product, ProductListResult, SelectOption, SportBranch } from '~/types'

const props = withDefaults(defineProps<{
  initialName?: string
  initialNumber?: string
  initialBranch?: SportBranch
  headingLevel?: 'h1' | 'h2'
}>(), { initialName: '', initialNumber: '', initialBranch: 'futbol', headingLevel: 'h2' })

const { t, price, size: sizeText } = useLocale()
const api = useApi()
const { add } = useCart()

const branch = ref<SportBranch>(props.initialBranch)
const slug = ref<string | null>(null)
const product = ref<Product | null>(null)
const loadingProduct = ref(false)
const size = ref<string | null>(null)
const triedSubmit = ref(false)

const { values, errors, validate, touch } = useFormValidation(
  { name: props.initialName.toLocaleUpperCase('tr-TR').slice(0, 12), number: props.initialNumber },
  { name: [rules.required(), rules.jerseyName()], number: [rules.required(), rules.jerseyNumber()] },
)

const { data: list, status } = useAsyncData(
  'customizer-jerseys',
  () => api.get<ProductListResult>('/products', { customizable: true, branch: branch.value, limit: 30, sort: 'bestseller' }),
  { server: false, lazy: true, watch: [branch] },
)

// Liste yalnızca istemcide yüklenir; hidrasyon bitene kadar sunucuyla aynı yer tutucu gösterilsin (uyuşmazlık olmasın)
const hydrated = ref(false)
onMounted(() => {
  hydrated.value = true
})
const jerseyPlaceholder = computed(() => (hydrated.value && status.value === 'pending' ? t('common.loading') : t('customizer.selectJersey')))

const branchOptions = computed<SelectOption<string>[]>(() => (['futbol', 'basketbol', 'voleybol'] as const).map(b => ({ value: b, label: t(`auth.branches.${b}`) })))
const jerseyOptions = computed<SelectOption<string>[]>(() => (list.value?.items ?? []).map(p => ({ value: p.slug, label: `${p.name} — ${price(p.price)}` })))
const sizeOptions = computed<SelectOption<string>[]>(() => (product.value?.sizes ?? []).map(s => ({ value: s.size, label: sizeText(s.size), disabled: s.stock <= 0 })))

const branchModel = computed<string | null>({
  get: () => branch.value,
  set: (v) => {
    if (v === 'futbol' || v === 'basketbol' || v === 'voleybol') branch.value = v
  },
})

watch(list, (value) => {
  const first = value?.items[0]
  if (first && !value?.items.some(p => p.slug === slug.value)) slug.value = first.slug
}, { immediate: true })

watch(slug, async (value) => {
  size.value = null
  if (!value) {
    product.value = null
    return
  }
  loadingProduct.value = true
  try {
    product.value = await api.get<Product>(`/products/${encodeURIComponent(value)}`)
  }
  catch {
    product.value = null
  }
  finally {
    loadingProduct.value = false
  }
})

const palette = computed(() => {
  const code = product.value?.color.code ?? 'cubuklu'
  const map: Record<string, { base: string, trim: string, striped: boolean }> = {
    cubuklu: { base: '#FFED00', trim: '#1D3075', striped: true },
    lacivert: { base: '#1D3075', trim: '#FFED00', striped: false },
    sari: { base: '#FFED00', trim: '#1D3075', striped: false },
    beyaz: { base: '#FFFFFF', trim: '#1D3075', striped: false },
    siyah: { base: '#202128', trim: '#FFED00', striped: false },
    gri: { base: '#A4AAB7', trim: '#1D3075', striped: false },
  }
  return map[code] ?? { base: '#FFED00', trim: '#1D3075', striped: true }
})

const total = computed(() => (product.value ? product.value.price + CUSTOMIZATION_FEE : 0))

function submit() {
  triedSubmit.value = true
  const valid = validate()
  if (!valid || !product.value || !size.value) return
  add({
    product: product.value,
    size: size.value,
    customization: { name: values.name.toLocaleUpperCase('tr-TR').trim(), number: String(Number(values.number)), fee: CUSTOMIZATION_FEE },
  })
}
</script>

<template>
  <section class="customizer">
    <div class="customizer__preview">
      <JerseyPreview :name="values.name" :number="values.number" :striped="palette.striped" :base="palette.base" :trim="palette.trim" />
      <p class="customizer__preview-label">
        {{ t('customizer.preview') }}
      </p>
    </div>
    <form class="customizer__form" novalidate @submit.prevent="submit">
      <component :is="headingLevel" class="customizer__title">
        {{ t('customizer.title') }}
      </component>
      <p class="customizer__subtitle">
        {{ t('customizer.subtitle') }}
      </p>
      <div class="customizer__row">
        <FormField id="cz-branch" v-slot="{ id }" :label="t('customizer.branch')">
          <AppSelect :id="id" v-model="branchModel" :options="branchOptions" />
        </FormField>
      </div>
      <div class="customizer__row">
        <FormField id="cz-jersey" v-slot="{ id }" :label="t('customizer.jersey')">
          <AppSelect :id="id" v-model="slug" :options="jerseyOptions" :placeholder="jerseyPlaceholder" :disabled="!jerseyOptions.length" />
        </FormField>
      </div>
      <div class="customizer__row customizer__row--split">
        <FormField id="cz-size" v-slot="{ id }" :label="t('customizer.size')" :error="triedSubmit && !size ? { key: 'product.selectSize' } : null">
          <AppSelect :id="id" v-model="size" :options="sizeOptions" :placeholder="t('customizer.selectSize')" :disabled="loadingProduct || !product" :invalid="triedSubmit && !size" />
        </FormField>
        <FormField id="cz-number" v-slot="{ id, invalid, describedby }" :label="t('customizer.numberName')" :error="errors.number">
          <AppInput :id="id" v-model="values.number" inputmode="numeric" maxlength="2" :placeholder="t('customizer.numberPlaceholder')" :invalid="invalid" :aria-describedby="describedby" @blur="touch('number')" />
        </FormField>
        <FormField id="cz-name" v-slot="{ id, invalid, describedby }" :label="t('product.name')" :error="errors.name" hide-label>
          <AppInput :id="id" v-model="values.name" maxlength="12" :placeholder="t('customizer.namePlaceholder')" :invalid="invalid" :aria-describedby="describedby" autocapitalize="characters" @blur="touch('name')" />
        </FormField>
      </div>
      <div class="customizer__footer">
        <p v-if="product" class="customizer__total">
          <span>{{ t('product.customizationFee', { fee: price(CUSTOMIZATION_FEE) }) }}</span>
          <AppPrice :value="total" variant="large" />
        </p>
        <AppButton type="submit" variant="primary" size="lg" :disabled="!product" :loading="loadingProduct">
          {{ t('customizer.add') }}
        </AppButton>
      </div>
      <p class="customizer__note">
        <AppIcon name="info" :size="14" />{{ t('product.customizationNote') }}
      </p>
    </form>
  </section>
</template>

<style scoped>
.customizer { display: grid; grid-template-columns: 1fr 1fr; background: var(--surface-2); }

.customizer__preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px;
  background: radial-gradient(circle at 50% 40%, var(--surface) 0%, var(--surface-2) 70%);
}

.customizer__preview :deep(.jersey-preview) { max-width: 380px; filter: drop-shadow(0 18px 24px rgb(16 24 64 / 18%)); }
.customizer__preview-label { font-size: var(--fs-xs); letter-spacing: 0.2em; text-transform: uppercase; color: var(--text-subtle); }
.customizer__form { display: flex; flex-direction: column; gap: 0; padding: 32px 40px; }
.customizer__title { font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
.customizer__subtitle { margin: 4px 0 12px; font-size: var(--fs-base); color: var(--text-muted); }
.customizer__row { padding: 18px 0; border-bottom: 1px solid var(--border); }
.customizer__row :deep(.form-field__label) { font-size: var(--fs-base); color: var(--brand-text); }
.customizer__row--split { display: grid; grid-template-columns: 1fr 1fr 1.2fr; gap: 12px; align-items: end; }
.customizer__footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 22px; }
.customizer__total { display: flex; flex-direction: column; gap: 2px; font-size: var(--fs-xs); color: var(--text-muted); }
.customizer__note { display: flex; align-items: center; gap: 6px; margin-top: 14px; font-size: var(--fs-xs); color: var(--text-muted); }

@media (max-width: 900px) {
  .customizer { grid-template-columns: 1fr; }
  .customizer__preview :deep(.jersey-preview) { max-width: 240px; }
  .customizer__form { padding: 20px; }
  .customizer__row--split { grid-template-columns: 1fr 1fr; }
  .customizer__row--split > :first-child { grid-column: 1 / -1; }
}
</style>
