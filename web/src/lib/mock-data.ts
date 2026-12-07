/**
 * Temporary mock data for Customer Dashboard UI development.
 *
 * NOTE: This file contains placeholder data only. It is NOT a backend API.
 * Replace these with real API calls once the Express backend endpoints are available.
 * All data is clearly marked as temporary for UI development purposes.
 */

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
// Temporary placeholder data — replace with real API integration
// ---------------------------------------------------------------------------

export const MOCK_PIZZAS: Pizza[] = [
  {
    id: '1',
    name: 'Margherita Classic',
    description: 'Fresh mozzarella, tomato sauce, basil, and extra virgin olive oil.',
    price: 12.99,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&q=80',
    category: 'classic',
    available: true,
    ingredients: ['Mozzarella', 'Tomato Sauce', 'Basil', 'Olive Oil'],
  },
  {
    id: '2',
    name: 'Pepperoni Fire',
    description: 'Spicy pepperoni, mozzarella, tomato sauce, and chili flakes.',
    price: 15.99,
    image: 'https://images.unsplash.com/photo-1574107087740-2210e9628d26?w=500&q=80',
    category: 'meat',
    available: true,
    ingredients: ['Pepperoni', 'Mozzarella', 'Tomato Sauce', 'Chili Flakes'],
  },
  {
    id: '3',
    name: 'Veggie Garden',
    description: 'Bell peppers, mushrooms, onions, olives, and mozzarella.',
    price: 14.49,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80',
    category: 'vegetarian',
    available: true,
    ingredients: ['Bell Peppers', 'Mushrooms', 'Onions', 'Olives', 'Mozzarella'],
  },
  {
    id: '4',
    name: 'BBQ Chicken',
    description: 'Grilled chicken, BBQ sauce, red onions, and cilantro.',
    price: 16.99,
    image: 'https://images.unsplash.com/photo-15652996249e4-6fb043b3463b?w=500&q=80',
    category: 'premium',
    available: true,
    ingredients: ['Grilled Chicken', 'BBQ Sauce', 'Red Onions', 'Cilantro', 'Mozzarella'],
  },
  {
    id: '5',
    name: 'Meat Lovers',
    description: 'Pepperoni, sausage, bacon, ham, and ground beef.',
    price: 17.99,
    image: 'https://images.unsplash.com/photo-1529257828012-89342c9b83e6?w=500&q=80',
    category: 'meat',
    available: false,
    ingredients: ['Pepperoni', 'Sausage', 'Bacon', 'Ham', 'Ground Beef'],
  },
  {
    id: '6',
    name: 'Supreme Deluxe',
    description: 'Pepperoni, sausage, peppers, onions, olives, mushrooms, and mozzarella.',
    price: 18.99,
    image: 'https://images.unsplash.com/photo-1569614871228-662211a6e015?w=500&q=80',
    category: 'premium',
    available: true,
    ingredients: ['Pepperoni', 'Sausage', 'Peppers', 'Onions', 'Olives', 'Mushrooms', 'Mozzarella'],
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord_001',
    orderNumber: 'PD-1001',
    date: '2026-12-05T18:30:00Z',
    total: 28.98,
    status: 'delivered',
    paymentStatus: 'paid',
    items: ['Margherita Classic', 'Pepsi'],
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    deliveryAddress: '123 Main St, Apt 4B, New York, NY 10001',
    timestamps: {
      received: '2026-12-05T18:30:00Z',
      kitchen: '2026-12-05T18:35:00Z',
      delivery: '2026-12-05T19:05:00Z',
      delivered: '2026-12-05T19:15:00Z',
    },
  },
  {
    id: 'ord_002',
    orderNumber: 'PD-1002',
    date: '2026-12-03T12:15:00Z',
    total: 34.97,
    status: 'out_for_delivery',
    paymentStatus: 'paid',
    items: ['Pepperoni Fire', 'Garlic Bread', 'Cola'],
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    deliveryAddress: '123 Main St, Apt 4B, New York, NY 10001',
    timestamps: {
      received: '2026-12-03T12:15:00Z',
      kitchen: '2026-12-03T12:20:00Z',
      delivery: '2026-12-03T12:50:00Z',
    },
  },
  {
    id: 'ord_003',
    orderNumber: 'PD-1003',
    date: '2026-12-01T19:45:00Z',
    total: 22.49,
    status: 'preparing',
    paymentStatus: 'paid',
    items: ['Veggie Garden', 'Iced Tea'],
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    deliveryAddress: '123 Main St, Apt 4B, New York, NY 10001',
    timestamps: {
      received: '2026-12-01T19:45:00Z',
      kitchen: '2026-12-01T19:50:00Z',
    },
  },
  {
    id: 'ord_004',
    orderNumber: 'PD-1004',
    date: '2026-11-28T20:00:00Z',
    total: 41.50,
    status: 'cancelled',
    paymentStatus: 'refunded',
    items: ['BBQ Chicken', 'Chocolate Lava Cake', 'Water'],
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    deliveryAddress: '123 Main St, Apt 4B, New York, NY 10001',
    timestamps: {
      received: '2026-11-28T20:00:00Z',
      kitchen: '2026-11-28T20:05:00Z',
    },
  },
];

export const MOCK_USER: User = {
  id: 'user_001',
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'CUSTOMER',
  image: null,
  emailVerified: true,
  createdAt: new Date('2026-10-01'),
  addresses: [
    {
      id: 'addr_001',
      label: 'Home',
      street: '123 Main St, Apt 4B',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
      isDefault: true,
    },
    {
      id: 'addr_002',
      label: 'Work',
      street: '456 Office Blvd, Suite 200',
      city: 'New York',
      state: 'NY',
      zipCode: '10002',
      country: 'USA',
      isDefault: false,
    },
  ],
};

export const MOCK_ADDRESSES: Address[] = MOCK_USER.addresses;

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif_001',
    title: 'Order Delivered',
    message: 'Your order PD-1001 has been delivered successfully.',
    type: 'order',
    read: false,
    createdAt: '2026-12-05T19:15:00Z',
  },
  {
    id: 'notif_002',
    title: 'Order Out for Delivery',
    message: 'Your order PD-1002 is on its way to you.',
    type: 'order',
    read: false,
    createdAt: '2026-12-03T12:50:00Z',
  },
  {
    id: 'notif_003',
    title: 'Weekend Deal',
    message: '20% off all pizzas this weekend! Use code WEEKEND20.',
    type: 'promo',
    read: true,
    createdAt: '2026-12-02T10:00:00Z',
  },
  {
    id: 'notif_004',
    title: 'Password Changed',
    message: 'Your account password was successfully updated.',
    type: 'security',
    read: true,
    createdAt: '2026-11-28T14:30:00Z',
  },
];

// ---------------------------------------------------------------------------
// Pizza Builder ingredient data (temporary UI data — not real prices)
// ---------------------------------------------------------------------------

export const BASES = [
  { id: 'thin', name: 'Thin Crust', price: 0, description: 'Crispy and light' },
  { id: 'classic', name: 'Classic Crust', price: 1, description: 'Traditional hand-tossed' },
  { id: 'pan', name: 'Pan Crust', price: 2, description: 'Thick and buttery' },
  { id: 'stuffed', name: 'Stuffed Crust', price: 3, description: 'Cheese-filled edge' },
  { id: 'cauliflower', name: 'Cauliflower Crust', price: 3, description: 'Gluten-free alternative' },
];

export const SAUCES = [
  { id: 'tomato', name: 'Tomato Sauce', price: 0, description: 'Classic marinara' },
  { id: 'bbq', name: 'BBQ Sauce', price: 1, description: 'Smoky and sweet' },
  { id: 'alfredo', name: 'Alfredo Sauce', price: 1, description: 'Creamy garlic' },
  { id: 'pesto', name: 'Pesto Sauce', price: 1, description: 'Herb and basil' },
  { id: 'buffalo', name: 'Buffalo Sauce', price: 1, description: 'Spicy and tangy' },
];

export const CHEESES = [
  { id: 'mozzarella', name: 'Mozzarella', price: 0, description: 'Fresh mozzarella' },
  { id: 'cheddar', name: 'Cheddar', price: 1, description: 'Sharp cheddar' },
  { id: 'parmesan', name: 'Parmesan', price: 1, description: 'Aged parmesan' },
  { id: 'ricotta', name: 'Ricotta', price: 1, description: 'Creamy ricotta' },
  { id: 'vegan', name: 'Vegan Cheese', price: 2, description: 'Plant-based alternative' },
];

export const VEGETABLES = [
  { id: 'pepperoni', name: 'Pepperoni', price: 1.5, type: 'meat' as const },
  { id: 'mushrooms', name: 'Mushrooms', price: 1, type: 'vegetable' as const },
  { id: 'onions', name: 'Onions', price: 0.75, type: 'vegetable' as const },
  { id: 'peppers', name: 'Bell Peppers', price: 1, type: 'vegetable' as const },
  { id: 'olives', name: 'Black Olives', price: 1, type: 'vegetable' as const },
  { id: 'basil', name: 'Fresh Basil', price: 1, type: 'vegetable' as const },
  { id: 'jalapenos', name: 'Jalapeños', price: 0.75, type: 'vegetable' as const },
  { id: 'spinach', name: 'Spinach', price: 1, type: 'vegetable' as const },
];

/**
 * Calculate pizza builder total price.
 * Temporary pricing logic — replace with real backend pricing.
 */
export function calculatePizzaBuilderPrice(
  baseId: string,
  sauceId: string,
  cheeseId: string,
  vegetableIds: string[]
): number {
  const base = BASES.find((b) => b.id === baseId)?.price ?? 0;
  const sauce = SAUCES.find((s) => s.id === sauceId)?.price ?? 0;
  const cheese = CHEESES.find((c) => c.id === cheeseId)?.price ?? 0;
  const vegetables = vegetableIds.reduce(
    (sum, id) => sum + (VEGETABLES.find((v) => v.id === id)?.price ?? 0),
    0
  );
  return base + sauce + cheese + vegetables;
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

// ---------------------------------------------------------------------------
// Temporary admin mock data — replace with real API integration
// ---------------------------------------------------------------------------

export const MOCK_ADMIN_ORDERS: PaymentTransaction[] = [
  {
    id: 'pay_001',
    transactionId: 'SC_TXN_20261205_001',
    orderId: 'ord_001',
    orderNumber: 'PD-1001',
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    amount: 28.98,
    currency: 'USD',
    paymentStatus: 'paid',
    paymentMethod: 'sslcommerz',
    sslcommerzReference: 'SSL_20261205_183000_001',
    paymentDate: '2026-12-05T18:30:00Z',
  },
  {
    id: 'pay_002',
    transactionId: 'SC_TXN_20261203_002',
    orderId: 'ord_002',
    orderNumber: 'PD-1002',
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    amount: 34.97,
    currency: 'USD',
    paymentStatus: 'paid',
    paymentMethod: 'sslcommerz',
    sslcommerzReference: 'SSL_20261203_121500_002',
    paymentDate: '2026-12-03T12:15:00Z',
  },
  {
    id: 'pay_003',
    transactionId: 'SC_TXN_20261201_003',
    orderId: 'ord_003',
    orderNumber: 'PD-1003',
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    amount: 22.49,
    currency: 'USD',
    paymentStatus: 'paid',
    paymentMethod: 'sslcommerz',
    sslcommerzReference: 'SSL_20261201_194500_003',
    paymentDate: '2026-12-01T19:45:00Z',
  },
  {
    id: 'pay_004',
    transactionId: 'SC_TXN_20261128_004',
    orderId: 'ord_004',
    orderNumber: 'PD-1004',
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    amount: 41.50,
    currency: 'USD',
    paymentStatus: 'refunded',
    paymentMethod: 'sslcommerz',
    sslcommerzReference: 'SSL_20261128_200000_004',
    paymentDate: '2026-11-28T20:00:00Z',
  },
];

export const MOCK_ADMIN_INVENTORY: InventoryItem[] = [
  {
    id: 'inv_001',
    name: 'Thin Crust Dough',
    category: 'base',
    quantity: 12.5,
    unit: 'kg',
    threshold: 5,
    costPerUnit: 2.50,
    lastUpdated: '2026-12-05T10:00:00Z',
    supplier: 'FreshDough Co.',
  },
  {
    id: 'inv_002',
    name: 'Classic Crust Dough',
    category: 'base',
    quantity: 8.0,
    unit: 'kg',
    threshold: 5,
    costPerUnit: 2.00,
    lastUpdated: '2026-12-05T10:00:00Z',
    supplier: 'FreshDough Co.',
  },
  {
    id: 'inv_003',
    name: 'Pan Crust Dough',
    category: 'base',
    quantity: 3.0,
    unit: 'kg',
    threshold: 5,
    costPerUnit: 3.00,
    lastUpdated: '2026-12-04T14:30:00Z',
    supplier: 'FreshDough Co.',
  },
  {
    id: 'inv_004',
    name: 'Stuffed Crust Dough',
    category: 'base',
    quantity: 1.5,
    unit: 'kg',
    threshold: 5,
    costPerUnit: 3.50,
    lastUpdated: '2026-12-03T16:00:00Z',
    supplier: 'FreshDough Co.',
  },
  {
    id: 'inv_005',
    name: 'Tomato Sauce',
    category: 'sauce',
    quantity: 15.0,
    unit: 'liters',
    threshold: 10,
    costPerUnit: 4.00,
    lastUpdated: '2026-12-05T09:00:00Z',
    supplier: 'SauceMakers Inc.',
  },
  {
    id: 'inv_006',
    name: 'BBQ Sauce',
    category: 'sauce',
    quantity: 8.0,
    unit: 'liters',
    threshold: 8,
    costPerUnit: 5.00,
    lastUpdated: '2026-12-05T09:00:00Z',
    supplier: 'SauceMakers Inc.',
  },
  {
    id: 'inv_007',
    name: 'Alfredo Sauce',
    category: 'sauce',
    quantity: 2.0,
    unit: 'liters',
    threshold: 5,
    costPerUnit: 6.00,
    lastUpdated: '2026-12-02T11:00:00Z',
    supplier: 'SauceMakers Inc.',
  },
  {
    id: 'inv_008',
    name: 'Mozzarella Cheese',
    category: 'cheese',
    quantity: 20.0,
    unit: 'kg',
    threshold: 10,
    costPerUnit: 8.00,
    lastUpdated: '2026-12-05T08:00:00Z',
    supplier: 'DairyFresh Ltd.',
  },
  {
    id: 'inv_009',
    name: 'Cheddar Cheese',
    category: 'cheese',
    quantity: 12.0,
    unit: 'kg',
    threshold: 8,
    costPerUnit: 7.50,
    lastUpdated: '2026-12-05T08:00:00Z',
    supplier: 'DairyFresh Ltd.',
  },
  {
    id: 'inv_010',
    name: 'Vegan Cheese',
    category: 'cheese',
    quantity: 1.0,
    unit: 'kg',
    threshold: 5,
    costPerUnit: 12.00,
    lastUpdated: '2026-11-30T09:00:00Z',
    supplier: 'DairyFresh Ltd.',
  },
  {
    id: 'inv_011',
    name: 'Bell Peppers',
    category: 'vegetable',
    quantity: 25.0,
    unit: 'kg',
    threshold: 10,
    costPerUnit: 3.00,
    lastUpdated: '2026-12-05T07:00:00Z',
    supplier: 'GreenHarvest Farms.',
  },
  {
    id: 'inv_012',
    name: 'Mushrooms',
    category: 'vegetable',
    quantity: 4.0,
    unit: 'kg',
    threshold: 5,
    costPerUnit: 6.00,
    lastUpdated: '2026-12-04T10:00:00Z',
    supplier: 'GreenHarvest Farms.',
  },
  {
    id: 'inv_013',
    name: 'Black Olives',
    category: 'vegetable',
    quantity: 18.0,
    unit: 'kg',
    threshold: 8,
    costPerUnit: 9.00,
    lastUpdated: '2026-12-05T07:00:00Z',
    supplier: 'GreenHarvest Farms.',
  },
];

export const MOCK_ADMIN_CUSTOMERS: Customer[] = [
  {
    id: 'cust_001',
    name: 'Jane Doe',
    email: 'jane@example.com',
    role: 'CUSTOMER',
    status: 'Active',
    totalOrders: 4,
    totalSpent: 127.94,
    lastOrderDate: '2026-12-05T18:30:00Z',
    createdAt: '2026-10-01T00:00:00Z',
    emailVerified: true,
  },
  {
    id: 'cust_002',
    name: 'John Smith',
    email: 'john@example.com',
    role: 'CUSTOMER',
    status: 'Active',
    totalOrders: 2,
    totalSpent: 45.98,
    lastOrderDate: '2026-11-30T19:00:00Z',
    createdAt: '2026-10-15T00:00:00Z',
    emailVerified: true,
  },
  {
    id: 'cust_003',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    role: 'CUSTOMER',
    status: 'Blocked',
    totalOrders: 1,
    totalSpent: 18.99,
    lastOrderDate: '2026-11-20T14:30:00Z',
    createdAt: '2026-11-01T00:00:00Z',
    emailVerified: false,
  },
  {
    id: 'cust_004',
    name: 'Bob Wilson',
    email: 'bob@example.com',
    role: 'CUSTOMER',
    status: 'Active',
    totalOrders: 7,
    totalSpent: 203.50,
    lastOrderDate: '2026-12-04T12:00:00Z',
    createdAt: '2026-09-20T00:00:00Z',
    emailVerified: true,
  },
];

export const MOCK_ADMIN_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'admin_notif_001',
    title: 'Low Stock: Vegan Cheese',
    message: 'Vegan Cheese stock is at 1.0 kg, below the 5 kg threshold.',
    type: 'stock',
    priority: 'high',
    read: false,
    createdAt: '2026-12-05T08:00:00Z',
  },
  {
    id: 'admin_notif_002',
    title: 'Low Stock: Mushrooms',
    message: 'Mushrooms stock is at 4.0 kg, below the 5 kg threshold.',
    type: 'stock',
    priority: 'medium',
    read: false,
    createdAt: '2026-12-04T10:00:00Z',
  },
  {
    id: 'admin_notif_003',
    title: 'Order PD-1003 Requires Attention',
    message: 'Order PD-1003 has been in preparing status for over 2 hours.',
    type: 'order',
    priority: 'medium',
    read: true,
    createdAt: '2026-12-01T22:00:00Z',
  },
  {
    id: 'admin_notif_004',
    title: 'Critical: Stuffed Crust Dough',
    message: 'Stuffed Crust Dough stock is critically low at 1.5 kg.',
    type: 'stock',
    priority: 'critical',
    read: false,
    createdAt: '2026-12-03T16:00:00Z',
  },
];

export const MOCK_ADMIN_REPORTS: ReportData[] = [
  { date: '2026-11-28', revenue: 41.50, orders: 1, customers: 1 },
  { date: '2026-11-29', revenue: 0, orders: 0, customers: 0 },
  { date: '2026-11-30', revenue: 45.98, orders: 2, customers: 1 },
  { date: '2026-12-01', revenue: 22.49, orders: 1, customers: 1 },
  { date: '2026-12-02', revenue: 0, orders: 0, customers: 0 },
  { date: '2026-12-03', revenue: 34.97, orders: 1, customers: 1 },
  { date: '2026-12-04', revenue: 0, orders: 0, customers: 0 },
  { date: '2026-12-05', revenue: 28.98, orders: 1, customers: 1 },
];

export const MOCK_ADMIN_PIZZAS: PizzaManagementItem[] = [
  {
    id: 'pizza_001',
    name: 'Margherita Classic',
    category: 'Classic',
    price: 12.99,
    available: true,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&q=80',
    description: 'Fresh mozzarella, tomato sauce, basil, and extra virgin olive oil.',
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'pizza_002',
    name: 'Pepperoni Fire',
    category: 'Meat',
    price: 15.99,
    available: true,
    image: 'https://images.unsplash.com/photo-1574107087740-2210e9628d26?w=500&q=80',
    description: 'Spicy pepperoni, mozzarella, tomato sauce, and chili flakes.',
    createdAt: '2026-10-05T00:00:00Z',
  },
  {
    id: 'pizza_003',
    name: 'Veggie Garden',
    category: 'Vegetarian',
    price: 14.49,
    available: true,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80',
    description: 'Bell peppers, mushrooms, onions, olives, and mozzarella.',
    createdAt: '2026-10-10T00:00:00Z',
  },
  {
    id: 'pizza_004',
    name: 'BBQ Chicken',
    category: 'Premium',
    price: 16.99,
    available: true,
    image: 'https://images.unsplash.com/photo-15652996249e4-6fb043b3463b?w=500&q=80',
    description: 'Grilled chicken, BBQ sauce, red onions, and cilantro.',
    createdAt: '2026-10-15T00:00:00Z',
  },
  {
    id: 'pizza_005',
    name: 'Meat Lovers',
    category: 'Meat',
    price: 17.99,
    available: false,
    image: 'https://images.unsplash.com/photo-1529257828012-89342c9b83e6?w=500&q=80',
    description: 'Pepperoni, sausage, bacon, ham, and ground beef.',
    createdAt: '2026-10-20T00:00:00Z',
  },
];
