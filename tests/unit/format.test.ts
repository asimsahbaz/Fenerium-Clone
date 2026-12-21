import { describe, expect, it } from 'vitest'
import { formatCardNumber, formatExpiry, formatPhone, formatPrice, initials } from '~/utils/format'
import { projectTR, turkeyOutlinePath } from '~/utils/geo'

describe('formatPrice', () => {
  it('Türkçe biçim: binlik nokta, ondalık virgül, sonda ₺', () => {
    expect(formatPrice(4999.95)).toBe('4.999,95₺')
    expect(formatPrice(79.9)).toBe('79,90₺')
  })

  it('İngilizce biçim: başta ₺', () => {
    expect(formatPrice(4999.95, 'en')).toBe('₺4,999.95')
  })

  it('kayan nokta hatalarını yuvarlar', () => {
    expect(formatPrice(0.1 + 0.2)).toBe('0,30₺')
  })
})

describe('form maskeleri', () => {
  it('kart numarasını 4\'lü gruplar', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('4111-1111')).toBe('4111 1111')
  })

  it('son kullanma tarihine eğik çizgi ekler', () => {
    expect(formatExpiry('1229')).toBe('12/29')
    expect(formatExpiry('1')).toBe('1')
  })

  it('telefonu okunabilir yazar', () => {
    expect(formatPhone('05321234567')).toBe('(532) 123 45 67')
  })

  it('baş harfleri Türkçe kurallarıyla büyütür', () => {
    expect(initials('mustafa asım şahbaz')).toBe('MA')
    expect(initials('ismail')).toBe('İ')
  })
})

describe('şematik harita izdüşümü', () => {
  it('kutunun köşeleri 0 ve 100 olur', () => {
    expect(projectTR(25.5, 42.3)).toEqual({ x: 0, y: 0 })
    expect(projectTR(45, 35.6)).toEqual({ x: 100, y: 100 })
  })

  it('Ankara, İstanbul\'un doğusunda ve güneyindedir', () => {
    const istanbul = projectTR(29.0, 41.0)
    const ankara = projectTR(32.86, 39.93)
    expect(ankara.x).toBeGreaterThan(istanbul.x)
    expect(ankara.y).toBeGreaterThan(istanbul.y)
  })

  it('iki kapalı yol (Trakya ve Anadolu) üretir', () => {
    const path = turkeyOutlinePath(1000, 440)
    expect(path.match(/M/g)).toHaveLength(2)
    expect(path.match(/Z/g)).toHaveLength(2)
  })
})

describe('ratingDistribution', () => {
  it('adedi ve ortalamayı korur', async () => {
    const { ratingDistribution } = await import('~/utils/product')
    for (const [avg, count] of [[4.9, 170], [4.3, 103], [4.5, 2], [5, 10], [3.2, 40]] as const) {
      const d = ratingDistribution(avg, count)
      expect(d.reduce((s, n) => s + n, 0)).toBe(count)
      const mean = d.reduce((s, n, i) => s + n * (i + 1), 0) / count
      expect(Math.abs(mean - avg)).toBeLessThan(0.05 + 1 / count)
    }
    expect(ratingDistribution(4, 0)).toEqual([0, 0, 0, 0, 0])
  })
})
