import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CheckCircle2, MessageCircle, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Order, OrderType, PaymentMethod } from '../../types';
import {
  buildWhatsAppOrderUrl,
  calculatePromoDiscount,
  formatCurrency,
  getPaymentMethodLabel,
} from '../../utils/helpers';
import { Button, EmptyState, Input, Textarea } from '../../components/common/UI';

interface CheckoutFormValues {
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  area: string;
  houseNumber: string;
  street: string;
  completeAddress: string;
  instructions: string;
}

export function CheckoutPage() {
  const location = useLocation();
  const initialPromo = (location.state as { promoCode?: string } | null)?.promoCode ?? '';
  const { cart, cartSubtotal, settings, promocodes, currentCustomer, placeOrder, pushToast } =
    useStore();

  const activeAreas = useMemo(
    () => settings.deliveryAreas.filter((a) => a.isActive),
    [settings.deliveryAreas]
  );

  const [orderType, setOrderType] = useState<OrderType>(
    settings.deliveryEnabled ? 'delivery' : 'pickup'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [promoInput, setPromoInput] = useState(initialPromo);
  const [appliedPromoCode, setAppliedPromoCode] = useState(initialPromo);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const defaultAddr = currentCustomer?.savedAddresses[0];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    defaultValues: {
      fullName: currentCustomer?.fullName ?? '',
      phone: currentCustomer?.phone ?? '',
      whatsapp: currentCustomer?.whatsapp ?? currentCustomer?.phone ?? '',
      email: currentCustomer?.email ?? '',
      city: defaultAddr?.city ?? 'Lahore',
      area: defaultAddr?.area ?? activeAreas[0]?.name ?? 'Gulberg III',
      houseNumber: defaultAddr?.houseNumber ?? '',
      street: defaultAddr?.street ?? '',
      completeAddress: defaultAddr?.completeAddress ?? '',
      instructions: defaultAddr?.instructions ?? '',
    },
  });

  const selectedAreaName = watch('area');
  const selectedArea = activeAreas.find((a) => a.name === selectedAreaName) ?? activeAreas[0];

  const appliedPromo = promocodes.find(
    (p) => p.code.toUpperCase() === appliedPromoCode.toUpperCase()
  );
  const promoEval = calculatePromoDiscount(appliedPromo, cartSubtotal, cart);
  const discountAmount = promoEval.error ? 0 : promoEval.discount;

  const deliveryCharge = useMemo(() => {
    if (orderType === 'pickup') return 0;
    if (cartSubtotal >= settings.freeDeliveryThreshold) return 0;
    return selectedArea?.deliveryCharge ?? settings.defaultDeliveryCharge;
  }, [orderType, cartSubtotal, settings.freeDeliveryThreshold, settings.defaultDeliveryCharge, selectedArea]);

  const grandTotal = Math.max(0, cartSubtotal - discountAmount + deliveryCharge);

  const applyPromo = () => {
    const clean = promoInput.trim().toUpperCase();
    if (!clean) return;
    const found = promocodes.find((p) => p.code.toUpperCase() === clean);
    if (!found) {
      pushToast('error', 'Promo code not found');
      return;
    }
    const res = calculatePromoDiscount(found, cartSubtotal, cart);
    if (res.error) {
      pushToast('warning', 'Promo unavailable', res.error);
      return;
    }
    setAppliedPromoCode(found.code);
    pushToast('success', 'Promo applied', `Discount: ${formatCurrency(res.discount, settings.currency)}`);
  };

  const onSubmit = (data: CheckoutFormValues) => {
    if (submitting) return;
    if (orderType === 'delivery' && selectedArea && cartSubtotal < selectedArea.minOrderAmount) {
      pushToast(
        'warning',
        'Minimum order amount',
        `${selectedArea.name} requires a minimum order of ${formatCurrency(selectedArea.minOrderAmount, settings.currency)}.`
      );
      return;
    }

    setSubmitting(true);
    const result = placeOrder({
      customerName: data.fullName,
      phone: data.phone,
      whatsapp: data.whatsapp || data.phone,
      email: data.email,
      orderType,
      paymentMethod,
      deliveryAddress: {
        city: data.city,
        area: orderType === 'pickup' ? 'Restaurant Pickup' : data.area,
        houseNumber: orderType === 'pickup' ? '' : data.houseNumber,
        street: orderType === 'pickup' ? '' : data.street,
        completeAddress:
          orderType === 'pickup'
            ? settings.address
            : data.completeAddress || `${data.houseNumber}, ${data.street}, ${data.area}`,
        instructions: data.instructions,
      },
      promoCode: appliedPromoCode || undefined,
      deliveryCharge,
    });
    setSubmitting(false);

    if (!result.ok || !result.order) {
      pushToast('error', 'Could not place order', result.error || 'Please review your details.');
      return;
    }
    setConfirmedOrder(result.order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Confirmation Screen
  if (confirmedOrder) {
    const isDigital = confirmedOrder.paymentMethod !== 'cod';
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-8 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white">
            Order Received
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
            Your order <span className="font-mono font-semibold text-zinc-900 dark:text-white">{confirmedOrder.id}</span> has been saved locally in this browser.
          </p>

          {isDigital && (
            <div className="mt-6 p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-left text-sm">
              <p className="font-semibold text-amber-900 dark:text-amber-300">
                Awaiting Payment Verification ({getPaymentMethodLabel(confirmedOrder.paymentMethod)})
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-400 mt-1 leading-relaxed">
                This local demo does not charge online payments automatically. Please transfer{' '}
                <span className="font-mono font-semibold">{formatCurrency(confirmedOrder.grandTotal, settings.currency)}</span>{' '}
                using the instructions below and share your receipt on WhatsApp.
              </p>
              {confirmedOrder.paymentMethod === 'easypaisa' && (
                <p className="text-xs font-mono mt-2 text-zinc-800 dark:text-zinc-200">
                  Easypaisa: {settings.payments.easypaisaAccount} ({settings.payments.easypaisaName})
                </p>
              )}
              {confirmedOrder.paymentMethod === 'jazzcash' && (
                <p className="text-xs font-mono mt-2 text-zinc-800 dark:text-zinc-200">
                  JazzCash: {settings.payments.jazzcashAccount} ({settings.payments.jazzcashName})
                </p>
              )}
              {confirmedOrder.paymentMethod === 'bank' && (
                <p className="text-xs font-mono mt-2 text-zinc-800 dark:text-zinc-200">
                  {settings.payments.bankName} · {settings.payments.bankIban} ({settings.payments.bankAccountTitle})
                </p>
              )}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Order Type</span>
              <span className="font-medium capitalize">{confirmedOrder.orderType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Estimated Time</span>
              <span className="font-medium">{confirmedOrder.estimatedDeliveryTime}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Payment Method</span>
              <span className="font-medium">{getPaymentMethodLabel(confirmedOrder.paymentMethod)}</span>
            </div>
            <div className="flex justify-between font-bold pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(confirmedOrder.grandTotal, settings.currency)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={buildWhatsAppOrderUrl(settings, confirmedOrder)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-800 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Send Summary via WhatsApp
            </a>
            <Link
              to={`/track-order?id=${confirmedOrder.id}`}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors"
            >
              Track Order
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="No items to checkout"
          description="Add food items to your cart before proceeding to checkout."
          action={
            <Link
              to="/menu"
              className="px-6 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium"
            >
              Browse Menu
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white">Checkout</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Complete your details to confirm your order. Orders persist locally in this browser.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Fulfillment Type */}
          <section className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
            <h2 className="font-semibold text-base text-zinc-900 dark:text-white mb-4">
              1. Delivery or Pickup
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {settings.deliveryEnabled && (
                <button
                  type="button"
                  onClick={() => setOrderType('delivery')}
                  className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                    orderType === 'delivery'
                      ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300'
                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  Home Delivery
                </button>
              )}
              {settings.pickupEnabled && (
                <button
                  type="button"
                  onClick={() => setOrderType('pickup')}
                  className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                    orderType === 'pickup'
                      ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300'
                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  Restaurant Pickup
                </button>
              )}
            </div>
            {orderType === 'pickup' && (
              <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                Pickup Address: {settings.address} (ready in ~20–25 mins).
              </p>
            )}
          </section>

          {/* Customer Details */}
          <section className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4">
            <h2 className="font-semibold text-base text-zinc-900 dark:text-white">
              2. Customer Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name *"
                {...register('fullName', { required: 'Full name is required' })}
                error={errors.fullName?.message}
                placeholder="Hamza Tariq"
              />
              <Input
                label="Email (optional)"
                type="email"
                {...register('email')}
                placeholder="you@example.com"
              />
              <Input
                label="Phone Number *"
                {...register('phone', {
                  required: 'Phone number is required',
                  minLength: { value: 10, message: 'Enter a valid phone number' },
                })}
                error={errors.phone?.message}
                placeholder="0300-1234567"
              />
              <Input
                label="WhatsApp Number"
                {...register('whatsapp')}
                placeholder="0300-1234567"
              />
            </div>

            {orderType === 'delivery' && (
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="City *"
                    {...register('city', { required: 'City is required' })}
                    error={errors.city?.message}
                  />
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Delivery Area *
                    </label>
                    <select
                      {...register('area', { required: 'Select a delivery area' })}
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                    >
                      {activeAreas.map((area) => (
                        <option key={area.id} value={area.name}>
                          {area.name} ({formatCurrency(area.deliveryCharge, settings.currency)} · ~{area.estimatedMinutes}m)
                        </option>
                      ))}
                    </select>
                  </div>
                  <Input
                    label="House / Flat Number *"
                    {...register('houseNumber', { required: 'House/Flat number is required' })}
                    error={errors.houseNumber?.message}
                    placeholder="42-B"
                  />
                  <Input
                    label="Street / Sector *"
                    {...register('street', { required: 'Street/Sector is required' })}
                    error={errors.street?.message}
                    placeholder="Street 7, Sector K"
                  />
                </div>
                <Input
                  label="Complete Delivery Address *"
                  {...register('completeAddress', { required: 'Complete address is required' })}
                  error={errors.completeAddress?.message}
                  placeholder="Nearby landmark, floor, gate info..."
                />
                <Textarea
                  label="Additional Delivery Instructions"
                  rows={2}
                  {...register('instructions')}
                  placeholder="Ring bell once, call on arrival, leave at reception..."
                />
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4">
            <h2 className="font-semibold text-base text-zinc-900 dark:text-white">
              3. Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'cod' as PaymentMethod, label: 'Cash on Delivery', enabled: settings.payments.codEnabled },
                { key: 'easypaisa' as PaymentMethod, label: 'Easypaisa', enabled: settings.payments.easypaisaEnabled },
                { key: 'jazzcash' as PaymentMethod, label: 'JazzCash', enabled: settings.payments.jazzcashEnabled },
                { key: 'bank' as PaymentMethod, label: 'Bank Transfer', enabled: settings.payments.bankEnabled },
              ]
                .filter((m) => m.enabled)
                .map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setPaymentMethod(m.key)}
                    className={`px-4 py-3 rounded-lg border text-sm font-medium text-left transition-colors cursor-pointer ${
                      paymentMethod === m.key
                        ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
            </div>

            {paymentMethod === 'easypaisa' && (
              <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                <p className="font-semibold text-zinc-900 dark:text-white">
                  Easypaisa Instructions (awaiting verification after order)
                </p>
                <p className="font-mono">{settings.payments.easypaisaAccount} — {settings.payments.easypaisaName}</p>
                <p className="text-zinc-500">{settings.payments.easypaisaInstructions}</p>
              </div>
            )}
            {paymentMethod === 'jazzcash' && (
              <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                <p className="font-semibold text-zinc-900 dark:text-white">
                  JazzCash Instructions (awaiting verification after order)
                </p>
                <p className="font-mono">{settings.payments.jazzcashAccount} — {settings.payments.jazzcashName}</p>
                <p className="text-zinc-500">{settings.payments.jazzcashInstructions}</p>
              </div>
            )}
            {paymentMethod === 'bank' && (
              <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                <p className="font-semibold text-zinc-900 dark:text-white">
                  Bank Transfer Instructions (awaiting verification after order)
                </p>
                <p className="font-mono">{settings.payments.bankName} · {settings.payments.bankIban}</p>
                <p className="font-mono">{settings.payments.bankAccountTitle}</p>
                <p className="text-zinc-500">{settings.payments.bankInstructions}</p>
              </div>
            )}
          </section>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141417] p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-semibold text-base text-zinc-900 dark:text-white">Order Summary</h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.cartItemId} className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {item.quantity}x {item.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.customization.selectedSize?.label ?? 'Standard'}
                  </p>
                </div>
                <span className="font-mono text-xs font-medium tabular-nums shrink-0 text-zinc-900 dark:text-zinc-100">
                  {formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Promo code"
              className="flex-1 min-w-0 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm uppercase focus:outline-none focus:border-orange-500"
            />
            <Button type="button" variant="secondary" size="sm" onClick={applyPromo}>
              Apply
            </Button>
          </div>

          <div className="space-y-2 text-sm pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex justify-between">
              <span className="text-zinc-600 dark:text-zinc-400">Subtotal</span>
              <span className="font-mono tabular-nums">{formatCurrency(cartSubtotal, settings.currency)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                <span>Discount ({appliedPromoCode})</span>
                <span className="font-mono tabular-nums">-{formatCurrency(discountAmount, settings.currency)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-zinc-600 dark:text-zinc-400">
                Delivery ({orderType === 'pickup' ? 'Pickup' : selectedArea?.name ?? 'Standard'})
              </span>
              <span className="font-mono tabular-nums">
                {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge, settings.currency)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <span>Final Amount</span>
              <span className="font-mono tabular-nums">{formatCurrency(grandTotal, settings.currency)}</span>
            </div>
          </div>

          <Button type="submit" size="lg" disabled={submitting} className="w-full">
            Confirm Order · {formatCurrency(grandTotal, settings.currency)}
          </Button>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center">
            By placing this order you agree to our local demo checkout terms.
          </p>
        </aside>
      </form>
    </div>
  );
}
