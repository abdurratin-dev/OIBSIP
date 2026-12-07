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
