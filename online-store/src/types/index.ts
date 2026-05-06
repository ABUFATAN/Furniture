export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  weight: number;
  stock: number;
  image?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ShippingOption {
  id: string;
  name: string;
  courier: 'gosend' | 'grabsend' | 'internal';
  price: number;
  estimatedTime?: string;
  distance?: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingOption: ShippingOption;
  customerAddress: string;
  customerPhone: string;
  customerName: string;
  status: 'pending' | 'paid' | 'processing' | 'shipping' | 'delivered' | 'cancelled';
  paymentStatus: 'unpaid' | 'paid' | 'failed';
  createdAt: string;
  expiresAt: string;
  trackingNumber?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
}

export interface TrackingStatus {
  status: string;
  description: string;
  updatedAt: Date;
  location?: string;
}
