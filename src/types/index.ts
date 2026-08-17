export type UserRole = "buyer" | "seller";

export type QuantitySize = "small" | "medium" | "large";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY"
  | "DELIVERED"
  | "CANCELLED";

export interface Market {
  id: string;
  name: string;
}

export interface SellerInfo {
  id: string;
  name: string;
  market: string;
  initials: string;
  rating: number;
  reviewsCount: number;
  phone: string;
  badge?: string;
}

export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  marketId: string;
  marketName: string;
  imageUrl: string;
  category: string;
  unit: string;
  organic: boolean;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  createdAt: number;
}

export type ProductInput = Omit<
  Product,
  "id" | "createdAt" | "rating" | "reviewsCount" | "inStock"
>;

export interface CartItem {
  product: Product;
  quantity: number;
  selectedPrice: number;
  sellerId: string;
  sellerName: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantitySize: QuantitySize;
  productPrice: number;
  deliveryFee: number;
  total: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerAddress: string;
  sellerId: string;
  sellerName: string;
  sourceMarketId: string;
  destinationMarketId: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: number;
  inventoryAdjusted?: boolean;
}

export interface NewOrder {
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerAddress: string;
  sellerId: string;
  sellerName: string;
  sourceMarketId: string;
  destinationMarketId: string;
  items: OrderItem[];
}

export interface AuthUser {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
}

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}
