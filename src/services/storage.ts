import {
  AdminSession,
  AppBackupPayload,
  CartItem,
  Category,
  Customer,
  InventoryItem,
  NewsletterSubscriber,
  NotificationItem,
  Order,
  Product,
  PromoCode,
  RestaurantSettings,
  Review,
  StockHistoryEntry,
} from '../types';
import {
  SEED_CATEGORIES,
  SEED_CUSTOMERS,
  SEED_INVENTORY,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_PROMO_CODES,
  SEED_REVIEWS,
  SEED_SETTINGS,
  SEED_STOCK_HISTORY,
} from '../data/seedData';

export const STORAGE_KEYS = {
  PRODUCTS: 'restaurant_products',
  CATEGORIES: 'restaurant_categories',
  ORDERS: 'restaurant_orders',
  CUSTOMERS: 'restaurant_customers',
  CART: 'restaurant_cart',
  FAVORITES: 'restaurant_favorites',
  PROMOCODES: 'restaurant_promocodes',
  SETTINGS: 'restaurant_settings',
  INVENTORY: 'restaurant_inventory',
  ADMIN_SESSION: 'restaurant_admin_session',
  NOTIFICATIONS: 'restaurant_notifications',
  REVIEWS: 'restaurant_reviews',
  // Auxiliary metadata keys
  STOCK_HISTORY: 'restaurant_stock_history',
  CUSTOMER_SESSION: 'restaurant_customer_session',
  RECENTLY_VIEWED: 'restaurant_recently_viewed',
  NEWSLETTER: 'restaurant_newsletter',
  SCHEMA_VERSION: 'restaurant_schema_version',
} as const;

const CURRENT_SCHEMA_VERSION = 1;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`[StorageService] Failed reading key "${key}", falling back to default.`, error);
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`[StorageService] Storage quota or write error for "${key}".`, error);
    return false;
  }
}

function safeRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn(`[StorageService] Failed removing key "${key}".`, error);
  }
}

export const storageService = {
  initializeDefaults(): void {
    const storedVersion = safeRead<number>(STORAGE_KEYS.SCHEMA_VERSION, 0);

    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      safeWrite(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      safeWrite(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
      safeWrite(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CUSTOMERS)) {
      safeWrite(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CART)) {
      safeWrite(STORAGE_KEYS.CART, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.FAVORITES)) {
      safeWrite(STORAGE_KEYS.FAVORITES, ['prod-1', 'prod-6']);
    }
    if (!localStorage.getItem(STORAGE_KEYS.PROMOCODES)) {
      safeWrite(STORAGE_KEYS.PROMOCODES, SEED_PROMO_CODES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      safeWrite(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.INVENTORY)) {
      safeWrite(STORAGE_KEYS.INVENTORY, SEED_INVENTORY);
    }
    if (!localStorage.getItem(STORAGE_KEYS.STOCK_HISTORY)) {
      safeWrite(STORAGE_KEYS.STOCK_HISTORY, SEED_STOCK_HISTORY);
    }
    if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
      safeWrite(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
      safeWrite(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    }
    if (storedVersion < CURRENT_SCHEMA_VERSION) {
      safeWrite(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
    }
  },

  getProducts: () => safeRead<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS),
  setProducts: (data: Product[]) => safeWrite(STORAGE_KEYS.PRODUCTS, data),

  getCategories: () => safeRead<Category[]>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES),
  setCategories: (data: Category[]) => safeWrite(STORAGE_KEYS.CATEGORIES, data),

  getOrders: () => safeRead<Order[]>(STORAGE_KEYS.ORDERS, SEED_ORDERS),
  setOrders: (data: Order[]) => safeWrite(STORAGE_KEYS.ORDERS, data),

  getCustomers: () => safeRead<Customer[]>(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS),
  setCustomers: (data: Customer[]) => safeWrite(STORAGE_KEYS.CUSTOMERS, data),

  getCart: () => safeRead<CartItem[]>(STORAGE_KEYS.CART, []),
  setCart: (data: CartItem[]) => safeWrite(STORAGE_KEYS.CART, data),

  getFavorites: () => safeRead<string[]>(STORAGE_KEYS.FAVORITES, []),
  setFavorites: (data: string[]) => safeWrite(STORAGE_KEYS.FAVORITES, data),

  getPromoCodes: () => safeRead<PromoCode[]>(STORAGE_KEYS.PROMOCODES, SEED_PROMO_CODES),
  setPromoCodes: (data: PromoCode[]) => safeWrite(STORAGE_KEYS.PROMOCODES, data),

  getSettings: () => {
    const saved = safeRead<Partial<RestaurantSettings>>(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
    return {
      ...SEED_SETTINGS,
      ...saved,
      socialLinks: { ...SEED_SETTINGS.socialLinks, ...(saved.socialLinks ?? {}) },
      payments: { ...SEED_SETTINGS.payments, ...(saved.payments ?? {}) },
      deliveryAreas: saved.deliveryAreas?.length ? saved.deliveryAreas : SEED_SETTINGS.deliveryAreas,
    };
  },
  setSettings: (data: RestaurantSettings) => safeWrite(STORAGE_KEYS.SETTINGS, data),

  getInventory: () => safeRead<InventoryItem[]>(STORAGE_KEYS.INVENTORY, SEED_INVENTORY),
  setInventory: (data: InventoryItem[]) => safeWrite(STORAGE_KEYS.INVENTORY, data),

  getStockHistory: () => safeRead<StockHistoryEntry[]>(STORAGE_KEYS.STOCK_HISTORY, SEED_STOCK_HISTORY),
  setStockHistory: (data: StockHistoryEntry[]) => safeWrite(STORAGE_KEYS.STOCK_HISTORY, data),

  getAdminSession: () => safeRead<AdminSession | null>(STORAGE_KEYS.ADMIN_SESSION, null),
  setAdminSession: (session: AdminSession | null) => {
    if (!session) safeRemove(STORAGE_KEYS.ADMIN_SESSION);
    else safeWrite(STORAGE_KEYS.ADMIN_SESSION, session);
  },

  getCustomerSession: () => safeRead<string | null>(STORAGE_KEYS.CUSTOMER_SESSION, null),
  setCustomerSession: (customerId: string | null) => {
    if (!customerId) safeRemove(STORAGE_KEYS.CUSTOMER_SESSION);
    else safeWrite(STORAGE_KEYS.CUSTOMER_SESSION, customerId);
  },

  getNotifications: () => safeRead<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS),
  setNotifications: (data: NotificationItem[]) => safeWrite(STORAGE_KEYS.NOTIFICATIONS, data),

  getReviews: () => safeRead<Review[]>(STORAGE_KEYS.REVIEWS, SEED_REVIEWS),
  setReviews: (data: Review[]) => safeWrite(STORAGE_KEYS.REVIEWS, data),

  getRecentlyViewed: () => safeRead<string[]>(STORAGE_KEYS.RECENTLY_VIEWED, []),
  setRecentlyViewed: (ids: string[]) => safeWrite(STORAGE_KEYS.RECENTLY_VIEWED, ids.slice(0, 10)),

  getNewsletterSubscribers: () => safeRead<NewsletterSubscriber[]>(STORAGE_KEYS.NEWSLETTER, []),
  setNewsletterSubscribers: (subs: NewsletterSubscriber[]) => safeWrite(STORAGE_KEYS.NEWSLETTER, subs),

  exportBackup(): AppBackupPayload {
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      products: this.getProducts(),
      categories: this.getCategories(),
      orders: this.getOrders(),
      customers: this.getCustomers(),
      cart: this.getCart(),
      favorites: this.getFavorites(),
      promocodes: this.getPromoCodes(),
      settings: this.getSettings(),
      inventory: this.getInventory(),
      stockHistory: this.getStockHistory(),
      notifications: this.getNotifications(),
      reviews: this.getReviews(),
    };
  },

  importBackup(payload: AppBackupPayload): void {
    if (!payload || typeof payload !== 'object' || !Array.isArray(payload.products)) {
      throw new Error('Invalid backup file format.');
    }
    if (Array.isArray(payload.categories)) this.setCategories(payload.categories);
    this.setProducts(payload.products);
    if (Array.isArray(payload.orders)) this.setOrders(payload.orders);
    if (Array.isArray(payload.customers)) this.setCustomers(payload.customers);
    if (Array.isArray(payload.cart)) this.setCart(payload.cart);
    if (Array.isArray(payload.favorites)) this.setFavorites(payload.favorites);
    if (Array.isArray(payload.promocodes)) this.setPromoCodes(payload.promocodes);
    if (payload.settings) this.setSettings(payload.settings);
    if (Array.isArray(payload.inventory)) this.setInventory(payload.inventory);
    if (Array.isArray(payload.stockHistory)) this.setStockHistory(payload.stockHistory);
    if (Array.isArray(payload.notifications)) this.setNotifications(payload.notifications);
    if (Array.isArray(payload.reviews)) this.setReviews(payload.reviews);
    safeWrite(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
  },

  resetAllDemoData(): void {
    safeWrite(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
    safeWrite(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
    safeWrite(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    safeWrite(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS);
    safeWrite(STORAGE_KEYS.CART, []);
    safeWrite(STORAGE_KEYS.FAVORITES, ['prod-1', 'prod-6']);
    safeWrite(STORAGE_KEYS.PROMOCODES, SEED_PROMO_CODES);
    safeWrite(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
    safeWrite(STORAGE_KEYS.INVENTORY, SEED_INVENTORY);
    safeWrite(STORAGE_KEYS.STOCK_HISTORY, SEED_STOCK_HISTORY);
    safeWrite(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
    safeWrite(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    safeRemove(STORAGE_KEYS.RECENTLY_VIEWED);
    safeWrite(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
  },
};
