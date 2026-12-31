import {
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PromoCode,
  RestaurantSettings,
} from '../types';

export function generateId(prefix = 'id'): string {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  const ts = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${ts}${rand}`;
}

export function generateOrderId(): string {
  const num = Math.floor(10000 + Math.random() * 89999);
  return `EC-${num}`;
}

export function formatCurrency(amount: number, currency = 'PKR'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = safe.toLocaleString('en-PK');
  return currency === 'PKR' ? `Rs. ${formatted}` : `${currency} ${formatted}`;
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-PK', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppOrderUrl(
  settings: RestaurantSettings,
  order: Pick<
    Order,
    'id' | 'customerName' | 'phone' | 'items' | 'grandTotal' | 'subtotal' | 'deliveryCharge' | 'discountAmount' | 'deliveryAddress' | 'paymentMethod' | 'orderType'
  >
): string {
  const waPhone = sanitizePhoneForWhatsApp(settings.whatsapp);
  const itemsText = order.items
    .map((item) => {
      const size = item.customization.selectedSize ? ` (${item.customization.selectedSize.label})` : '';
      const extras = [
        ...(item.customization.selectedCheese ?? []),
        ...(item.customization.selectedToppings ?? []),
        ...(item.customization.selectedSauces ?? []),
      ]
        .map((opt) => opt.label)
        .join(', ');
      return `• ${item.quantity}x ${item.name}${size} — ${formatCurrency(item.unitPrice * item.quantity, settings.currency)}${extras ? `\n  Extras: ${extras}` : ''}`;
    })
    .join('\n');

  const paymentLabel = getPaymentMethodLabel(order.paymentMethod);
  const addressText =
    order.orderType === 'pickup'
      ? 'Restaurant Pickup'
      : `${order.deliveryAddress.completeAddress}, ${order.deliveryAddress.area}, ${order.deliveryAddress.city}`;

  const message = [
    `Hello ${settings.name}!`,
    `Order ID: ${order.id}`,
    `Customer: ${order.customerName} (${order.phone})`,
    `Type: ${order.orderType === 'pickup' ? 'Pickup' : 'Home Delivery'}`,
    '',
    'Order Summary:',
    itemsText,
    '',
    `Subtotal: ${formatCurrency(order.subtotal, settings.currency)}`,
    order.discountAmount > 0 ? `Discount: -${formatCurrency(order.discountAmount, settings.currency)}` : '',
    order.orderType === 'delivery' ? `Delivery: ${formatCurrency(order.deliveryCharge, settings.currency)}` : '',
    `Total: ${formatCurrency(order.grandTotal, settings.currency)}`,
    `Payment: ${paymentLabel}`,
    `Address: ${addressText}`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppQuickUrl(settings: RestaurantSettings, customMessage?: string): string {
  const waPhone = sanitizePhoneForWhatsApp(settings.whatsapp);
  const message =
    customMessage ?? `Hello ${settings.name}, I would like to place an order or ask a question about your menu.`;
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'cod':
      return 'Cash on Delivery';
    case 'easypaisa':
      return 'Easypaisa';
    case 'jazzcash':
      return 'JazzCash';
    case 'bank':
      return 'Bank Transfer';
  }
}

export function getOrderStatusStyle(status: OrderStatus): string {
  switch (status) {
    case 'Delivered':
      return 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/50 dark:border-emerald-900';
    case 'Cancelled':
      return 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/50 dark:border-rose-900';
    case 'Out for Delivery':
    case 'Ready for Delivery':
      return 'text-orange-700 bg-orange-50 border-orange-200 dark:text-orange-400 dark:bg-orange-950/50 dark:border-orange-900';
    case 'Preparing Food':
    case 'Order Confirmed':
      return 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/50 dark:border-amber-900';
    default:
      return 'text-zinc-700 bg-zinc-100 border-zinc-200 dark:text-zinc-300 dark:bg-zinc-800 dark:border-zinc-700';
  }
}

export const ORDER_FLOW_STEPS: OrderStatus[] = [
  'Order Placed',
  'Order Confirmed',
  'Preparing Food',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
];

export const ALL_ORDER_STATUSES: OrderStatus[] = [...ORDER_FLOW_STEPS, 'Cancelled'];

export function calculatePromoDiscount(
  promo: PromoCode | undefined,
  subtotal: number,
  cartItems: CartItem[]
): { discount: number; error?: string } {
  if (!promo) return { discount: 0 };
  if (!promo.isActive) return { discount: 0, error: 'This promo code is currently disabled.' };
  if (new Date(promo.expiresAt).getTime() < Date.now()) {
    return { discount: 0, error: 'This promo code has expired.' };
  }
  if (promo.usedCount >= promo.usageLimit) {
    return { discount: 0, error: 'This promo code has reached its usage limit.' };
  }
  if (subtotal < promo.minOrderValue) {
    return {
      discount: 0,
      error: `Minimum order of ${formatCurrency(promo.minOrderValue)} required for ${promo.code}.`,
    };
  }

  let discount = 0;
  if (promo.type === 'percentage') {
    discount = (subtotal * promo.value) / 100;
    if (promo.maxDiscount && promo.maxDiscount > 0) {
      discount = Math.min(discount, promo.maxDiscount);
    }
  } else if (promo.type === 'fixed') {
    discount = promo.value;
  } else if (promo.type === 'bogo') {
    // Discount the lowest-priced eligible unit when at least 2 total units are in cart
    const expandedPrices: number[] = [];
    cartItems.forEach((item) => {
      for (let i = 0; i < item.quantity; i += 1) {
        expandedPrices.push(item.unitPrice);
      }
    });
    if (expandedPrices.length < 2) {
      return { discount: 0, error: 'Add at least 2 items to unlock this Buy One Get One offer.' };
    }
    expandedPrices.sort((a, b) => a - b);
    discount = expandedPrices[0];
    if (promo.maxDiscount && promo.maxDiscount > 0) {
      discount = Math.min(discount, promo.maxDiscount);
    }
  }

  discount = Math.min(Math.round(discount), subtotal);
  return { discount };
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function hashDemoPassword(password: string): string {
  // Simple non-cryptographic encoding strictly for local browser demo state
  let hash = 0;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `demo_${Math.abs(hash).toString(16)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getEffectivePrice(price: number, discountedPrice?: number): number {
  if (typeof discountedPrice === 'number' && discountedPrice > 0 && discountedPrice < price) {
    return discountedPrice;
  }
  return price;
}
