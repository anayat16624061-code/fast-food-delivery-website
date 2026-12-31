import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, MessageCircle, PackageSearch, XCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  ORDER_FLOW_STEPS,
  buildWhatsAppOrderUrl,
  formatCurrency,
  formatDateTime,
  getOrderStatusStyle,
  getPaymentMethodLabel,
} from '../../utils/helpers';
import { Button, EmptyState, Input } from '../../components/common/UI';

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const { orders, settings } = useStore();

  const [orderIdInput, setOrderIdInput] = useState(initialId);
  const [phoneInput, setPhoneInput] = useState('');
  const [queryId, setQueryId] = useState(initialId);
  const [queryPhone, setQueryPhone] = useState('');

  const matchedOrder = useMemo(() => {
    const cleanId = queryId.trim().toUpperCase();
    if (!cleanId) return null;
    const found = orders.find((o) => o.id.toUpperCase() === cleanId);
    if (!found) return null;
    if (queryPhone.trim()) {
      const normalizedQuery = queryPhone.replace(/\D/g, '');
      const normalizedOrder = found.phone.replace(/\D/g, '');
      if (!normalizedOrder.includes(normalizedQuery)) return null;
    }
    return found;
  }, [orders, queryId, queryPhone]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setQueryId(orderIdInput);
    setQueryPhone(phoneInput);
  };

  const recentDemoIds = orders.slice(0, 3).map((o) => o.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white">
          Track Your Order
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
          Enter your Order ID (and optional phone number for verification) to check live status stored in this browser.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-6 mb-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5">
            <Input
              label="Order ID"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder="e.g., EC-10427"
              required
            />
          </div>
          <div className="sm:col-span-5">
            <Input
              label="Phone Verification (optional)"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="e.g., 0333-7123456"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" className="w-full h-[42px]">
              Track
            </Button>
          </div>
        </div>
        {recentDemoIds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Recent demo orders:</span>
            {recentDemoIds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setOrderIdInput(id);
                  setPhoneInput('');
                  setQueryId(id);
                  setQueryPhone('');
                }}
                className="font-mono text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
              >
                {id}
              </button>
            ))}
          </div>
        )}
      </form>

      {queryId && !matchedOrder && (
        <EmptyState
          icon={PackageSearch}
          title="Order not found"
          description="Check the Order ID or phone number and remember this demo tracks orders stored locally in this browser."
        />
      )}

      {matchedOrder && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Placed {formatDateTime(matchedOrder.createdAt)}
              </p>
              <h2 className="font-mono text-2xl font-bold text-zinc-900 dark:text-white mt-0.5">
                {matchedOrder.id}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-lg border text-xs font-semibold ${getOrderStatusStyle(
                  matchedOrder.status
                )}`}
              >
                {matchedOrder.status}
              </span>
              <a
                href={buildWhatsAppOrderUrl(settings, matchedOrder)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Progress Timeline */}
          {matchedOrder.status === 'Cancelled' ? (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300">
              <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold">This order was cancelled.</p>
                <p className="text-xs mt-1">
                  Updated {formatDateTime(matchedOrder.updatedAt)}.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {ORDER_FLOW_STEPS.map((step, idx) => {
                const currentIdx = ORDER_FLOW_STEPS.indexOf(matchedOrder.status);
                const done = idx <= currentIdx;
                const histEvent = matchedOrder.statusHistory.find((h) => h.status === step);
                return (
                  <div
                    key={step}
                    className={`p-3 rounded-lg border text-xs ${
                      done
                        ? 'border-orange-500/50 bg-orange-50 dark:bg-orange-950/25 text-zinc-900 dark:text-white'
                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[11px] tabular-nums">0{idx + 1}</span>
                      {done && <Check className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />}
                    </div>
                    <p className="font-semibold leading-snug">{step}</p>
                    {histEvent && (
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
                        {new Date(histEvent.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-sm">
            <div className="space-y-1.5">
              <h3 className="font-semibold text-zinc-900 dark:text-white mb-2">Delivery Details</h3>
              <p className="text-zinc-700 dark:text-zinc-300">{matchedOrder.customerName} · {matchedOrder.phone}</p>
              <p className="text-zinc-600 dark:text-zinc-400">
                {matchedOrder.orderType === 'pickup'
                  ? `Restaurant Pickup — ${settings.address}`
                  : `${matchedOrder.deliveryAddress.completeAddress}, ${matchedOrder.deliveryAddress.area}, ${matchedOrder.deliveryAddress.city}`}
              </p>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                Estimated Time: {matchedOrder.estimatedDeliveryTime} · Payment: {getPaymentMethodLabel(matchedOrder.paymentMethod)}
              </p>
              {matchedOrder.assignedRiderName && (
                <p className="text-xs text-orange-700 dark:text-orange-400 pt-1">
                  Assigned Rider: {matchedOrder.assignedRiderName} ({matchedOrder.assignedRiderPhone})
                </p>
              )}
            </div>

            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-white mb-2">Items Ordered</h3>
              <ul className="space-y-1.5 text-sm">
                {matchedOrder.items.map((item) => (
                  <li key={item.cartItemId} className="flex justify-between gap-2">
                    <span className="text-zinc-700 dark:text-zinc-300">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums">
                      {formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between font-bold">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(matchedOrder.grandTotal, settings.currency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
