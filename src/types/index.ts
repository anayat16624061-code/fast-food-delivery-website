export type OrderStatus =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Preparing Food'
  | 'Ready for Delivery'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type OrderType = 'delivery' | 'pickup';

export type PaymentMethod = 'cod' | 'easypaisa' | 'jazzcash' | 'bank';

export type PaymentStatus = 'pending_cod' | 'awaiting_verification' | 'verified' | 'refunded';

export interface ProductSize {
  id: string;
  label: string;
  priceDelta: number;
}

export interface ProductOption {
  id: string;
  label: string;
  price: number;
}

export interface IngredientRequirement {
  ingredientId: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  price: number;
  discountedPrice?: number;
  image: string;
  sizes: ProductSize[];
  extraCheeseOptions: ProductOption[];
  extraToppings: ProductOption[];
  extraSauces: ProductOption[];
  isFeatured: boolean;
  isBestSeller: boolean;
  isAvailable: boolean;
  isSoldOut: boolean;
  rating: number;
  reviewCount: number;
  prepTimeMinutes: number;
  popularityScore: number;
  ingredients?: IngredientRequirement[];
  offerTag?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  sortOrder: number;
}

export interface CartItemCustomization {
  selectedSize?: ProductSize;
  selectedCheese?: ProductOption[];
  selectedToppings?: ProductOption[];
  selectedSauces?: ProductOption[];
  specialInstructions?: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  image: string;
  baseUnitPrice: number;
  unitPrice: number;
  quantity: number;
  customization: CartItemCustomization;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface DeliveryAddress {
  id?: string;
  label?: string;
  city: string;
  area: string;
  houseNumber: string;
  street: string;
  completeAddress: string;
  instructions?: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  phone: string;
  whatsapp: string;
  email?: string;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  deliveryAddress: DeliveryAddress;
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number;
  discountAmount: number;
  promoCode?: string;
  grandTotal: number;
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  estimatedDeliveryTime: string;
  assignedRiderName?: string;
  assignedRiderPhone?: string;
  adminNotes?: string;
  inventoryDeducted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  passwordHash: string; // Demo localStorage only - NOT production secure
  savedAddresses: DeliveryAddress[];
  createdAt: string;
  updatedAt: string;
}

export interface PromoCode {
  id: string;
  code: string;
  title: string;
  description: string;
  type: 'percentage' | 'fixed' | 'bogo';
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface DeliveryArea {
  id: string;
  name: string;
  city: string;
  deliveryCharge: number;
  minOrderAmount: number;
  estimatedMinutes: number;
  isActive: boolean;
}

export interface StockHistoryEntry {
  id: string;
  ingredientId: string;
  ingredientName: string;
  change: number;
  reason: string;
  previousQuantity: number;
  newQuantity: number;
  timestamp: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  lowStockThreshold: number;
  costPerUnit: number;
  supplier?: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  audience: 'admin' | 'customer';
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  isRead: boolean;
  relatedOrderId?: string;
  createdAt: string;
}

export interface AdminSession {
  email: string;
  name: string;
  role: 'admin';
  loggedInAt: string;
}

export interface RestaurantSettings {
  name: string;
  tagline: string;
  description: string;
  logoText: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  closingHours: string;
  isOpen: boolean;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  defaultDeliveryCharge: number;
  minOrderAmount: number;
  freeDeliveryThreshold: number;
  currency: string;
  primaryColor: string;
  secondaryColor: string;
  theme: 'light' | 'dark';
  socialLinks: {
    instagram: string;
    facebook: string;
    tiktok: string;
  };
  footerContent: string;
  payments: {
    codEnabled: boolean;
    easypaisaEnabled: boolean;
    easypaisaAccount: string;
    easypaisaName: string;
    easypaisaInstructions: string;
    jazzcashEnabled: boolean;
    jazzcashAccount: string;
    jazzcashName: string;
    jazzcashInstructions: string;
    bankEnabled: boolean;
    bankName: string;
    bankAccountTitle: string;
    bankIban: string;
    bankInstructions: string;
  };
  deliveryAreas: DeliveryArea[];
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

export interface AppBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Customer[];
  cart: CartItem[];
  favorites: string[];
  promocodes: PromoCode[];
  settings: RestaurantSettings;
  inventory: InventoryItem[];
  stockHistory: StockHistoryEntry[];
  notifications: NotificationItem[];
  reviews: Review[];
}
