export interface Pizza {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'classic' | 'vegetarian' | 'meat' | 'premium';
  available: boolean;
  ingredients: string[];
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  paymentStatus: 'paid' | 'pending' | 'failed' | 'refunded';
  items: string[];
  customerName: string;
  customerEmail: string;
  deliveryAddress: string;
  estimatedDelivery?: string;
  timestamps?: {
    received?: string;
    kitchen?: string;
    delivery?: string;
    delivered?: string;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  emailVerified: boolean;
  createdAt: Date;
  addresses: Address[];
}

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'promo' | 'system' | 'security';
  read: boolean;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Admin-specific interfaces and mock data (temporary UI data — not real backend)
// ---------------------------------------------------------------------------

export type IngredientCategory = 'base' | 'sauce' | 'cheese' | 'vegetable';

export interface InventoryItem {
  id: string;
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: 'kg' | 'pieces' | 'liters' | 'packs';
  threshold: number;
  costPerUnit: number;
  lastUpdated: string;
  supplier: string;
}

export interface PaymentTransaction {
  id: string;
  transactionId: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  paymentStatus: 'paid' | 'pending' | 'failed' | 'refunded';
  paymentMethod: 'sslcommerz' | 'cash' | 'card';
  sslcommerzReference?: string;
  paymentDate: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Blocked';
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string;
  createdAt: string;
  emailVerified: boolean;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: 'stock' | 'order' | 'system' | 'security';
  priority: 'low' | 'medium' | 'high' | 'critical';
  read: boolean;
  createdAt: string;
}

export interface ReportData {
  date: string;
  revenue: number;
  orders: number;
  customers: number;
}

export interface PizzaManagementItem {
  id: string;
  name: string;
  category: string;
  price: number;
  available: boolean;
  image: string;
  description: string;
  createdAt: string;
}
