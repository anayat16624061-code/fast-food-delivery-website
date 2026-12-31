import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CartItem, ProductOption, ProductSize } from '../../types';
import { calculatePromoDiscount, formatCurrency } from '../../utils/helpers';
import { SafeImage } from '../../components/common/SafeImage';
import { Button, ConfirmDialog, EmptyState, Modal, Textarea } from '../../components/common/UI';

export function CartPage() {
  const {
    cart,
    cartSubtotal,
    updateCartQuantity,
    updateCartItem,
    removeFromCart,
    clearCart,
    promocodes,
    products,
    settings,
    pushToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Edit customization modal state
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [editSize, setEditSize] = useState<ProductSize | undefined>();
  const [editCheese, setEditCheese] = useState<ProductOption[]>([]);
  const [editToppings, setEditToppings] = useState<ProductOption[]>([]);
  const [editSauces, setEditSauces] = useState<ProductOption[]>([]);
  const [editNote, setEditNote] = useState('');

  const appliedPromo = useMemo(
    () => promocodes.find((p) => p.code.toUpperCase() === appliedPromoCode.toUpperCase()),
    [promocodes, appliedPromoCode]
  );

  const promoEval = useMemo(
    () => calculatePromoDiscount(appliedPromo, cartSubtotal, cart),
    [appliedPromo, cartSubtotal, cart]
  );

  const discountAmount = promoEval.error ? 0 : promoEval.discount;
  const deliveryCharge =
    cartSubtotal >= settings.freeDeliveryThreshold || cartSubtotal === 0
      ? 0
      : settings.defaultDeliveryCharge;
  const grandTotal = Math.max(0, cartSubtotal - discountAmount + deliveryCharge);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const found = promocodes.find((p) => p.code.toUpperCase() === code);
    if (!found) {
      pushToast('error', 'Invalid promo code', `No active code found for "${code}".`);
      return;
    }
    const result = calculatePromoDiscount(found, cartSubtotal, cart);
    if (result.error) {
      pushToast('warning', 'Cannot apply promo', result.error);
      return;
    }
    setAppliedPromoCode(found.code);
    pushToast('success', 'Promo applied', `Saved ${formatCurrency(result.discount, settings.currency)}!`);
  };

  const openEditModal = (item: CartItem) => {
    setEditingItem(item);
    setEditSize(item.customization.selectedSize);
    setEditCheese(item.customization.selectedCheese ?? []);
    setEditToppings(item.customization.selectedToppings ?? []);
    setEditSauces(item.customization.selectedSauces ?? []);
    setEditNote(item.customization.specialInstructions ?? '');
  };

  const saveEditCustomization = () => {
    if (!editingItem) return;
    const sizeDelta = editSize?.priceDelta ?? 0;
    const extras =
      editCheese.reduce((s, o) => s + o.price, 0) +
      editToppings.reduce((s, o) => s + o.price, 0) +
      editSauces.reduce((s, o) => s + o.price, 0);
    const nextUnitPrice = editingItem.baseUnitPrice + sizeDelta + extras;
    updateCartItem(editingItem.cartItemId, {
      unitPrice: nextUnitPrice,
      customization: {
        selectedSize: editSize,
        selectedCheese: editCheese,
        selectedToppings: editToppings,
        selectedSauces: editSauces,
        specialInstructions: editNote.trim() || undefined,
      },
    });
    setEditingItem(null);
  };

  const editingProduct = editingItem
    ? products.find((p) => p.id === editingItem.productId)
    : undefined;

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping cart is empty"
          description="Looks like you haven't added any smash burgers, pizzas, or crispy combos yet."
          action={
            <Link
              to="/menu"
              className="px-6 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors"
            >
              Explore Menu
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white">
            Shopping Cart
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Review items, edit customizations, or apply a promo code before checkout.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setConfirmClearOpen(true)}>
          <Trash2 className="w-3.5 h-3.5" />
          Clear Cart
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => {
            const extras = [
              ...(item.customization.selectedCheese ?? []),
              ...(item.customization.selectedToppings ?? []),
              ...(item.customization.selectedSauces ?? []),
            ];
            return (
              <div
                key={item.cartItemId}
                className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]"
              >
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  className="w-full sm:w-28 h-28 rounded-lg object-cover shrink-0 bg-zinc-100 dark:bg-zinc-900"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.productId}`}
                        className="font-semibold text-base text-zinc-900 dark:text-white hover:text-orange-600 transition-colors"
                      >
                        {item.name}
                      </Link>
                      <span className="font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-white shrink-0">
                        {formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Size: {item.customization.selectedSize?.label ?? 'Standard'} · Unit:{' '}
                      <span className="font-mono tabular-nums">
                        {formatCurrency(item.unitPrice, settings.currency)}
                      </span>
                    </p>
                    {extras.length > 0 && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                        Extras: {extras.map((e) => e.label).join(', ')}
                      </p>
                    )}
                    {item.customization.specialInstructions && (
                      <p className="text-xs text-orange-700 dark:text-orange-400 mt-1">
                        Note: {item.customization.specialInstructions}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center border border-zinc-200 dark:border-zinc-700 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                        className="p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-l-lg cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-mono tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                        className="p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-r-lg cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300 hover:text-orange-600 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit options
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141417] p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-semibold text-base text-zinc-900 dark:text-white">Order Summary</h2>

          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <Tag className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (e.g. EMBER20)"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm uppercase focus:outline-none focus:border-orange-500"
              />
            </div>
            <Button type="submit" variant="secondary" size="sm">
              Apply
            </Button>
          </form>

          {appliedPromoCode && !promoEval.error && (
            <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-lg">
              <span>Applied: {appliedPromoCode}</span>
              <button
                onClick={() => setAppliedPromoCode('')}
                className="underline cursor-pointer"
              >
                Remove
              </button>
            </div>
          )}

          <div className="space-y-2.5 text-sm border-t border-zinc-200 dark:border-zinc-800 pt-4">
            <div className="flex justify-between">
              <span className="text-zinc-600 dark:text-zinc-400">Subtotal</span>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-white">
                {formatCurrency(cartSubtotal, settings.currency)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                <span>Discount ({appliedPromoCode})</span>
                <span className="font-mono tabular-nums">
                  -{formatCurrency(discountAmount, settings.currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-zinc-600 dark:text-zinc-400">Estimated Delivery</span>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-white">
                {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge, settings.currency)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800 text-base font-bold">
              <span className="text-zinc-900 dark:text-white">Grand Total</span>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-white">
                {formatCurrency(grandTotal, settings.currency)}
              </span>
            </div>
          </div>

          <Link
            to="/checkout"
            state={{ promoCode: appliedPromoCode }}
            className="block w-full text-center px-6 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors"
          >
            Proceed to Checkout
          </Link>
          <p className="text-[11px] text-center text-zinc-500 dark:text-zinc-400">
            Free delivery automatically unlocked over {formatCurrency(settings.freeDeliveryThreshold, settings.currency)}.
          </p>
        </div>
      </div>

      {/* Edit Customization Modal */}
      <Modal
        open={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title={`Customize ${editingItem?.name ?? ''}`}
        size="md"
      >
        {editingProduct && (
          <div className="space-y-4">
            {editingProduct.sizes.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Size</p>
                <div className="grid grid-cols-2 gap-2">
                  {editingProduct.sizes.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setEditSize(s)}
                      className={`px-3 py-2 rounded-lg border text-xs text-left cursor-pointer ${
                        editSize?.id === s.id
                          ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/30 font-medium'
                          : 'border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      {s.label} {s.priceDelta > 0 ? `(+${formatCurrency(s.priceDelta)})` : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {[
              { title: 'Extra Cheese', opts: editingProduct.extraCheeseOptions, val: editCheese, set: setEditCheese },
              { title: 'Extra Toppings', opts: editingProduct.extraToppings, val: editToppings, set: setEditToppings },
              { title: 'Extra Sauces', opts: editingProduct.extraSauces, val: editSauces, set: setEditSauces },
            ].map(
              (group) =>
                group.opts.length > 0 && (
                  <div key={group.title}>
                    <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                      {group.title}
                    </p>
                    <div className="space-y-1.5">
                      {group.opts.map((opt) => (
                        <label
                          key={opt.id}
                          className="flex items-center justify-between text-xs p-2 rounded border border-zinc-200 dark:border-zinc-800 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={group.val.some((x) => x.id === opt.id)}
                              onChange={() =>
                                group.set((prev) =>
                                  prev.some((x) => x.id === opt.id)
                                    ? prev.filter((x) => x.id !== opt.id)
                                    : [...prev, opt]
                                )
                              }
                              className="accent-orange-600"
                            />
                            {opt.label}
                          </span>
                          <span className="font-mono text-zinc-500">+{formatCurrency(opt.price)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )
            )}

            <Textarea
              label="Special Instructions"
              rows={2}
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditingItem(null)}>
                Cancel
              </Button>
              <Button onClick={saveEditCustomization}>Update Item</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear shopping cart?"
        message="This will remove all items from your cart. You can add them back from the menu anytime."
        confirmLabel="Clear Cart"
        onConfirm={() => {
          clearCart();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
