import { describe, expect, it } from 'vitest'
import {
  safeRedirect,
  detectCardBrand,
  isCvv,
  isEmail,
  isJerseyName,
  isJerseyNumber,
  isPhoneTR,
  isPostalCodeTR,
  isStrongPassword,
  isTrackingNo,
  isValidExpiry,
  luhnCheck,
} from '~/utils/validators'

describe('kart doğrulama', () => {
  it.each([
    ['4111 1111 1111 1111', true],
    ['5555555555554444', true],
    ['4111 1111 1111 1112', false],
    ['1234', false],
  ])('luhnCheck(%s) = %s', (value, expected) => {
    expect(luhnCheck(value)).toBe(expected)
  })

  it.each([
    ['4111', 'visa'],
    ['5555', 'mastercard'],
    ['2221', 'mastercard'],
    ['9792 0300', 'troy'],
    ['3782', 'amex'],
    ['6011', 'other'],
    ['', null],
  ])('detectCardBrand(%s) = %s', (value, expected) => {
    expect(detectCardBrand(value)).toBe(expected)
  })

  it('son kullanma tarihi geçmişte olamaz, ay sonuna kadar geçerlidir', () => {
    const now = new Date(2026, 11, 21) // 21 Aralık 2026
    expect(isValidExpiry('12/26', now)).toBe(true)
    expect(isValidExpiry('11/26', now)).toBe(false)
    expect(isValidExpiry('13/27', now)).toBe(false)
    expect(isValidExpiry('1227', now)).toBe(false)
    expect(isValidExpiry('01/60', now)).toBe(false) // 20 yıldan uzak
  })

  it('CVV: Amex 4 hane, diğerleri 3 hane', () => {
    expect(isCvv('123')).toBe(true)
    expect(isCvv('1234')).toBe(false)
    expect(isCvv('1234', 'amex')).toBe(true)
    expect(isCvv('12a')).toBe(false)
  })
})

describe('kişisel bilgi doğrulama', () => {
  it('e-posta', () => {
    expect(isEmail('test@fenerstore.dev')).toBe(true)
    expect(isEmail(' test@fenerstore.dev ')).toBe(true)
    expect(isEmail('test@fener')).toBe(false)
    expect(isEmail('test fenerstore.dev')).toBe(false)
  })

  it.each(['5321234567', '05321234567', '+90 532 123 45 67', '(532) 123 45 67'])('geçerli cep telefonu: %s', (value) => {
    expect(isPhoneTR(value)).toBe(true)
  })

  it.each(['2121234567', '532123456', '553212345678'])('geçersiz cep telefonu: %s', (value) => {
    expect(isPhoneTR(value)).toBe(false)
  })

  it('güçlü şifre en az 8 karakter, harf ve rakam içerir', () => {
    expect(isStrongPassword('Fener2026')).toBe(true)
    expect(isStrongPassword('şifre1234')).toBe(true)
    expect(isStrongPassword('kısa1')).toBe(false)
    expect(isStrongPassword('sadeceharf')).toBe(false)
    expect(isStrongPassword('12345678')).toBe(false)
  })

  it('posta kodu 5 hanedir', () => {
    expect(isPostalCodeTR('34710')).toBe(true)
    expect(isPostalCodeTR('3471')).toBe(false)
  })
})

describe('ürün ve kargo doğrulama', () => {
  it('forma numarası 1-99', () => {
    expect(isJerseyNumber('10')).toBe(true)
    expect(isJerseyNumber('0')).toBe(false)
    expect(isJerseyNumber('100')).toBe(false)
  })

  it('forma ismi yalnızca harf/boşluk ve en fazla 12 karakter', () => {
    expect(isJerseyName('ŞAHBAZ')).toBe(true)
    expect(isJerseyName('Ali 10')).toBe(false)
    expect(isJerseyName('ÇOKUZUNBİRİSİM')).toBe(false)
  })

  it('takip numarası FS + 10 rakam', () => {
    expect(isTrackingNo('FS2612200001')).toBe(true)
    expect(isTrackingNo('fs2612200001')).toBe(true)
    expect(isTrackingNo('FS26122')).toBe(false)
  })
})

describe('safeRedirect', () => {
  it('yalnızca site içi yolları kabul eder (open redirect önlemi)', () => {
    expect(safeRedirect('/odeme/adres')).toBe('/odeme/adres')
    expect(safeRedirect('//kotu.site')).toBe('/hesabim')
    expect(safeRedirect('/\\kotu.site')).toBe('/hesabim')
    expect(safeRedirect('https://kotu.site')).toBe('/hesabim')
    expect(safeRedirect(['/a'])).toBe('/hesabim')
  })
})
