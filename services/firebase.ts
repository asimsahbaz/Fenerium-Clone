/**
 * Firebase Authentication + Cloud Firestore servisleri.
 * Koleksiyonlar: users, carts, favorites, addresses, orders, reviews, giftCards
 * Güvenlik kuralları: firestore.rules (kullanıcı yalnızca kendi verisine erişir).
 *
 * Bileşik indeks gerektirmemek için sorgular tek alan filtresiyle yapılır, sıralama istemcide uygulanır.
 *
 * Tip notu: Firestore'dan okunan belge verisi `DocumentData` (tipsiz) gelir. Belgeler yalnızca bu
 * servis tarafından `types/` altındaki tiplerle yazıldığı ve firestore.rules alanları doğruladığı için
 * okuma sınırında `as` ile tiplenir.
 */
import { FirebaseError, getApp, getApps, initializeApp } from 'firebase/app'
import type { FirebaseOptions } from 'firebase/app'
import {
  browserLocalPersistence,
  browserSessionPersistence,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import type { Auth, User } from 'firebase/auth'
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  runTransaction,
  setDoc,
  where,
} from 'firebase/firestore'
import type { DocumentData, Firestore, QueryDocumentSnapshot } from 'firebase/firestore'
import type {
  Address,
  AddressInput,
  AppUser,
  AuthService,
  CartItem,
  GiftCard,
  Order,
  OrderInput,
  RegisterInput,
  Review,
  UserDataService,
  UserProfile,
} from '~/types'
import { AppError, toAppError } from '~/utils/app-error'
import { normalizeGiftCode } from '~/utils/gift-card'

export interface FirebasePublicConfig {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
  useEmulator: string
}

const toUser = (u: User): AppUser => ({
  uid: u.uid,
  email: u.email ?? '',
  displayName: u.displayName ?? '',
  emailVerified: u.emailVerified,
})

/** Firestore belge verisini id ile birleştirir. Belgeler bu servis tarafından aynı tiple yazılır. */
function withId<T extends { id: string }>(snap: QueryDocumentSnapshot<DocumentData>): T {
  return { ...snap.data(), id: snap.id } as T
}

/** Firestore `undefined` değer kabul etmez; JSON üzerinden temizlenir */
function clean<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

async function guard<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  }
  catch (error) {
    throw toAppError(error)
  }
}

export class FirebaseAuthService implements AuthService {
  readonly mode = 'firebase' as const
  constructor(private readonly auth: Auth, private readonly db: Firestore) {}

  onChange(callback: (user: AppUser | null) => void) {
    return onAuthStateChanged(this.auth, u => callback(u ? toUser(u) : null))
  }

  signIn(email: string, password: string, remember: boolean) {
    return guard(async () => {
      await setPersistence(this.auth, remember ? browserLocalPersistence : browserSessionPersistence)
      const cred = await signInWithEmailAndPassword(this.auth, email.trim(), password)
      return toUser(cred.user)
    })
  }

  signUp(input: RegisterInput) {
    return guard(async () => {
      const cred = await createUserWithEmailAndPassword(this.auth, input.email.trim(), input.password)
      const displayName = `${input.firstName} ${input.lastName}`.trim()
      await updateProfile(cred.user, { displayName })
      // Profil belgesi (users/{uid}) auth store tarafından UserDataService.saveProfile ile yazılır.
      return { ...toUser(cred.user), displayName }
    })
  }

  signOut() {
    return guard(() => signOut(this.auth))
  }

  sendPasswordReset(email: string) {
    return guard(async () => {
      try {
        await sendPasswordResetEmail(this.auth, email.trim())
      }
      catch (error) {
        // Kullanıcı numaralandırmayı önlemek için "kullanıcı yok" hatası kullanıcıya gösterilmez
        if (toAppError(error).code !== 'auth/user-not-found') throw error
      }
    })
  }

  updateDisplayName(displayName: string) {
    return guard(async () => {
      if (!this.auth.currentUser) throw new Error('not-signed-in')
      await updateProfile(this.auth.currentUser, { displayName })
    })
  }
}

export class FirestoreDataService implements UserDataService {
  readonly mode = 'firebase' as const
  constructor(private readonly db: Firestore) {}

  getProfile(uid: string) {
    return guard(async () => {
      const snap = await getDoc(doc(this.db, 'users', uid))
      return snap.exists() ? (snap.data() as UserProfile) : null
    })
  }

  saveProfile(profile: UserProfile) {
    return guard(() => setDoc(doc(this.db, 'users', profile.uid), clean({ ...profile, updatedAt: new Date().toISOString() })))
  }

  getCart(uid: string) {
    return guard(async () => {
      const snap = await getDoc(doc(this.db, 'carts', uid))
      const items: unknown = snap.exists() ? snap.data().items : []
      return Array.isArray(items) ? (items as CartItem[]) : []
    })
  }

  saveCart(uid: string, items: CartItem[]) {
    return guard(() => setDoc(doc(this.db, 'carts', uid), clean({ userId: uid, items, updatedAt: new Date().toISOString() })))
  }

  getFavorites(uid: string) {
    return guard(async () => {
      const snap = await getDoc(doc(this.db, 'favorites', uid))
      const ids: unknown = snap.exists() ? snap.data().productIds : []
      return Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string') : []
    })
  }

  saveFavorites(uid: string, productIds: string[]) {
    return guard(() => setDoc(doc(this.db, 'favorites', uid), { userId: uid, productIds, updatedAt: new Date().toISOString() }))
  }

  listAddresses(uid: string) {
    return guard(async () => {
      const snap = await getDocs(query(collection(this.db, 'addresses'), where('userId', '==', uid)))
      return snap.docs.map(d => withId<Address>(d)).sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.createdAt.localeCompare(b.createdAt))
    })
  }

  saveAddress(uid: string, input: AddressInput, id?: string) {
    return guard(async () => {
      const existing = await this.listAddresses(uid)
      if (input.isDefault) {
        await Promise.all(existing.filter(a => a.isDefault && a.id !== id).map(a => setDoc(doc(this.db, 'addresses', a.id), { ...a, isDefault: false })))
      }
      const prev = id ? existing.find(a => a.id === id) : undefined
      const base = { ...input, isDefault: input.isDefault || existing.length === 0, userId: uid, createdAt: prev?.createdAt ?? new Date().toISOString() }
      if (id) {
        await setDoc(doc(this.db, 'addresses', id), clean(base))
        return { ...base, id }
      }
      const ref = await addDoc(collection(this.db, 'addresses'), clean(base))
      return { ...base, id: ref.id }
    })
  }

  deleteAddress(_uid: string, id: string) {
    return guard(() => deleteDoc(doc(this.db, 'addresses', id)))
  }

  listOrders(uid: string) {
    return guard(async () => {
      const snap = await getDocs(query(collection(this.db, 'orders'), where('userId', '==', uid)))
      return snap.docs.map(d => withId<Order>(d)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    })
  }

  getOrder(uid: string, id: string) {
    return guard(async () => {
      try {
        const snap = await getDoc(doc(this.db, 'orders', id))
        if (!snap.exists()) return null
        const order = { ...snap.data(), id: snap.id } as Order
        return order.userId === uid ? order : null
      }
      catch (error) {
        // Başka kullanıcıya ait sipariş: kurallar okumayı reddeder → "bulunamadı" olarak ele alınır
        if (error instanceof FirebaseError && error.code === 'permission-denied') return null
        throw error
      }
    })
  }

  createOrder(input: OrderInput) {
    return guard(async () => {
      const createdAt = new Date().toISOString()
      const ref = await addDoc(collection(this.db, 'orders'), clean({ ...input, createdAt }))
      return { ...input, id: ref.id, createdAt }
    })
  }

  listProductReviews(productId: string) {
    return guard(async () => {
      const snap = await getDocs(query(collection(this.db, 'reviews'), where('productId', '==', productId)))
      return snap.docs.map(d => withId<Review>(d)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    })
  }

  listUserReviews(uid: string) {
    return guard(async () => {
      const snap = await getDocs(query(collection(this.db, 'reviews'), where('userId', '==', uid)))
      return snap.docs.map(d => withId<Review>(d)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    })
  }

  addReview(review: Omit<Review, 'id' | 'createdAt'>) {
    return guard(async () => {
      const createdAt = new Date().toISOString()
      const ref = await addDoc(collection(this.db, 'reviews'), clean({ ...review, createdAt }))
      return { ...review, id: ref.id, createdAt }
    })
  }

  deleteReview(_uid: string, id: string) {
    return guard(() => deleteDoc(doc(this.db, 'reviews', id)))
  }

  issueGiftCards(cards: GiftCard[]) {
    return guard(async () => {
      await Promise.all(cards.map(card => setDoc(doc(this.db, 'giftCards', card.code), clean(card))))
    })
  }

  getGiftCard(code: string) {
    return guard(async () => {
      const snap = await getDoc(doc(this.db, 'giftCards', normalizeGiftCode(code)))
      return snap.exists() ? (snap.data() as GiftCard) : null
    })
  }

  /** Bakiye düşümü transaction içinde yapılır (aynı kartın aynı anda iki kez kullanılması önlenir) */
  redeemGiftCard(code: string, amount: number) {
    return guard(() => runTransaction(this.db, async (tx) => {
      const ref = doc(this.db, 'giftCards', normalizeGiftCode(code))
      const snap = await tx.get(ref)
      const card = snap.exists() ? (snap.data() as GiftCard) : null
      if (!card || amount <= 0 || card.balance < amount || card.expiresAt < new Date().toISOString()) {
        throw new AppError('data/gift-card-balance')
      }
      const balance = Math.round((card.balance - amount) * 100) / 100
      tx.update(ref, { balance })
      return balance
    }))
  }
}

export function createFirebaseServices(config: FirebasePublicConfig) {
  const options: FirebaseOptions = {
    apiKey: config.apiKey,
    authDomain: config.authDomain,
    projectId: config.projectId,
    storageBucket: config.storageBucket,
    messagingSenderId: config.messagingSenderId,
    appId: config.appId,
  }
  const app = getApps().length ? getApp() : initializeApp(options)
  const auth = getAuth(app)
  const db = getFirestore(app)
  if (config.useEmulator === 'true') {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
  return { mode: 'firebase' as const, auth: new FirebaseAuthService(auth, db), data: new FirestoreDataService(db) }
}
