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

describe('statik iskelet ve içerik çevirileri', async () => {
  const { MAIN_NAV, QUICK_LINKS, FOOTER_COLUMNS, INFO_PAGES } = await import('~/utils/navigation')
  const { PHRASES_EN } = await import('~/locales/phrases')
  const { INFO_PAGES_CONTENT } = await import('~/content/info-pages')
  const { INFO_PAGES_CONTENT_EN } = await import('~/content/info-pages.en')
  const { sizeLabel } = await import('~/utils/sizes')

  it('menü ve footer\'daki her etiketin İngilizcesi vardır', () => {
    const labels = new Set<string>()
    const walk = (node: unknown): void => {
      if (Array.isArray(node)) return node.forEach(walk)
      if (typeof node !== 'object' || node === null) return
      for (const [k, v] of Object.entries(node)) {
        if ((k === 'label' || k === 'title') && typeof v === 'string') labels.add(v)
        else walk(v)
      }
    }
    walk([MAIN_NAV, QUICK_LINKS, FOOTER_COLUMNS, INFO_PAGES])
    const missing = [...labels].filter(l => !(l in PHRASES_EN))
    expect(missing).toEqual([])
  })

  it('her bilgilendirme sayfasının aynı yapıda İngilizce sürümü vardır', () => {
    expect(Object.keys(INFO_PAGES_CONTENT_EN).sort()).toEqual(Object.keys(INFO_PAGES_CONTENT).sort())
    for (const [slug, tr] of Object.entries(INFO_PAGES_CONTENT)) {
      const en = INFO_PAGES_CONTENT_EN[slug]!
      expect(en.sections.length, slug).toBe(tr.sections.length)
      tr.sections.forEach((s, i) => expect(en.sections[i]!.list?.length, `${slug} #${i}`).toBe(s.list?.length))
    }
  })

  it('beden etiketlerini dile göre gösterir', () => {
    expect(sizeLabel('5-6 Yaş', 'en')).toBe('5-6 yrs')
    expect(sizeLabel('Standart', 'en')).toBe('One Size')
    expect(sizeLabel('5-6 Yaş', 'tr')).toBe('5-6 Yaş')
    expect(sizeLabel('XL', 'en')).toBe('XL')
  })
})
