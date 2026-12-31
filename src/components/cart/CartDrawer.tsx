import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/helpers';
import { SafeImage } from '../common/SafeImage';

export function CartDrawer() {
  const {
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    cart,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    settings,
  } = useStore();

  if (!isCartDrawerOpen) return null;

  const remainingForFree = Math.max(0, settings.freeDeliveryThreshold - cartSubtotal);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] animate-fade-in no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsCartDrawerOpen(false);
      }}
    >
      <aside className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-[#141417] border-l border-zinc-200 dark:border-zinc-800 flex flex-col animate-slide-in-right">
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Your Order</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {cart.reduce((s, i) => s + i.quantity, 0)} item(s) saved locally
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(false)}
            aria-label="Close cart drawer"
            className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {cart.length > 0 && remainingForFree > 0 && (
          <div className="px-6 py-2.5 bg-orange-50 dark:bg-orange-950/30 border-b border-orange-200/70 dark:border-orange-900/50 text-xs text-orange-800 dark:text-orange-300">
            Add <span className="font-mono font-semibold tabular-nums">{formatCurrency(remainingForFree, settings.currency)}</span> more for free delivery.
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mb-3" />
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Your cart is empty</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 mb-5">
                Explore our fresh burgers, pizzas, and crispy combo boxes.
              </p>
              <Link
                to="/menu"
                onClick={() => setIsCartDrawerOpen(false)}
                className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors"
              >
                Browse Menu
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const extras = [
                ...(item.customization.selectedCheese ?? []),
                ...(item.customization.selectedToppings ?? []),
                ...(item.customization.selectedSauces ?? []),
              ]
                .map((e) => e.label)
                .join(', ');

              return (
                <div
                  key={item.cartItemId}
                  className="flex gap-3.5 pb-4 border-b border-zinc-100 dark:border-zinc-800/80 last:border-b-0"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0 bg-zinc-100 dark:bg-zinc-900"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-zinc-400 hover:text-rose-600 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {item.customization.selectedSize?.label ?? 'Standard'}
                      {extras ? ` · ${extras}` : ''}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-zinc-200 dark:border-zinc-700 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                          className="p-1.5 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-l-lg cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                          className="p-1.5 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-r-lg cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3 bg-zinc-50 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-600 dark:text-zinc-400">Subtotal</span>
              <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-white">
                {formatCurrency(cartSubtotal, settings.currency)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={() => setIsCartDrawerOpen(false)}
                className="text-center px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={() => setIsCartDrawerOpen(false)}
                className="text-center px-4 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
