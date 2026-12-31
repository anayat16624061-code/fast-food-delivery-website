import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdminSession,
  AppBackupPayload,
  CartItem,
  Category,
  Customer,
  DeliveryAddress,
  InventoryItem,
  NotificationItem,
  Order,
  OrderStatus,
  Product,
  PromoCode,
  RestaurantSettings,
  Review,
  StockHistoryEntry,
  ToastMessage,
} from '../types';
import { storageService } from '../services/storage';
import {
  calculatePromoDiscount,
  generateId,
  generateOrderId,
  hashDemoPassword,
} from '../utils/helpers';

// Demo admin credentials strictly for localStorage browser demonstration
export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@embercrust.pk',
  password: 'Password123!',
  name: 'Restaurant Manager',
};

interface PlaceOrderInput {
  customerName: string;
  phone: string;
  whatsapp: string;
  email?: string;
  orderType: 'delivery' | 'pickup';
  paymentMethod: 'cod' | 'easypaisa' | 'jazzcash' | 'bank';
  deliveryAddress: DeliveryAddress;
  promoCode?: string;
  deliveryCharge: number;
}

interface StoreContextValue {
  // Core state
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
  recentlyViewed: string[];
  adminSession: AdminSession | null;
  currentCustomer: Customer | null;
  toasts: ToastMessage[];
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;

  // Theme & Toast
  toggleTheme: () => void;
  pushToast: (type: ToastMessage['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;

  // Cart actions
  addToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  updateCartItem: (cartItemId: string, updated: Partial<Omit<CartItem, 'cartItemId'>>) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  // Customer actions
  toggleFavorite: (productId: string) => void;
  recordProductView: (productId: string) => void;
  addReview: (productId: string, rating: number, comment: string, customerName: string) => void;
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };
  registerCustomer: (data: {
    fullName: string;
    email: string;
    phone: string;
    whatsapp?: string;
    password: string;
  }) => { ok: boolean; message: string };
  loginCustomer: (email: string, password: string) => { ok: boolean; message: string };
  logoutCustomer: () => void;
  updateCustomerProfile: (data: Partial<Pick<Customer, 'fullName' | 'phone' | 'whatsapp' | 'savedAddresses'>>) => void;
  reorderFromOrder: (order: Order) => void;

  // Order actions
  placeOrder: (input: PlaceOrderInput) => { ok: boolean; order?: Order; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  updateOrderDetails: (
    orderId: string,
    updates: Partial<
      Pick<Order, 'adminNotes' | 'assignedRiderName' | 'assignedRiderPhone' | 'paymentStatus' | 'deliveryAddress' | 'estimatedDeliveryTime'>
    >
  ) => void;

  // Admin auth
  loginAdmin: (email: string, password: string) => { ok: boolean; message: string };
  logoutAdmin: () => void;

  // Product & Category CRUD
  saveProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Product;
  deleteProduct: (productId: string) => void;
  saveCategory: (cat: Omit<Category, 'id'> & { id?: string }) => Category;
  deleteCategory: (categoryId: string, reassignToId?: string) => { ok: boolean; message: string };

  // Promo CRUD
  savePromoCode: (promo: Omit<PromoCode, 'id' | 'createdAt' | 'usedCount'> & { id?: string; usedCount?: number }) => void;
  deletePromoCode: (id: string) => void;

  // Inventory CRUD
  saveInventoryItem: (item: Omit<InventoryItem, 'id' | 'updatedAt'> & { id?: string }) => void;
  adjustStock: (ingredientId: string, change: number, reason: string) => void;
  deleteInventoryItem: (id: string) => void;

  // Settings & Notifications
  updateSettings: (next: RestaurantSettings) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (audience: 'admin' | 'customer') => void;

  // Backup & Reset
  exportJsonBackup: () => AppBackupPayload;
  importJsonBackup: (payload: AppBackupPayload) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  useMemo(() => {
    storageService.initializeDefaults();
  }, []);

  const [products, setProducts] = useState<Product[]>(() => storageService.getProducts());
  const [categories, setCategories] = useState<Category[]>(() => storageService.getCategories());
  const [orders, setOrders] = useState<Order[]>(() => storageService.getOrders());
  const [customers, setCustomers] = useState<Customer[]>(() => storageService.getCustomers());
  const [cart, setCart] = useState<CartItem[]>(() => storageService.getCart());
  const [favorites, setFavorites] = useState<string[]>(() => storageService.getFavorites());
  const [promocodes, setPromocodes] = useState<PromoCode[]>(() => storageService.getPromoCodes());
  const [settings, setSettings] = useState<RestaurantSettings>(() => storageService.getSettings());
  const [inventory, setInventory] = useState<InventoryItem[]>(() => storageService.getInventory());
  const [stockHistory, setStockHistory] = useState<StockHistoryEntry[]>(() => storageService.getStockHistory());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => storageService.getNotifications());
  const [reviews, setReviews] = useState<Review[]>(() => storageService.getReviews());
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => storageService.getRecentlyViewed());
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => storageService.getAdminSession());
  const [customerSessionId, setCustomerSessionId] = useState<string | null>(() => storageService.getCustomerSession());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Sync theme to document root
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.setProperty('--brand-primary', settings.primaryColor || '#ea580c');
    root.style.setProperty('--brand-secondary', settings.secondaryColor || '#18181b');
  }, [settings.theme, settings.primaryColor, settings.secondaryColor]);

  // Persist changes back to localStorage
  useEffect(() => { storageService.setProducts(products); }, [products]);
  useEffect(() => { storageService.setCategories(categories); }, [categories]);
  useEffect(() => { storageService.setOrders(orders); }, [orders]);
  useEffect(() => { storageService.setCustomers(customers); }, [customers]);
  useEffect(() => { storageService.setCart(cart); }, [cart]);
  useEffect(() => { storageService.setFavorites(favorites); }, [favorites]);
  useEffect(() => { storageService.setPromoCodes(promocodes); }, [promocodes]);
  useEffect(() => { storageService.setSettings(settings); }, [settings]);
  useEffect(() => { storageService.setInventory(inventory); }, [inventory]);
  useEffect(() => { storageService.setStockHistory(stockHistory); }, [stockHistory]);
  useEffect(() => { storageService.setNotifications(notifications); }, [notifications]);
  useEffect(() => { storageService.setReviews(reviews); }, [reviews]);
  useEffect(() => { storageService.setRecentlyViewed(recentlyViewed); }, [recentlyViewed]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((type: ToastMessage['type'], title: string, message?: string) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const addNotification = useCallback((notif: Omit<NotificationItem, 'id' | 'isRead' | 'createdAt'>) => {
    const next: NotificationItem = {
      ...notif,
      id: generateId('notif'),
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [next, ...prev].slice(0, 80));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const currentCustomer = useMemo(
    () => customers.find((c) => c.id === customerSessionId) ?? null,
    [customers, customerSessionId]
  );

  // Cart logic
  const addToCart = useCallback(
    (item: Omit<CartItem, 'cartItemId'>) => {
      const signature = JSON.stringify({
        productId: item.productId,
        size: item.customization.selectedSize?.id ?? '',
        cheese: (item.customization.selectedCheese ?? []).map((o) => o.id).sort(),
        toppings: (item.customization.selectedToppings ?? []).map((o) => o.id).sort(),
        sauces: (item.customization.selectedSauces ?? []).map((o) => o.id).sort(),
        note: (item.customization.specialInstructions ?? '').trim().toLowerCase(),
      });

      setCart((prev) => {
        const match = prev.find((ci) => {
          const ciSig = JSON.stringify({
            productId: ci.productId,
            size: ci.customization.selectedSize?.id ?? '',
            cheese: (ci.customization.selectedCheese ?? []).map((o) => o.id).sort(),
            toppings: (ci.customization.selectedToppings ?? []).map((o) => o.id).sort(),
            sauces: (ci.customization.selectedSauces ?? []).map((o) => o.id).sort(),
            note: (ci.customization.specialInstructions ?? '').trim().toLowerCase(),
          });
          return ciSig === signature;
        });

        if (match) {
          return prev.map((ci) =>
            ci.cartItemId === match.cartItemId
              ? { ...ci, quantity: ci.quantity + item.quantity }
              : ci
          );
        }
        return [...prev, { ...item, cartItemId: generateId('ci') }];
      });
      pushToast('success', 'Added to cart', `${item.quantity}x ${item.name}`);
    },
    [pushToast]
  );

  const updateCartQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((ci) => ci.cartItemId !== cartItemId));
      return;
    }
    setCart((prev) =>
      prev.map((ci) => (ci.cartItemId === cartItemId ? { ...ci, quantity } : ci))
    );
  }, []);

  const updateCartItem = useCallback((cartItemId: string, updated: Partial<Omit<CartItem, 'cartItemId'>>) => {
    setCart((prev) =>
      prev.map((ci) => (ci.cartItemId === cartItemId ? { ...ci, ...updated } : ci))
    );
    pushToast('success', 'Cart updated');
  }, [pushToast]);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((ci) => ci.cartItemId !== cartItemId));
    pushToast('info', 'Item removed from cart');
  }, [pushToast]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const toggleFavorite = useCallback(
    (productId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        pushToast(
          exists ? 'info' : 'success',
          exists ? 'Removed from favorites' : 'Saved to favorites'
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [pushToast]
  );

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const addReview = useCallback(
    (productId: string, rating: number, comment: string, customerName: string) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      const newRev: Review = {
        id: generateId('rev'),
        productId,
        productName: product.name,
        customerName: customerName.trim() || 'Guest Diner',
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => [newRev, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const totalRating = p.rating * p.reviewCount + rating;
          const newCount = p.reviewCount + 1;
          return { ...p, rating: Number((totalRating / newCount).toFixed(1)), reviewCount: newCount };
        })
      );
      pushToast('success', 'Review submitted', 'Thank you for sharing your feedback.');
    },
    [products, pushToast]
  );

  const subscribeNewsletter = useCallback((email: string) => {
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    const existing = storageService.getNewsletterSubscribers();
    if (existing.some((s) => s.email === clean)) {
      return { ok: false, message: 'This email is already subscribed to Ember Crust deals.' };
    }
    storageService.setNewsletterSubscribers([
      { email: clean, subscribedAt: new Date().toISOString() },
      ...existing,
    ]);
    return { ok: true, message: 'Subscribed! Exclusive offers will be saved for updates.' };
  }, []);

  // Demo Customer Auth (localStorage only)
  const registerCustomer = useCallback(
    (data: { fullName: string; email: string; phone: string; whatsapp?: string; password: string }) => {
      const email = data.email.trim().toLowerCase();
      if (customers.some((c) => c.email.toLowerCase() === email)) {
        return { ok: false, message: 'An account with this email already exists.' };
      }
      const now = new Date().toISOString();
      const customer: Customer = {
        id: generateId('cust'),
        fullName: data.fullName.trim(),
        email,
        phone: data.phone.trim(),
        whatsapp: (data.whatsapp || data.phone).trim(),
        passwordHash: hashDemoPassword(data.password),
        savedAddresses: [],
        createdAt: now,
        updatedAt: now,
      };
      setCustomers((prev) => [customer, ...prev]);
      setCustomerSessionId(customer.id);
      storageService.setCustomerSession(customer.id);
      pushToast('success', 'Account created', `Welcome, ${customer.fullName}!`);
      return { ok: true, message: 'Account created successfully.' };
    },
    [customers, pushToast]
  );

  const loginCustomer = useCallback(
    (email: string, password: string) => {
      const found = customers.find(
        (c) => c.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!found || found.passwordHash !== hashDemoPassword(password)) {
        return { ok: false, message: 'Invalid email or password.' };
      }
      setCustomerSessionId(found.id);
      storageService.setCustomerSession(found.id);
      pushToast('success', 'Signed in', `Welcome back, ${found.fullName}!`);
      return { ok: true, message: 'Signed in successfully.' };
    },
    [customers, pushToast]
  );

  const logoutCustomer = useCallback(() => {
    setCustomerSessionId(null);
    storageService.setCustomerSession(null);
    pushToast('info', 'Signed out');
  }, [pushToast]);

  const updateCustomerProfile = useCallback(
    (data: Partial<Pick<Customer, 'fullName' | 'phone' | 'whatsapp' | 'savedAddresses'>>) => {
      if (!customerSessionId) return;
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customerSessionId
            ? { ...c, ...data, updatedAt: new Date().toISOString() }
            : c
        )
      );
      pushToast('success', 'Profile updated');
    },
    [customerSessionId, pushToast]
  );

  const reorderFromOrder = useCallback(
    (order: Order) => {
      const nextItems = order.items.map((item) => ({
        ...item,
        cartItemId: generateId('ci'),
      }));
      setCart((prev) => [...prev, ...nextItems]);
      setIsCartDrawerOpen(true);
      pushToast('success', 'Items added to cart', `Loaded ${order.items.length} item(s) from ${order.id}`);
    },
    [pushToast]
  );

  // Inventory deduction helper (idempotent per order)
  const deductInventoryForOrder = useCallback((order: Order) => {
    if (order.inventoryDeducted) return false;
    const deductions: Record<string, number> = {};
    order.items.forEach((cartItem) => {
      const product = products.find((p) => p.id === cartItem.productId);
      if (!product?.ingredients?.length) return;
      product.ingredients.forEach((req) => {
        deductions[req.ingredientId] = (deductions[req.ingredientId] ?? 0) + req.quantity * cartItem.quantity;
      });
    });

    const entries = Object.entries(deductions);
    if (entries.length === 0) return true;

    const historyEntries: StockHistoryEntry[] = [];
    const lowAlerts: string[] = [];

    setInventory((prev) =>
      prev.map((inv) => {
        const delta = deductions[inv.id];
        if (!delta) return inv;
        const newQty = Math.max(0, Number((inv.quantity - delta).toFixed(2)));
        historyEntries.push({
          id: generateId('stk'),
          ingredientId: inv.id,
          ingredientName: inv.name,
          change: -delta,
          reason: `Order ${order.id} confirmed`,
          previousQuantity: inv.quantity,
          newQuantity: newQty,
          timestamp: new Date().toISOString(),
        });
        if (newQty <= inv.lowStockThreshold) {
          lowAlerts.push(`${inv.name} (${newQty} ${inv.unit})`);
        }
        return { ...inv, quantity: newQty, updatedAt: new Date().toISOString() };
      })
    );

    if (historyEntries.length) {
      setStockHistory((prev) => [...historyEntries, ...prev].slice(0, 200));
    }
    if (lowAlerts.length) {
      addNotification({
        audience: 'admin',
        type: 'warning',
        title: 'Low Stock Alert',
        message: `Running low after order ${order.id}: ${lowAlerts.join(', ')}`,
        relatedOrderId: order.id,
      });
    }
    return true;
  }, [products, addNotification]);

  // Checkout / Place Order
  const placeOrder = useCallback(
    (input: PlaceOrderInput) => {
      if (cart.length === 0) {
        return { ok: false, error: 'Your cart is empty.' };
      }

      const subtotal = cart.reduce((sum, ci) => sum + ci.unitPrice * ci.quantity, 0);
      let promo: PromoCode | undefined;
      let discountAmount = 0;

      if (input.promoCode?.trim()) {
        promo = promocodes.find(
          (p) => p.code.toUpperCase() === input.promoCode!.trim().toUpperCase()
        );
        const result = calculatePromoDiscount(promo, subtotal, cart);
        if (result.error) {
          return { ok: false, error: result.error };
        }
        discountAmount = result.discount;
      }

      const deliveryCharge = input.orderType === 'pickup' ? 0 : input.deliveryCharge;
      const grandTotal = Math.max(0, subtotal - discountAmount + deliveryCharge);
      const areaMeta = settings.deliveryAreas.find((a) => a.name === input.deliveryAddress.area);
      const now = new Date().toISOString();

      let orderId = generateOrderId();
      while (orders.some((o) => o.id === orderId)) {
        orderId = generateOrderId();
      }

      const order: Order = {
        id: orderId,
        customerId: currentCustomer?.id,
        customerName: input.customerName.trim(),
        phone: input.phone.trim(),
        whatsapp: (input.whatsapp || input.phone).trim(),
        email: input.email?.trim() || currentCustomer?.email,
        orderType: input.orderType,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'cod' ? 'pending_cod' : 'awaiting_verification',
        deliveryAddress: input.deliveryAddress,
        items: cart.map((item) => ({ ...item })),
        subtotal,
        deliveryCharge,
        discountAmount,
        promoCode: promo?.code,
        grandTotal,
        status: 'Order Placed',
        statusHistory: [{ status: 'Order Placed', timestamp: now }],
        estimatedDeliveryTime:
          input.orderType === 'pickup'
            ? '20-25 mins'
            : `${areaMeta?.estimatedMinutes ?? 35}-${(areaMeta?.estimatedMinutes ?? 35) + 10} mins`,
        createdAt: now,
        updatedAt: now,
      };

      setOrders((prev) => [order, ...prev]);

      // Increment promo usage
      if (promo) {
        setPromocodes((prev) =>
          prev.map((p) => (p.id === promo!.id ? { ...p, usedCount: p.usedCount + 1 } : p))
        );
      }

      // Create customer entry if new guest checkout by phone/email
      if (!currentCustomer && input.phone) {
        const exists = customers.some(
          (c) =>
            c.phone.replace(/\D/g, '') === input.phone.replace(/\D/g, '') ||
            (input.email && c.email.toLowerCase() === input.email.toLowerCase())
        );
        if (!exists) {
          const guestCust: Customer = {
            id: generateId('cust'),
            fullName: input.customerName.trim(),
            email: input.email?.trim() || `${orderId.toLowerCase()}@guest.local`,
            phone: input.phone.trim(),
            whatsapp: (input.whatsapp || input.phone).trim(),
            passwordHash: hashDemoPassword(orderId),
            savedAddresses: input.orderType === 'delivery' ? [input.deliveryAddress] : [],
            createdAt: now,
            updatedAt: now,
          };
          setCustomers((prev) => [guestCust, ...prev]);
        }
      }

      setCart([]);

      addNotification({
        audience: 'admin',
        type: 'info',
        title: `New Order ${order.id}`,
        message: `${order.customerName} placed a ${order.orderType} order totaling Rs. ${grandTotal.toLocaleString()}.`,
        relatedOrderId: order.id,
      });
      addNotification({
        audience: 'customer',
        type: 'success',
        title: `Order ${order.id} Placed`,
        message:
          order.paymentMethod === 'cod'
            ? 'We have received your order and will confirm shortly.'
            : 'Order saved as awaiting payment verification. Share your transfer receipt via WhatsApp.',
        relatedOrderId: order.id,
      });
      pushToast('success', 'Order placed!', `Order ID: ${order.id}`);

      return { ok: true, order };
    },
    [cart, promocodes, settings.deliveryAreas, orders, currentCustomer, customers, addNotification, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;

      let shouldMarkDeducted = Boolean(target.inventoryDeducted);
      if ((status === 'Order Confirmed' || status === 'Preparing Food') && !target.inventoryDeducted) {
        shouldMarkDeducted = deductInventoryForOrder(target);
      }

      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            status,
            inventoryDeducted: shouldMarkDeducted,
            statusHistory: [...o.statusHistory, { status, timestamp: now, note }],
            updatedAt: now,
          };
        })
      );

      addNotification({
        audience: 'customer',
        type: status === 'Cancelled' ? 'error' : 'info',
        title: `Order ${orderId} Updated`,
        message: `Status is now "${status}".`,
        relatedOrderId: orderId,
      });
      pushToast('success', 'Order updated', `${orderId} is now ${status}`);
    },
    [orders, deductInventoryForOrder, addNotification, pushToast]
  );

  const updateOrderDetails = useCallback(
    (
      orderId: string,
      updates: Partial<
        Pick<Order, 'adminNotes' | 'assignedRiderName' | 'assignedRiderPhone' | 'paymentStatus' | 'deliveryAddress' | 'estimatedDeliveryTime'>
      >
    ) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o
        )
      );
      pushToast('success', 'Order details saved');
    },
    [pushToast]
  );

  // Admin auth
  const loginAdmin = useCallback((email: string, password: string) => {
    if (
      email.trim().toLowerCase() === DEMO_ADMIN_CREDENTIALS.email &&
      password === DEMO_ADMIN_CREDENTIALS.password
    ) {
      const session: AdminSession = {
        email: DEMO_ADMIN_CREDENTIALS.email,
        name: DEMO_ADMIN_CREDENTIALS.name,
        role: 'admin',
        loggedInAt: new Date().toISOString(),
      };
      setAdminSession(session);
      storageService.setAdminSession(session);
      pushToast('success', 'Admin signed in');
      return { ok: true, message: 'Welcome to the management dashboard.' };
    }
    return { ok: false, message: 'Invalid admin credentials. Use the demo credentials shown below.' };
  }, [pushToast]);

  const logoutAdmin = useCallback(() => {
    setAdminSession(null);
    storageService.setAdminSession(null);
    pushToast('info', 'Admin signed out');
  }, [pushToast]);

  // Products CRUD
  const saveProduct = useCallback(
    (input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Product => {
      const now = new Date().toISOString();
      if (input.id) {
        let updatedProduct!: Product;
        setProducts((prev) =>
          prev.map((p) => {
            if (p.id !== input.id) return p;
            updatedProduct = { ...p, ...input, updatedAt: now };
            return updatedProduct;
          })
        );
        pushToast('success', 'Product updated', input.name);
        return updatedProduct;
      }
      const created: Product = {
        ...input,
        id: generateId('prod'),
        createdAt: now,
        updatedAt: now,
      };
      setProducts((prev) => [created, ...prev]);
      pushToast('success', 'Product added', input.name);
      return created;
    },
    [pushToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((ci) => ci.productId !== productId));
      pushToast('info', 'Product deleted');
    },
    [pushToast]
  );

  // Categories CRUD
  const saveCategory = useCallback(
    (input: Omit<Category, 'id'> & { id?: string }): Category => {
      if (input.id) {
        let updated!: Category;
        setCategories((prev) =>
          prev.map((c) => {
            if (c.id !== input.id) return c;
            updated = { ...c, ...input };
            return updated;
          })
        );
        pushToast('success', 'Category updated', input.name);
        return updated;
      }
      const created: Category = { ...input, id: generateId('cat') };
      setCategories((prev) => [...prev, created]);
      pushToast('success', 'Category created', input.name);
      return created;
    },
    [pushToast]
  );

  const deleteCategory = useCallback(
    (categoryId: string, reassignToId?: string) => {
      const attachedCount = products.filter((p) => p.categoryId === categoryId).length;
      if (attachedCount > 0 && !reassignToId) {
        return {
          ok: false,
          message: `Cannot delete: ${attachedCount} product(s) still belong to this category. Reassign them first.`,
        };
      }
      if (attachedCount > 0 && reassignToId) {
        setProducts((prev) =>
          prev.map((p) =>
            p.categoryId === categoryId ? { ...p, categoryId: reassignToId } : p
          )
        );
      }
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      pushToast('info', 'Category deleted');
      return { ok: true, message: 'Category removed successfully.' };
    },
    [products, pushToast]
  );

  // Promo CRUD
  const savePromoCode = useCallback(
    (input: Omit<PromoCode, 'id' | 'createdAt' | 'usedCount'> & { id?: string; usedCount?: number }) => {
      if (input.id) {
        setPromocodes((prev) =>
          prev.map((p) => (p.id === input.id ? { ...p, ...input } : p))
        );
        pushToast('success', 'Promo code updated', input.code);
        return;
      }
      const created: PromoCode = {
        ...input,
        id: generateId('promo'),
        usedCount: input.usedCount ?? 0,
        createdAt: new Date().toISOString(),
      };
      setPromocodes((prev) => [created, ...prev]);
      pushToast('success', 'Promo code created', created.code);
    },
    [pushToast]
  );

  const deletePromoCode = useCallback(
    (id: string) => {
      setPromocodes((prev) => prev.filter((p) => p.id !== id));
      pushToast('info', 'Promo code removed');
    },
    [pushToast]
  );

  // Inventory CRUD
  const saveInventoryItem = useCallback(
    (input: Omit<InventoryItem, 'id' | 'updatedAt'> & { id?: string }) => {
      const now = new Date().toISOString();
      if (input.id) {
        setInventory((prev) =>
          prev.map((i) => (i.id === input.id ? { ...i, ...input, updatedAt: now } : i))
        );
        pushToast('success', 'Ingredient updated', input.name);
        return;
      }
      const created: InventoryItem = { ...input, id: generateId('inv'), updatedAt: now };
      setInventory((prev) => [created, ...prev]);
      pushToast('success', 'Ingredient added', input.name);
    },
    [pushToast]
  );

  const adjustStock = useCallback(
    (ingredientId: string, change: number, reason: string) => {
      setInventory((prev) =>
        prev.map((i) => {
          if (i.id !== ingredientId) return i;
          const newQty = Math.max(0, Number((i.quantity + change).toFixed(2)));
          setStockHistory((hPrev) => [
            {
              id: generateId('stk'),
              ingredientId: i.id,
              ingredientName: i.name,
              change,
              reason: reason || (change >= 0 ? 'Manual restock' : 'Manual adjustment'),
              previousQuantity: i.quantity,
              newQuantity: newQty,
              timestamp: new Date().toISOString(),
            },
            ...hPrev,
          ].slice(0, 200));
          return { ...i, quantity: newQty, updatedAt: new Date().toISOString() };
        })
      );
      pushToast('success', 'Stock updated');
    },
    [pushToast]
  );

  const deleteInventoryItem = useCallback(
    (id: string) => {
      setInventory((prev) => prev.filter((i) => i.id !== id));
      pushToast('info', 'Ingredient removed');
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    (next: RestaurantSettings) => {
      setSettings(next);
      pushToast('success', 'Settings saved');
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback((audience: 'admin' | 'customer') => {
    setNotifications((prev) =>
      prev.map((n) => (n.audience === audience ? { ...n, isRead: true } : n))
    );
  }, []);

  const exportJsonBackup = useCallback(() => storageService.exportBackup(), []);

  const importJsonBackup = useCallback(
    (payload: AppBackupPayload) => {
      storageService.importBackup(payload);
      setProducts(storageService.getProducts());
      setCategories(storageService.getCategories());
      setOrders(storageService.getOrders());
      setCustomers(storageService.getCustomers());
      setCart(storageService.getCart());
      setFavorites(storageService.getFavorites());
      setPromocodes(storageService.getPromoCodes());
      setSettings(storageService.getSettings());
      setInventory(storageService.getInventory());
      setStockHistory(storageService.getStockHistory());
      setNotifications(storageService.getNotifications());
      setReviews(storageService.getReviews());
      pushToast('success', 'Backup restored successfully');
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    storageService.resetAllDemoData();
    setProducts(storageService.getProducts());
    setCategories(storageService.getCategories());
    setOrders(storageService.getOrders());
    setCustomers(storageService.getCustomers());
    setCart(storageService.getCart());
    setFavorites(storageService.getFavorites());
    setPromocodes(storageService.getPromoCodes());
    setSettings(storageService.getSettings());
    setInventory(storageService.getInventory());
    setStockHistory(storageService.getStockHistory());
    setNotifications(storageService.getNotifications());
    setReviews(storageService.getReviews());
    setRecentlyViewed([]);
    pushToast('info', 'Demo data restored to defaults');
  }, [pushToast]);

  const value: StoreContextValue = {
    products,
    categories,
    orders,
    customers,
    cart,
    favorites,
    promocodes,
    settings,
    inventory,
    stockHistory,
    notifications,
    reviews,
    recentlyViewed,
    adminSession,
    currentCustomer,
    toasts,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    toggleTheme,
    pushToast,
    dismissToast,
    addToCart,
    updateCartQuantity,
    updateCartItem,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    toggleFavorite,
    recordProductView,
    addReview,
    subscribeNewsletter,
    registerCustomer,
    loginCustomer,
    logoutCustomer,
    updateCustomerProfile,
    reorderFromOrder,
    placeOrder,
    updateOrderStatus,
    updateOrderDetails,
    loginAdmin,
    logoutAdmin,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    savePromoCode,
    deletePromoCode,
    saveInventoryItem,
    adjustStock,
    deleteInventoryItem,
    updateSettings,
    markNotificationRead,
    markAllNotificationsRead,
    exportJsonBackup,
    importJsonBackup,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
