import type {
  Address,
  AddressInput,
  AppUser,
  CartItem,
  GiftCard,
  Order,
  OrderInput,
  RegisterInput,
  Review,
  UserProfile,
} from './commerce'

/** Uygulamanın çalıştığı veri modu */
export type DataMode = 'firebase' | 'local'

/**
 * Kimlik doğrulama servisi sözleşmesi.
 * - FirebaseAuthService: Firebase Authentication (e-posta/şifre)
 * - LocalAuthService: Firebase yapılandırılmadığında tarayıcıda çalışan demo sürüm
 */
export interface AuthService {
  readonly mode: DataMode
  onChange(callback: (user: AppUser | null) => void): () => void
  signIn(email: string, password: string, remember: boolean): Promise<AppUser>
  signUp(input: RegisterInput): Promise<AppUser>
  signOut(): Promise<void>
  sendPasswordReset(email: string): Promise<void>
  updateDisplayName(displayName: string): Promise<void>
}

/**
 * Kullanıcıya özel veri servisi (Firestore koleksiyonları):
 * users, carts, favorites, addresses, orders, reviews
 */
export interface UserDataService {
  readonly mode: DataMode
  getProfile(uid: string): Promise<UserProfile | null>
  saveProfile(profile: UserProfile): Promise<void>
  getCart(uid: string): Promise<CartItem[]>
  saveCart(uid: string, items: CartItem[]): Promise<void>
  getFavorites(uid: string): Promise<string[]>
  saveFavorites(uid: string, productIds: string[]): Promise<void>
  listAddresses(uid: string): Promise<Address[]>
  saveAddress(uid: string, input: AddressInput, id?: string): Promise<Address>
  deleteAddress(uid: string, id: string): Promise<void>
  listOrders(uid: string): Promise<Order[]>
  getOrder(uid: string, id: string): Promise<Order | null>
  createOrder(input: OrderInput): Promise<Order>
  listProductReviews(productId: string): Promise<Review[]>
  listUserReviews(uid: string): Promise<Review[]>
  addReview(review: Omit<Review, 'id' | 'createdAt'>): Promise<Review>
  deleteReview(uid: string, id: string): Promise<void>
  /** Ödenmiş siparişin hediye kartlarını kaydeder */
  issueGiftCards(cards: GiftCard[]): Promise<void>
  /** Koda göre hediye kartı (yoksa null) */
  getGiftCard(code: string): Promise<GiftCard | null>
  /** Bakiyeden düşer; yeni bakiyeyi döndürür (yetersizse data/gift-card-balance) */
  redeemGiftCard(code: string, amount: number): Promise<number>
}

/** Bir işlemin tipli hata kodu (Firebase hata kodları buna eşlenir) */
export type AppErrorCode =
  | 'auth/invalid-credentials'
  | 'auth/email-already-in-use'
  | 'auth/weak-password'
  | 'auth/user-not-found'
  | 'auth/too-many-requests'
  | 'auth/network'
  | 'data/permission-denied'
  | 'data/not-found'
  | 'data/gift-card-balance'
  | 'data/coupon-first-order'
  | 'unknown'
