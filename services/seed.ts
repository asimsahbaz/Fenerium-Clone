/**
 * Yerel demo modu için başlangıç verisi: 1 test kullanıcısı, adresler, örnek siparişler ve yorumlar.
 * (Firebase modunda aynı veriler `npm run seed:firebase` ile yüklenir.)
 */
import type { Address, Order, OrderItem, Review, UserProfile } from '~/types'

export const DEMO_USER = {
  email: 'test@fenerstore.dev',
  password: 'Fener2026',
  firstName: 'Test',
  lastName: 'Kullanıcı',
}

const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString()

export function demoProfile(uid: string): UserProfile {
  return {
    uid,
    firstName: DEMO_USER.firstName,
    lastName: DEMO_USER.lastName,
    email: DEMO_USER.email,
    phone: '5320000000',
    birthDate: '2002-05-19',
    gender: 'belirtmek-istemiyorum',
    branch: 'futbol',
    newsletter: true,
    createdAt: iso(120),
    updatedAt: iso(2),
  }
}

export function demoAddresses(uid: string): Address[] {
  return [
    { id: 'addr-home', userId: uid, title: 'Ev', firstName: 'Test', lastName: 'Kullanıcı', phone: '5320000000', city: 'İstanbul', district: 'Kadıköy', neighborhood: 'Örnek Mah.', line: 'Deneme Sok. No: 1 D: 2', postalCode: '34710', isDefault: true, createdAt: iso(100) },
    { id: 'addr-work', userId: uid, title: 'İş', firstName: 'Test', lastName: 'Kullanıcı', phone: '5320000000', city: 'Ankara', district: 'Çankaya', neighborhood: 'Temsili Mah.', line: 'Örnek Cad. No: 10 Kat: 3', postalCode: '06420', isDefault: false, createdAt: iso(60) },
  ]
}

const item = (productId: string, slug: string, name: string, size: string | null, colorName: string, unitPrice: number, quantity = 1): OrderItem => ({
  productId,
  slug,
  name,
  image: `/images/products/${slug}-1.svg`,
  size,
  colorName,
  quantity,
  unitPrice,
  customization: null,
  lineTotal: unitPrice * quantity,
})

export function demoOrders(uid: string): Order[] {
  const address = { title: 'Ev', firstName: 'Test', lastName: 'Kullanıcı', phone: '5320000000', city: 'İstanbul', district: 'Kadıköy', neighborhood: 'Örnek Mah.', line: 'Deneme Sok. No: 1 D: 2', postalCode: '34710' }
  const o1Items = [
    item('p001', '26-27-cubuklu-ic-saha-formasi-p001', '26/27 Çubuklu İç Saha Forması', 'M', 'Sarı-Lacivert Çubuklu', 3999),
    item('p072', 'cubuklu-taraftar-atkisi-p072', 'Çubuklu Taraftar Atkısı', 'Standart', 'Sarı-Lacivert Çubuklu', 599.95),
  ]
  const o2Items = [item('p098', 'beyaz-logo-baskili-kupa-p098', 'Beyaz Logo Baskılı Kupa', 'Standart', 'Beyaz', 249.95, 2)]
  return [
    {
      id: 'demo-order-1',
      orderNumber: 'FS2612010001',
      userId: uid,
      items: o1Items,
      shippingAddress: address,
      shippingMethod: 'standard',
      payment: { method: 'card', cardBrand: 'visa', installments: 3 },
      totals: { itemCount: 2, subtotal: 4598.95, campaignDiscount: 1039.78, couponDiscount: 0, customizationTotal: 0, shipping: 0, total: 3559.17, freeShippingRemaining: 0 },
      couponCode: null,
      status: 'delivered',
      timeline: [
        { status: 'received', date: iso(19), note: 'Sipariş alındı.' },
        { status: 'preparing', date: iso(18), note: 'Ürünler hazırlanıyor.' },
        { status: 'shipped', date: iso(17), note: 'Kargoya verildi.' },
        { status: 'delivered', date: iso(15), note: 'Teslim edildi.' },
      ],
      trackingNo: 'FS2612010001',
      createdAt: iso(19),
    },
    {
      id: 'demo-order-2',
      orderNumber: 'FS2612180002',
      userId: uid,
      items: o2Items,
      shippingAddress: address,
      shippingMethod: 'express',
      payment: { method: 'card', cardBrand: 'mastercard', installments: 1 },
      totals: { itemCount: 2, subtotal: 499.9, campaignDiscount: 0, couponDiscount: 0, customizationTotal: 0, shipping: 149.9, total: 649.8, freeShippingRemaining: 0 },
      couponCode: null,
      status: 'shipped',
      timeline: [
        { status: 'received', date: iso(2), note: 'Sipariş alındı.' },
        { status: 'preparing', date: iso(2), note: 'Ürünler hazırlanıyor.' },
        { status: 'shipped', date: iso(1), note: 'Kargoya verildi.' },
      ],
      trackingNo: 'FS2612180002',
      createdAt: iso(2),
    },
  ]
}

/** @param ownerUid Verilirse demo kullanıcının kendi yorumu da eklenir (Değerlendirmelerim sayfası) */
export function demoReviews(ownerUid?: string): Review[] {
  const r = (id: string, productId: string, slug: string, name: string, userName: string, rating: number, title: string, comment: string, size: string | null, daysAgo: number): Review => ({
    id, productId, productSlug: slug, productName: name, userId: `seed-${id}`, userName, rating, title, comment, size, createdAt: iso(daysAgo),
  })
  return [
    r('r1', 'p001', '26-27-cubuklu-ic-saha-formasi-p001', '26/27 Çubuklu İç Saha Forması', 'Ayşe K.', 5, 'Kalıbı tam oturdu', 'Kumaşı çok hafif, maçta terletmedi. Normal bedeninizi alabilirsiniz.', 'M', 6),
    r('r2', 'p001', '26-27-cubuklu-ic-saha-formasi-p001', '26/27 Çubuklu İç Saha Forması', 'Mehmet Y.', 4, 'Güzel ama dar', 'Slim fit olduğu için bir büyük beden almanızı öneririm.', 'L', 9),
    r('r3', 'p072', 'cubuklu-taraftar-atkisi-p072', 'Çubuklu Taraftar Atkısı', 'Can D.', 5, 'Tribünün vazgeçilmezi', 'Renkleri canlı, kalın ve sıcak tutuyor.', null, 12),
    r('r4', 'p029', 'lacivert-nakis-logolu-erkek-sweatshirt-p029', 'Lacivert Nakış Logolu Erkek Sweatshirt', 'Zeynep A.', 4, 'Kaliteli', 'Nakış işçiliği çok temiz, yıkamada çekme yapmadı.', 'S', 20),
    ...(ownerUid
      ? [{ ...r('own1', 'p072', 'cubuklu-taraftar-atkisi-p072', 'Çubuklu Taraftar Atkısı', 'Test K.', 5, 'Maç günü şart', 'Dokusu yumuşak, boyu yeterince uzun. Kargo da hızlıydı.', null, 3), userId: ownerUid }]
      : []),
  ]
}
