/**
 * Atomic Design bileşen testleri — mountSuspended ile gerçek Nuxt bağlamında (NuxtLink, auto-import, i18n).
 */
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { ProductSummary } from '~/types'
import AppPrice from '~/components/atoms/AppPrice.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import Pagination from '~/components/molecules/Pagination.vue'
import ProductCard from '~/components/molecules/ProductCard.vue'
import FormField from '~/components/molecules/FormField.vue'

const summary: ProductSummary = {
  id: 'p1',
  slug: 'ornek-forma-p1',
  name: 'Örnek Forma',
  brandSlug: 'arena-pro',
  brandName: 'Arena Pro',
  price: 2999.9,
  oldPrice: 3999.9,
  discountRate: 25,
  cartDiscountRate: 0,
  image: '/images/products/ornek-forma-p1-1.svg',
  hoverImage: null,
  badges: [{ type: 'cart-discount', label: 'Sepette %20' }],
  rating: 4.5,
  reviewCount: 12,
  color: { code: 'lacivert', name: 'Lacivert', hex: '#1d3075' },
  isCustomizable: false,
  inStock: true,
}

describe('atoms', () => {
  it('AppPrice fiyatı Türkçe biçimde yazar', async () => {
    const wrapper = await mountSuspended(AppPrice, { props: { value: 1234.5 } })
    expect(wrapper.text()).toBe('1.234,50₺')
  })

  it('AppButton yüklenirken devre dışıdır ve meşgul olarak işaretlenir', async () => {
    const wrapper = await mountSuspended(AppButton, { props: { loading: true }, slots: { default: () => 'Kaydet' } })
    const button = wrapper.get('button')
    expect(button.attributes('disabled')).toBeDefined()
    expect(button.attributes('aria-busy')).toBe('true')
  })

  it('AppButton `to` verildiğinde bağlantı olarak render edilir', async () => {
    const wrapper = await mountSuspended(AppButton, { props: { to: '/sepet' }, slots: { default: () => 'Sepete Git' } })
    expect(wrapper.get('a').attributes('href')).toBe('/sepet')
  })
})

describe('molecules', () => {
  it('QuantitySelector sınırları uygular ve v-model günceller', async () => {
    const wrapper = await mountSuspended(QuantitySelector, { props: { 'modelValue': 1, 'max': 2, 'onUpdate:modelValue': (v: number) => wrapper.setProps({ modelValue: v }) } })
    const [minus, plus] = wrapper.findAll('button')
    expect(minus?.attributes('disabled')).toBeDefined()
    await plus?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(plus?.attributes('disabled')).toBeDefined()
  })

  it('Pagination boşluk (…) üretir ve geçerli sayfayı işaretler', async () => {
    const wrapper = await mountSuspended(Pagination, { props: { page: 5, totalPages: 10, buildLink: (p: number) => `/kategori/erkek?page=${p}` } })
    const current = wrapper.get('[aria-current="page"]')
    expect(current.text()).toBe('5')
    const hrefs = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(hrefs).toContain('/kategori/erkek?page=1')
    expect(hrefs).toContain('/kategori/erkek?page=10')
    expect(wrapper.text()).toContain('…')
  })

  it('ProductCard ürün bilgilerini gösterir ve olayları üst bileşene iletir', async () => {
    const wrapper = await mountSuspended(ProductCard, { props: { product: summary } })
    expect(wrapper.text()).toContain('Örnek Forma')
    expect(wrapper.text()).toContain('2.999,90₺')
    expect(wrapper.get('h3 a').attributes('href')).toBe('/urun/ornek-forma-p1')
    await wrapper.get('.product-card__fav').trigger('click')
    await wrapper.get('.product-card__add').trigger('click')
    expect(wrapper.emitted('toggle-favorite')?.[0]).toEqual(['p1', 'Örnek Forma'])
    expect(wrapper.emitted('quick-view')?.[0]).toEqual(['ornek-forma-p1'])
  })

  it('FormField hata mesajını çevirir ve erişilebilirlik bağlantılarını kurar', async () => {
    const wrapper = await mountSuspended(FormField, {
      props: { label: 'E-posta', id: 'test-email', error: { key: 'validation.email' } },
      slots: {
        default: ({ id, invalid, describedby }: { id: string, invalid: boolean, describedby?: string }) =>
          h('input', { 'id': id, 'aria-invalid': String(invalid), 'aria-describedby': describedby }),
      },
    })
    const input = wrapper.get('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    const errorId = input.attributes('aria-describedby') ?? ''
    expect(wrapper.get(`#${errorId}`).text()).not.toBe('')
    expect(wrapper.get('label').attributes('for')).toBe('test-email')
  })
})
