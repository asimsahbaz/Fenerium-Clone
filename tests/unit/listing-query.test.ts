import { describe, expect, it } from 'vitest'
import { parseListingQuery, serializeListingQuery } from '~/composables/useListingQuery'

describe('parseListingQuery', () => {
  it('URL sorgusunu filtre nesnesine çevirir', () => {
    const q = parseListingQuery({ size: 'M,L', sort: 'price-asc', page: '2', gender: 'erkek', onSale: 'true', minPrice: '500' })
    expect(q).toMatchObject({ size: ['M', 'L'], sort: 'price-asc', page: 2, gender: ['erkek'], onSale: true, minPrice: 500 })
  })

  it('geçersiz değerleri yok sayar', () => {
    const q = parseListingQuery({ sort: 'yanlis', page: 'abc', gender: 'uzayli', tag: 'gizli', onSale: 'evet' })
    expect(q.sort).toBeUndefined()
    expect(q.page).toBeUndefined()
    expect(q.gender).toBeUndefined()
    expect(q.tag).toBeUndefined()
    expect(q.onSale).toBeUndefined()
  })

  it('dizi değerlerde ilk elemanı kullanır, boşlukları kırpar', () => {
    const q = parseListingQuery({ brand: ['arena-pro, sari-seri', 'diger'] })
    expect(q.brand).toEqual(['arena-pro', 'sari-seri'])
  })
})

describe('serializeListingQuery', () => {
  it('varsayılan ve boş değerleri URL\'ye yazmaz', () => {
    expect(serializeListingQuery({ sort: 'recommended', page: 1, size: [], onSale: false })).toEqual({})
  })

  it('parse → serialize gidiş-dönüşü değerleri korur', () => {
    const raw = { size: 'M,L', sort: 'discount', page: '3', brand: 'arena-pro', tag: 'new', maxPrice: '2000' }
    expect(serializeListingQuery(parseListingQuery(raw))).toEqual(raw)
  })
})
