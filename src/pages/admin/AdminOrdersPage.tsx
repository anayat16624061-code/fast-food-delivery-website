import React, { useMemo, useState } from 'react';
import { Eye, MessageCircle, Printer } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Order, OrderStatus, PaymentStatus } from '../../types';
import {
  ALL_ORDER_STATUSES,
  buildWhatsAppOrderUrl,
  formatCurrency,
  formatDateTime,
  getOrderStatusStyle,
  getPaymentMethodLabel,
} from '../../utils/helpers';
import { Button, Input, Modal, SearchBar, Textarea } from '../../components/common/UI';

export function AdminOrdersPage() {
  const { orders, updateOrderStatus, updateOrderDetails, settings } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder: Order | undefined = orders.find((o) => o.id === selectedOrderId);

  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending_cod');

  const openOrder = (o: Order) => {
    setSelectedOrderId(o.id);
    setRiderName(o.assignedRiderName ?? '');
    setRiderPhone(o.assignedRiderPhone ?? '');
    setAdminNotes(o.adminNotes ?? '');
    setEditAddress(o.deliveryAddress.completeAddress ?? '');
    setPaymentStatus(o.paymentStatus);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (dateFilter && !o.createdAt.startsWith(dateFilter)) return false;
      if (q && !`${o.id} ${o.customerName} ${o.phone}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [orders, search, statusFilter, dateFilter]);

  const handleSaveDetails = () => {
    if (!selectedOrder) return;
    updateOrderDetails(selectedOrder.id, {
      assignedRiderName: riderName.trim() || undefined,
      assignedRiderPhone: riderPhone.trim() || undefined,
      adminNotes: adminNotes.trim() || undefined,
      paymentStatus,
      deliveryAddress: {
        ...selectedOrder.deliveryAddress,
        completeAddress: editAddress.trim() || selectedOrder.deliveryAddress.completeAddress,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
          Order Management
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Accept, update statuses, assign riders, print receipts, and verify digital payments.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 no-print">
        <div className="md:col-span-6">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by Order ID, customer name, or phone..."
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
          >
            <option value="all">All Statuses ({orders.length})</option>
            {ALL_ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s} ({orders.filter((o) => o.status === s).length})
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="py-3 px-4 font-medium">Order ID</th>
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Items</th>
                <th className="py-3 px-4 font-medium">Payment</th>
                <th className="py-3 px-4 font-medium text-right">Total</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="font-mono text-xs font-semibold text-zinc-900 dark:text-white">{o.id}</p>
                    <p className="text-[11px] text-zinc-500 tabular-nums">{formatDateTime(o.createdAt)}</p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">{o.customerName}</p>
                    <p className="text-[11px] text-zinc-500">{o.phone}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-zinc-600 dark:text-zinc-400">
                    {o.items.reduce((s, i) => s + i.quantity, 0)} item(s) · {o.orderType}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-xs">
                    <p>{getPaymentMethodLabel(o.paymentMethod)}</p>
                    {o.paymentStatus === 'awaiting_verification' && (
                      <p className="text-[11px] text-amber-600 font-medium">Awaiting verification</p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                    {formatCurrency(o.grandTotal, settings.currency)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${getOrderStatusStyle(o.status)}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <Button size="sm" variant="outline" onClick={() => openOrder(o)}>
                      <Eye className="w-3.5 h-3.5" />
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-zinc-500">
                    No orders match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={`Order ${selectedOrder?.id ?? ''}`}
        subtitle={selectedOrder ? `Placed ${formatDateTime(selectedOrder.createdAt)}` : undefined}
        size="xl"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Quick Status Update */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800 no-print">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-zinc-500">Update Status:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)}
                  className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-sm font-medium"
                >
                  {ALL_ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                {selectedOrder.status === 'Order Placed' && (
                  <Button size="sm" onClick={() => updateOrderStatus(selectedOrder.id, 'Order Confirmed', 'Order accepted by kitchen')}>
                    Accept Order
                  </Button>
                )}
                {selectedOrder.status !== 'Cancelled' && selectedOrder.status !== 'Delivered' && (
                  <Button size="sm" variant="danger" onClick={() => updateOrderStatus(selectedOrder.id, 'Cancelled', 'Cancelled by admin')}>
                    Cancel
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={buildWhatsAppOrderUrl(settings, selectedOrder)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <Button size="sm" variant="secondary" onClick={() => window.print()}>
                  <Printer className="w-3.5 h-3.5" />
                  Print Receipt
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Items Receipt */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Items Summary</h3>
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm">
                  {selectedOrder.items.map((item) => (
                    <div key={item.cartItemId} className="py-2 flex justify-between gap-2">
                      <div>
                        <p className="font-medium">{item.quantity}x {item.name}</p>
                        <p className="text-xs text-zinc-500">
                          {item.customization.selectedSize?.label ?? 'Standard'}
                          {item.customization.specialInstructions ? ` · ${item.customization.specialInstructions}` : ''}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums shrink-0">
                        {formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Subtotal</span>
                    <span className="font-mono tabular-nums">{formatCurrency(selectedOrder.subtotal, settings.currency)}</span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount ({selectedOrder.promoCode})</span>
                      <span className="font-mono tabular-nums">-{formatCurrency(selectedOrder.discountAmount, settings.currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Delivery</span>
                    <span className="font-mono tabular-nums">{formatCurrency(selectedOrder.deliveryCharge, settings.currency)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">{formatCurrency(selectedOrder.grandTotal, settings.currency)}</span>
                  </div>
                </div>

                {/* History */}
                <div className="pt-4">
                  <h4 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Status Timeline</h4>
                  <ul className="space-y-1.5 text-xs text-zinc-500">
                    {selectedOrder.statusHistory.map((h, idx) => (
                      <li key={idx} className="flex justify-between gap-2">
                        <span>{h.status}{h.note ? ` — ${h.note}` : ''}</span>
                        <span className="tabular-nums shrink-0">{formatDateTime(h.timestamp)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Admin Controls */}
              <div className="space-y-4 no-print">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Delivery, Payment &amp; Notes
                </h3>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Payment Verification Status
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
                  >
                    <option value="pending_cod">Cash on Delivery Pending</option>
                    <option value="awaiting_verification">Awaiting Verification</option>
                    <option value="verified">Verified / Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                <Input label="Assigned Rider Name" value={riderName} onChange={(e) => setRiderName(e.target.value)} placeholder="e.g., Usman Ali" />
                <Input label="Rider Phone Number" value={riderPhone} onChange={(e) => setRiderPhone(e.target.value)} placeholder="0301-9988112" />
                <Textarea label="Delivery Address" rows={2} value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
                <Textarea label="Internal Admin Notes" rows={2} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Kitchen note or verification reference..." />
                <Button onClick={handleSaveDetails} className="w-full">Save Order Details</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
