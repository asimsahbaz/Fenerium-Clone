import { describe, expect, it } from 'vitest'
import { MESSAGES, translate } from '~/locales'

function keys(node: unknown, prefix = ''): string[] {
  if (typeof node !== 'object' || node === null) return [prefix]
  return Object.entries(node).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k))
}

describe('çeviriler (i18n)', () => {
  it('Türkçe ve İngilizce dosyalar aynı anahtarlara sahiptir', () => {
    expect(keys(MESSAGES.en).sort()).toEqual(keys(MESSAGES.tr).sort())
  })

  it('hiçbir çeviri boş değildir', () => {
    for (const locale of ['tr', 'en'] as const) {
      const empty = keys(MESSAGES[locale]).filter(k => translate(locale, k as never).trim() === '')
      expect(empty, `${locale} boş anahtarlar`).toEqual([])
    }
  })

  it('yer tutucuları parametrelerle doldurur', () => {
    expect(translate('tr', 'stores.count', { n: 3 })).toBe('3 mağaza')
    expect(translate('en', 'stores.count', { n: 3 })).toBe('3 stores')
  })

  it('bilinmeyen parametre yer tutucusu olduğu gibi kalır', () => {
    expect(translate('tr', 'stores.count')).toBe('{n} mağaza')
  })
})
