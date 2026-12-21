/**
 * Yerel demo modu (Firebase yapılandırılmadığında).
 * Firebase servisleriyle AYNI arayüzü (AuthService, UserDataService) uygular; veriler localStorage'da tutulur.
 * Amaç: `npm install && npm run dev` sonrasında proje hiçbir anahtar gerektirmeden çalışabilsin.
 */
import type {
  Address,
  AddressInput,
  AppUser,
  AuthService,
  CartItem,
  Order,
  OrderInput,
  RegisterInput,
  Review,
  UserDataService,
  UserProfile,
  GiftCard,
} from '~/types'
import { AppError } from '~/utils/app-error'
import { normalizeGiftCode } from '~/utils/gift-card'
import { readStorage, STORAGE_KEYS, writeStorage } from '~/utils/storage'
import { isStrongPassword } from '~/utils/validators'
import { DEMO_USER, demoAddresses, demoOrders, demoProfile, demoReviews } from './seed'

interface LocalAccount {
  uid: string
  email: string
  displayName: string
  salt: string
  passwordHash: string
}

interface LocalDb {
  version: 2
  accounts: LocalAccount[]
  profiles: Record<string, UserProfile>
  carts: Record<string, CartItem[]>
  favorites: Record<string, string[]>
  addresses: Address[]
  orders: Order[]
  reviews: Review[]
  /** Eski kayıtlarda bulunmayabilir */
  giftCards?: GiftCard[]
}

interface Session {
  uid: string
}

const SIMULATED_LATENCY = 250
const wait = (ms = SIMULATED_LATENCY) => new Promise(resolve => setTimeout(resolve, ms))
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
}

function isLocalDb(value: unknown): value is LocalDb {
  return typeof value === 'object' && value !== null && 'version' in value && value.version === 2 && 'accounts' in value
}

async function createSeedDb(): Promise<LocalDb> {
  const uid = 'demo-user'
  const salt = 'demo-salt'
  return {
    version: 2,
    accounts: [{ uid, email: DEMO_USER.email, displayName: `${DEMO_USER.firstName} ${DEMO_USER.lastName}`, salt, passwordHash: await hashPassword(DEMO_USER.password, salt) }],
    profiles: { [uid]: demoProfile(uid) },
    carts: {},
    favorites: { [uid]: ['p001', 'p072'] },
    addresses: demoAddresses(uid),
    orders: demoOrders(uid),
    reviews: demoReviews(uid),
  }
}

class LocalStore {
  private db: LocalDb | null = null

  async load(): Promise<LocalDb> {
    if (this.db) return this.db
    const stored = readStorage<LocalDb | null>(STORAGE_KEYS.localDb, null, isLocalDb)
    this.db = stored ?? (await createSeedDb())
    if (!stored) this.save()
    return this.db
  }

  save() {
    if (this.db) writeStorage(STORAGE_KEYS.localDb, this.db)
  }
}

function readSession(): Session | null {
  if (!import.meta.client) return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.localSession) ?? window.sessionStorage.getItem(STORAGE_KEYS.localSession)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed === 'object' && parsed !== null && 'uid' in parsed && typeof parsed.uid === 'string') return { uid: parsed.uid }
    return null
  }
  catch {
    return null
  }
}

function writeSession(session: Session | null, remember = true) {
  if (!import.meta.client) return
  window.localStorage.removeItem(STORAGE_KEYS.localSession)
  window.sessionStorage.removeItem(STORAGE_KEYS.localSession)
  if (session) (remember ? window.localStorage : window.sessionStorage).setItem(STORAGE_KEYS.localSession, JSON.stringify(session))
}

const toUser = (a: LocalAccount): AppUser => ({ uid: a.uid, email: a.email, displayName: a.displayName, emailVerified: true })

export class LocalAuthService implements AuthService {
  readonly mode = 'local' as const
  private listeners = new Set<(user: AppUser | null) => void>()

  constructor(private readonly store: LocalStore) {}

  private async current(): Promise<AppUser | null> {
    const session = readSession()
    if (!session) return null
    const db = await this.store.load()
    const account = db.accounts.find(a => a.uid === session.uid)
    return account ? toUser(account) : null
  }

  private async emit() {
    const user = await this.current()
    this.listeners.forEach(cb => cb(user))
  }

  onChange(callback: (user: AppUser | null) => void): () => void {
    this.listeners.add(callback)
    void this.current().then(callback)
    return () => this.listeners.delete(callback)
  }

  async signIn(email: string, password: string, remember: boolean): Promise<AppUser> {
    await wait()
    const db = await this.store.load()
    const account = db.accounts.find(a => a.email.toLowerCase() === email.trim().toLowerCase())
    if (!account || account.passwordHash !== (await hashPassword(password, account.salt))) {
      throw new AppError('auth/invalid-credentials')
    }
    writeSession({ uid: account.uid }, remember)
    await this.emit()
    return toUser(account)
  }

  async signUp(input: RegisterInput): Promise<AppUser> {
    await wait()
    const db = await this.store.load()
    const email = input.email.trim().toLowerCase()
    if (db.accounts.some(a => a.email === email)) throw new AppError('auth/email-already-in-use')
    if (!isStrongPassword(input.password)) throw new AppError('auth/weak-password')
    const salt = newId('salt')
    const account: LocalAccount = {
      uid: newId('user'),
      email,
      displayName: `${input.firstName} ${input.lastName}`.trim(),
      salt,
      passwordHash: await hashPassword(input.password, salt),
    }
    db.accounts.push(account)
    this.store.save()
    writeSession({ uid: account.uid }, true)
    await this.emit()
    return toUser(account)
  }

  async signOut(): Promise<void> {
    writeSession(null)
    await this.emit()
  }

  async sendPasswordReset(_email: string): Promise<void> {
    // Demo modunda e-posta gönderilmez; kullanıcı numaralandırmayı önlemek için her durumda başarılı döner.
    await wait()
  }

  async updateDisplayName(displayName: string): Promise<void> {
    const session = readSession()
    const db = await this.store.load()
    const account = db.accounts.find(a => a.uid === session?.uid)
    if (!account) throw new AppError('data/permission-denied')
    account.displayName = displayName
    this.store.save()
    await this.emit()
  }
}

export class LocalDataService implements UserDataService {
  readonly mode = 'local' as const

  constructor(private readonly store: LocalStore) {}

  /** Firestore güvenlik kurallarının yerel karşılığı: kullanıcı yalnızca kendi verisine erişir */
  private assertOwner(uid: string) {
    const session = readSession()
    if (!session || session.uid !== uid) throw new AppError('data/permission-denied')
  }

  async getProfile(uid: string) {
    this.assertOwner(uid)
    const db = await this.store.load()
    return db.profiles[uid] ?? null
  }

  async saveProfile(profile: UserProfile) {
    this.assertOwner(profile.uid)
    const db = await this.store.load()
    db.profiles[profile.uid] = { ...profile, updatedAt: new Date().toISOString() }
    this.store.save()
  }

  async getCart(uid: string) {
    this.assertOwner(uid)
    return (await this.store.load()).carts[uid] ?? []
  }

  async saveCart(uid: string, items: CartItem[]) {
    this.assertOwner(uid)
    const db = await this.store.load()
    db.carts[uid] = items
    this.store.save()
  }

  async getFavorites(uid: string) {
    this.assertOwner(uid)
    return (await this.store.load()).favorites[uid] ?? []
  }

  async saveFavorites(uid: string, productIds: string[]) {
    this.assertOwner(uid)
    const db = await this.store.load()
    db.favorites[uid] = productIds
    this.store.save()
  }

  async listAddresses(uid: string) {
    this.assertOwner(uid)
    await wait(120)
    const db = await this.store.load()
    return db.addresses.filter(a => a.userId === uid).sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
  }

  async saveAddress(uid: string, input: AddressInput, id?: string) {
    this.assertOwner(uid)
    await wait()
    const db = await this.store.load()
    if (input.isDefault) db.addresses.filter(a => a.userId === uid).forEach((a) => { a.isDefault = false })
    const existing = id ? db.addresses.find(a => a.id === id && a.userId === uid) : undefined
    const hasAny = db.addresses.some(a => a.userId === uid)
    const address: Address = existing
      ? { ...existing, ...input }
      : { ...input, isDefault: input.isDefault || !hasAny, id: newId('addr'), userId: uid, createdAt: new Date().toISOString() }
    db.addresses = existing ? db.addresses.map(a => (a.id === address.id ? address : a)) : [...db.addresses, address]
    this.store.save()
    return address
  }

  async deleteAddress(uid: string, id: string) {
    this.assertOwner(uid)
    const db = await this.store.load()
    db.addresses = db.addresses.filter(a => !(a.id === id && a.userId === uid))
    this.store.save()
  }

  async listOrders(uid: string) {
    this.assertOwner(uid)
    await wait(150)
    const db = await this.store.load()
    return db.orders.filter(o => o.userId === uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  async getOrder(uid: string, id: string) {
    this.assertOwner(uid)
    const db = await this.store.load()
    return db.orders.find(o => o.id === id && o.userId === uid) ?? null
  }

  async createOrder(input: OrderInput) {
    this.assertOwner(input.userId)
    await wait(600)
    const db = await this.store.load()
    const order: Order = { ...input, id: newId('order'), createdAt: new Date().toISOString() }
    db.orders.push(order)
    this.store.save()
    return order
  }

  async listProductReviews(productId: string) {
    const db = await this.store.load()
    return db.reviews.filter(r => r.productId === productId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  async listUserReviews(uid: string) {
    this.assertOwner(uid)
    const db = await this.store.load()
    return db.reviews.filter(r => r.userId === uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  async addReview(review: Omit<Review, 'id' | 'createdAt'>) {
    this.assertOwner(review.userId)
    await wait()
    const db = await this.store.load()
    const created: Review = { ...review, id: newId('review'), createdAt: new Date().toISOString() }
    db.reviews.push(created)
    this.store.save()
    return created
  }

  async deleteReview(uid: string, id: string) {
    this.assertOwner(uid)
    const db = await this.store.load()
    db.reviews = db.reviews.filter(r => !(r.id === id && r.userId === uid))
    this.store.save()
  }

  async issueGiftCards(cards: GiftCard[]) {
    for (const card of cards) this.assertOwner(card.purchaserId)
    const db = await this.store.load()
    db.giftCards = [...(db.giftCards ?? []), ...cards]
    this.store.save()
  }

  async getGiftCard(code: string) {
    await wait(200)
    const db = await this.store.load()
    return db.giftCards?.find(c => c.code === normalizeGiftCode(code)) ?? null
  }

  async redeemGiftCard(code: string, amount: number) {
    const db = await this.store.load()
    const card = db.giftCards?.find(c => c.code === normalizeGiftCode(code))
    if (!card || amount <= 0 || card.balance < amount || card.expiresAt < new Date().toISOString()) {
      throw new AppError('data/gift-card-balance')
    }
    card.balance = Math.round((card.balance - amount) * 100) / 100
    this.store.save()
    return card.balance
  }
}

export function createLocalServices() {
  const store = new LocalStore()
  return { mode: 'local' as const, auth: new LocalAuthService(store), data: new LocalDataService(store) }
}
