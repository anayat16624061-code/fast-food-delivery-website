import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { exportToCsv, formatCurrency, getPaymentMethodLabel } from '../../utils/helpers';
import { Button } from '../../components/common/UI';

export function AdminReportsPage() {
  const { orders, products, settings, pushToast } = useStore();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly' | 'all'>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    return orders.filter((o) => {
      const ts = new Date(o.createdAt).getTime();
      if (fromDate && o.createdAt.slice(0, 10) < fromDate) return false;
      if (toDate && o.createdAt.slice(0, 10) > toDate) return false;
      if (period === 'daily' && now - ts > 86400000) return false;
      if (period === 'weekly' && now - ts > 7 * 86400000) return false;
      if (period === 'monthly' && now - ts > 30 * 86400000) return false;
      if (period === 'yearly' && now - ts > 365 * 86400000) return false;
      return true;
    });
  }, [orders, period, fromDate, toDate]);

  const summary = useMemo(() => {
    const nonCancelled = filteredOrders.filter((o) => o.status !== 'Cancelled');
    const revenue = nonCancelled.reduce((s, o) => s + o.grandTotal, 0);
    const completed = filteredOrders.filter((o) => o.status === 'Delivered').length;
    const cancelled = filteredOrders.filter((o) => o.status === 'Cancelled').length;
    const deliveryRate = filteredOrders.length ? Math.round((completed / filteredOrders.length) * 100) : 0;

    const paymentMap: Record<string, { count: number; total: number }> = {};
    nonCancelled.forEach((o) => {
      const key = getPaymentMethodLabel(o.paymentMethod);
      if (!paymentMap[key]) paymentMap[key] = { count: 0, total: 0 };
      paymentMap[key].count += 1;
      paymentMap[key].total += o.grandTotal;
    });

    const prodStats: Record<string, { name: string; units: number; revenue: number }> = {};
    products.forEach((p) => {
      prodStats[p.id] = { name: p.name, units: 0, revenue: 0 };
    });
    nonCancelled.forEach((o) => {
      o.items.forEach((i) => {
        if (!prodStats[i.productId]) prodStats[i.productId] = { name: i.name, units: 0, revenue: 0 };
        prodStats[i.productId].units += i.quantity;
        prodStats[i.productId].revenue += i.unitPrice * i.quantity;
      });
    });

    const sortedProds = Object.values(prodStats).sort((a, b) => b.units - a.units);

    return {
      revenue,
      totalOrders: filteredOrders.length,
      completed,
      cancelled,
      deliveryRate,
      payments: Object.entries(paymentMap),
      bestSelling: sortedProds.slice(0, 6),
      leastSelling: sortedProds.filter((p) => p.units === 0).slice(0, 6).length
        ? sortedProds.slice(-6).reverse()
        : sortedProds.slice(-6).reverse(),
    };
  }, [filteredOrders, products]);

  const handleExportCsv = () => {
    exportToCsv(
      `ember-crust-report-${period}.csv`,
      ['Order ID', 'Date', 'Customer', 'Phone', 'Type', 'Payment', 'Status', 'Subtotal', 'Discount', 'Delivery', 'Grand Total'],
      filteredOrders.map((o) => [
        o.id,
        o.createdAt,
        o.customerName,
        o.phone,
        o.orderType,
        getPaymentMethodLabel(o.paymentMethod),
        o.status,
        o.subtotal,
        o.discountAmount,
        o.deliveryCharge,
        o.grandTotal,
      ])
    );
    pushToast('success', 'CSV exported', `Downloaded ${filteredOrders.length} order record(s).`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            Reports &amp; Analytics
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Filter sales periods, export CSV ledgers, or print formatted summaries.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportCsv}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="w-4 h-4" />
            Print Report
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] flex flex-wrap items-center gap-3 no-print">
        <div className="inline-flex p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900">
          {(['daily', 'weekly', 'monthly', 'yearly', 'all'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize cursor-pointer ${
                period === p ? 'bg-white dark:bg-zinc-800 shadow-sm text-zinc-900 dark:text-white' : 'text-zinc-500'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs"
        />
        <span className="text-xs text-zinc-400">to</span>
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs"
        />
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Revenue', val: formatCurrency(summary.revenue, settings.currency) },
          { label: 'Total Orders', val: summary.totalOrders },
          { label: 'Completed', val: summary.completed },
          { label: 'Cancelled', val: summary.cancelled },
          { label: 'Fulfillment Rate', val: `${summary.deliveryRate}%` },
        ].map((item) => (
          <div key={item.label} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
            <p className="text-xs text-zinc-500">{item.label}</p>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums">{item.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
          <h2 className="font-semibold text-sm mb-3">Payment Methods</h2>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
            {summary.payments.map(([method, data]) => (
              <div key={method} className="py-2.5 flex justify-between">
                <span>{method} ({data.count})</span>
                <span className="font-mono font-semibold tabular-nums">
                  {formatCurrency(data.total, settings.currency)}
                </span>
              </div>
            ))}
            {summary.payments.length === 0 && <p className="text-zinc-500 py-4">No orders in range.</p>}
          </div>
        </div>

        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
          <h2 className="font-semibold text-sm mb-3">Best-Selling Dishes</h2>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
            {summary.bestSelling.map((p) => (
              <div key={p.name} className="py-2.5 flex justify-between gap-2">
                <span className="truncate">{p.name}</span>
                <span className="font-mono tabular-nums shrink-0">{p.units} sold</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
          <h2 className="font-semibold text-sm mb-3">Least-Selling Dishes</h2>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
            {summary.leastSelling.map((p) => (
              <div key={p.name} className="py-2.5 flex justify-between gap-2">
                <span className="truncate">{p.name}</span>
                <span className="font-mono tabular-nums shrink-0">{p.units} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
