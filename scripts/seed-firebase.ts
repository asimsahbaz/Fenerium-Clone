/**
 * Firebase'e test kullanıcısı ve örnek verileri yükler (istemci SDK'sı ile; yönetici anahtarı gerekmez).
 *
 *   1) .env içinde NUXT_PUBLIC_FIREBASE_* değerlerini ve SEED_USER_EMAIL / SEED_USER_PASSWORD'ü doldurun
 *   2) Firebase konsolunda Authentication > E-posta/Şifre yöntemini açın, firestore.rules'u yayınlayın
 *   3) npm run seed:firebase
 *
 * NUXT_PUBLIC_FIREBASE_USE_EMULATOR=true ise yerel emülatörlere (firebase emulators:start) yazar.
 * Güvenlik kuralları gereği siparişler "received" (sipariş alındı) durumunda oluşturulur;
 * durum ilerletme yönetim işlemidir (konsol / Admin SDK).
 */
import { existsSync } from 'node:fs'
import { FirebaseError, initializeApp } from 'firebase/app'
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import type { User } from 'firebase/auth'
import { collection, connectFirestoreEmulator, doc, getDocs, getFirestore, query, where, writeBatch } from 'firebase/firestore'
import { demoAddresses, demoOrders, demoProfile, demoReviews } from '../services/seed'

if (existsSync('.env')) process.loadEnvFile('.env')

const env = (key: string): string => process.env[key]?.trim() ?? ''

function fail(message: string): never {
  console.error(`✖ ${message}`)
  process.exit(1)
}

const config = {
  apiKey: env('NUXT_PUBLIC_FIREBASE_API_KEY'),
  authDomain: env('NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: env('NUXT_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: env('NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: env('NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: env('NUXT_PUBLIC_FIREBASE_APP_ID'),
}
const useEmulator = env('NUXT_PUBLIC_FIREBASE_USE_EMULATOR') === 'true'

if (!config.apiKey || !config.projectId) {
  fail('NUXT_PUBLIC_FIREBASE_API_KEY ve NUXT_PUBLIC_FIREBASE_PROJECT_ID .env dosyasında tanımlı olmalı (bkz. .env.example).')
}

const email = env('SEED_USER_EMAIL') || 'test@fenerstore.dev'
const password = env('SEED_USER_PASSWORD')
const [firstName = 'Test', ...rest] = (env('SEED_USER_NAME') || 'Test Kullanıcı').split(' ')
const lastName = rest.join(' ') || 'Kullanıcı'

if (password.length < 8) {
  fail('SEED_USER_PASSWORD .env dosyasında en az 8 karakter olarak tanımlanmalı. Şifre depoya eklenmez.')
}

const app = initializeApp(config)
const auth = getAuth(app)
const db = getFirestore(app)

if (useEmulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

async function getOrCreateUser(): Promise<{ user: User, created: boolean }> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    return { user: cred.user, created: true }
  }
  catch (error) {
    if (error instanceof FirebaseError && error.code === 'auth/email-already-in-use') {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      return { user: cred.user, created: false }
    }
    throw error
  }
}

/** Kullanıcının koleksiyondaki mevcut belge kimlikleri (kurallar yalnızca kendi belgelerini sorgulatır) */
async function ownDocIds(name: string, uid: string): Promise<Set<string>> {
  const snap = await getDocs(query(collection(db, name), where('userId', '==', uid)))
  return new Set(snap.docs.map(d => d.id))
}

async function main() {
  console.info(`→ Hedef: ${useEmulator ? 'Firebase emülatörü' : `Firebase projesi "${config.projectId}"`}`)
  const { user, created } = await getOrCreateUser()
  await updateProfile(user, { displayName: `${firstName} ${lastName}` })
  const uid = user.uid
  console.info(`✔ Test kullanıcısı ${created ? 'oluşturuldu' : 'zaten vardı, giriş yapıldı'}: ${email} (uid: ${uid})`)

  // Kurallar sipariş ve yorum GÜNCELLEMEYİ yasaklar; betik tekrar çalıştırılırsa var olanlar atlanır
  const [existingOrders, existingReviews] = await Promise.all([ownDocIds('orders', uid), ownDocIds('reviews', uid)])

  const batch = writeBatch(db)
  const now = new Date().toISOString()

  batch.set(doc(db, 'users', uid), { ...demoProfile(uid), email, firstName, lastName, updatedAt: now })

  for (const { id, ...address } of demoAddresses(uid)) {
    batch.set(doc(db, 'addresses', `${uid}_${id}`), { ...address, firstName, lastName })
  }

  // Kurallar gereği istemciden yalnızca "sipariş alındı" durumunda sipariş oluşturulabilir
  for (const { id, ...order } of demoOrders(uid)) {
    if (existingOrders.has(`${uid}_${id}`)) continue
    const first = order.timeline[0]
    batch.set(doc(db, 'orders', `${uid}_${id}`), {
      ...order,
      status: 'received',
      timeline: first ? [first] : [{ status: 'received', date: order.createdAt, note: 'Sipariş alındı.' }],
      shippingAddress: { ...order.shippingAddress, firstName, lastName },
    })
  }

  // Yorumlar: kurallar gereği yalnızca bu kullanıcı adına yazılabilir
  for (const { id, ...review } of demoReviews().slice(0, 2)) {
    if (existingReviews.has(`${uid}_${id}`)) continue
    batch.set(doc(db, 'reviews', `${uid}_${id}`), { ...review, userId: uid, userName: `${firstName} ${lastName.charAt(0)}.` })
  }

  batch.set(doc(db, 'favorites', uid), { userId: uid, productIds: ['p001', 'p072', 'p029'], updatedAt: now })
  batch.set(doc(db, 'carts', uid), { userId: uid, items: [], updatedAt: now })

  await batch.commit()
  console.info('✔ users, addresses (2), orders (2), reviews (2), favorites ve carts belgeleri hazır.')
  await signOut(auth)
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error)
    fail(`Seed başarısız: ${message}\n  • Authentication > E-posta/Şifre açık mı?\n  • firestore.rules yayınlandı mı? (firebase deploy --only firestore:rules)`)
  })
