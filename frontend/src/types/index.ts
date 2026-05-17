export type VipLevel = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
export type KycStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type DocumentStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'BLOCKED';
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface ApiMeta {
  status_code: number;
  timestamp: string;
  pagination?: { offset: number; limit: number; total_items: number };
}

export interface ApiResponse<T> {
  data: T;
  meta: ApiMeta;
}

export interface User {
  id: string;
  username?: string | null;
  phone?: string | null;
  phoneVerifiedAt?: string | null;
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  email?: string | null;
  nationalId?: string | null;
  dateOfBirth?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  avatarUrl?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  fullAddress?: string | null;
  postalCode?: string | null;
  phoneVerified: boolean;
  emailVerified: boolean;
  kycStatus: KycStatus;
  documentStatus: DocumentStatus;
  accountStatus: AccountStatus;
  walletBalance: number;
  totalPurchaseAmount: number;
  loyaltyPoints: number;
  vipLevel: VipLevel;
  preferredGoldColor?: string | null;
  preferredGoldStyle?: string | null;
}

export interface GoldPriceCurrent {
  pricePerGram18k: number;
  pricePerGram21k: number;
  pricePerGram22k: number;
  pricePerGram24k: number;
  currency: string;
  source: 'API' | 'MANUAL';
  updatedAt: string;
}

export interface GoldPriceHistoryPoint {
  id: string;
  pricePerGram24k: number;
  pricePerGram18k: number;
  source: string;
  createdAt: string;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  sku?: string | null;
  basePrice?: number | null;
  salePrice?: number | null;
  hasDiscount: boolean;
  availability: string;
  primaryImage?: string | null;
  ratingAverage?: number | null;
  ratingCount?: number;
  stockQuantity?: number;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image?: string | null;
  unitPrice: number;
  quantity: number;
  variantId?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  discountAmount: number;
  itemCount: number;
  createdAt: string;
  items?: OrderItem[];
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  image?: string | null;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  title?: string | null;
  body: string;
  rating: number;
  status: string;
  adminReply?: string | null;
  adminRepliedAt?: string | null;
  createdAt: string;
  product?: { name: string; slug: string };
}

export interface Question {
  id: string;
  productId: string;
  question: string;
  answer?: string | null;
  answeredAt?: string | null;
  status: string;
  createdAt: string;
}

export interface DiscountUse {
  id: string;
  code: string;
  value: number;
  usedAt: string;
  type: string;
}

export interface DiscountValidation {
  valid: boolean;
  code: string;
  value: number;
  type: string;
  message?: string;
}

/** پاسخ API اعتبارسنجی تخفیف */
export interface DiscountValidationApi {
  isValid: boolean;
  reason: string | null;
  discountType: string | null;
  discountValue: number | null;
  code: string | null;
}

/** پاسخ API اعمال تخفیف */
export interface DiscountApplyApi {
  discountType: string;
  discountValue: number;
  code: string;
}
