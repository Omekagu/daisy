export interface User {
  id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller' | 'admin';
  phone?: string;
  avatar?: string;
}

export interface ProductSpec {
  key: string;
  value: string;
}

export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  wholesalePrice?: number;
  minimumWholesaleQty?: number;
  flashSaleEndsAt?: string;
  category: string;
  hairType: 'human' | 'synthetic';
  length?: number;
  texture: string;
  color: string;
  sizes?: string[];
  specs?: ProductSpec[];
  images: string[];
  stock: number;
  seller: { _id: string; name: string; email?: string; phone?: string };
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  featured: boolean;
  reviews: Review[];
  avgRating: number;
  numReviews: number;
  createdAt: string;
}

export interface TrackingUpdate {
  _id?: string;
  status: string;
  note: string;
  location?: string;
  timestamp: string;
}

export interface OrderTracking {
  courier?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  updates: TrackingUpdate[];
}

export interface Wig {
  _id: string;
  title: string;
  description: string;
  rentalPricePerDay: number;
  depositAmount: number;
  category: string;
  hairType: 'human' | 'synthetic';
  length?: number;
  texture: string;
  color: string;
  images: string[];
  isAvailable: boolean;
  owner: { _id: string; name: string; email?: string; phone?: string };
  reviews: Review[];
  avgRating: number;
  numReviews: number;
  createdAt: string;
}

export interface Review {
  _id?: string;
  user: string | { _id: string; name: string };
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  isWholesale: boolean;
  stock: number;
  wholesalePrice?: number;
  minimumWholesaleQty?: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country?: string;
}

export interface Order {
  _id: string;
  buyer: User | string;
  items: Array<{
    product: string;
    seller: string;
    title: string;
    image: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  status: 'pending' | 'paid' | 'confirmed' | 'packed' | 'dispatched' | 'in-transit' | 'out-for-delivery' | 'delivered' | 'cancelled' | 'return-requested' | 'returned';
  isPaid: boolean;
  isWholesale: boolean;
  paymentReference?: string;
  shippingAddress: Address;
  tracking?: OrderTracking;
  deliveredAt?: string;
  createdAt: string;
}

export interface Rental {
  _id: string;
  renter: User | string;
  wig: Wig | string;
  startDate: string;
  endDate: string;
  totalDays: number;
  rentalFee: number;
  depositAmount: number;
  totalAmount: number;
  status: 'pending' | 'active' | 'returned' | 'overdue' | 'cancelled';
  isPaid: boolean;
  depositRefunded: boolean;
  paymentReference?: string;
  returnedAt?: string;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: PaginationMeta;
}

export interface WigsResponse {
  wigs: Wig[];
  pagination: PaginationMeta;
}

export type OrderStatus = Order['status'];
export type RentalStatus = Rental['status'];

export type ProductStatus = Product['status'];
