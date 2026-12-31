import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, formatDateTime, getOrderStatusStyle } from '../../utils/helpers';

const PIE_COLORS = ['#ea580c', '#f59e0b', '#10b981', '#52525b', '#e11d48', '#2563eb', '#8b5cf6'];

export function AdminOverviewPage() {
  const { orders, customers, inventory, settings } = useStore();
  const [range, setRange] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const stats = useMemo(() => {
    const nonCancelled = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = nonCancelled.reduce((s, o) => s + o.grandTotal, 0);
    const todayStr = new Date().toISOString().split('T')[0];
    const todayRevenue = nonCancelled
      .filter((o) => o.createdAt.startsWith(todayStr))
      .reduce((s, o) => s + o.grandTotal, 0);
    const pendingOrders = orders.filter((o) =>
      ['Order Placed', 'Order Confirmed', 'Preparing Food', 'Ready for Delivery', 'Out for Delivery'].includes(o.status)
    ).length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;
    const avgOrderValue = nonCancelled.length ? totalRevenue / nonCancelled.length : 0;

    return {
      totalRevenue,
      todayRevenue,
      totalOrders: orders.length,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalCustomers: customers.length,
      avgOrderValue,
    };
  }, [orders, customers]);

  const salesSeries = useMemo(() => {
    const buckets: Record<string, { label: string; revenue: number; orders: number }> = {};
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');

    if (range === 'daily') {
      for (let i = 6; i >= 0; i -= 1) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        buckets[key] = {
          label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: 0,
          orders: 0,
        };
      }
      validOrders.forEach((o) => {
        const key = o.createdAt.split('T')[0];
        if (buckets[key]) {
          buckets[key].revenue += o.grandTotal;
          buckets[key].orders += 1;
        }
      });
    } else if (range === 'weekly') {
      for (let w = 3; w >= 0; w -= 1) {
        const label = w === 0 ? 'This Week' : `${w}w ago`;
        buckets[`w${w}`] = { label, revenue: 0, orders: 0 };
      }
      validOrders.forEach((o) => {
        const diffDays = Math.floor((Date.now() - new Date(o.createdAt).getTime()) / (1000 * 60 * 60 * 24));
        const w = Math.min(3, Math.floor(diffDays / 7));
        buckets[`w${w}`].revenue += o.grandTotal;
        buckets[`w${w}`].orders += 1;
      });
    } else {
      for (let m = 5; m >= 0; m -= 1) {
        const d = new Date();
        d.setMonth(d.getMonth() - m);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        buckets[key] = {
          label: d.toLocaleDateString('en-US', { month: 'short' }),
          revenue: 0,
          orders: 0,
        };
      }
      validOrders.forEach((o) => {
        const key = o.createdAt.slice(0, 7);
        if (buckets[key]) {
          buckets[key].revenue += o.grandTotal;
          buckets[key].orders += 1;
        }
      });
    }
    return Object.values(buckets);
  }, [orders, range]);

  const topProductsData = useMemo(() => {
    const counts: Record<string, { name: string; qty: number; revenue: number }> = {};
    orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        o.items.forEach((i) => {
          if (!counts[i.productId]) {
            counts[i.productId] = { name: i.name, qty: 0, revenue: 0 };
          }
          counts[i.productId].qty += i.quantity;
          counts[i.productId].revenue += i.unitPrice * i.quantity;
        });
      });
    return Object.values(counts)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);
  }, [orders]);

  const statusData = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach((o) => {
      map[o.status] = (map[o.status] ?? 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const lowStockItems = inventory.filter((i) => i.quantity <= i.lowStockThreshold);

  const kpis = [
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue, settings.currency) },
    { label: "Today's Revenue", value: formatCurrency(stats.todayRevenue, settings.currency) },
    { label: 'Total Orders', value: stats.totalOrders },
    { label: 'Pending Orders', value: stats.pendingOrders },
    { label: 'Completed Orders', value: stats.completedOrders },
    { label: 'Cancelled Orders', value: stats.cancelledOrders },
    { label: 'Total Customers', value: stats.totalCustomers },
    { label: 'Avg Order Value', value: formatCurrency(stats.avgOrderValue, settings.currency) },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
            Dashboard Overview
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Live metrics calculated directly from LocalStorage orders, customers, and inventory.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 shrink-0">
          {(['daily', 'weekly', 'monthly'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                range === r
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="p-4 sm:p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]"
          >
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{kpi.label}</p>
            <p className="mt-2 font-mono text-xl sm:text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Low Stock Banner */}
      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-sm text-amber-900 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <span className="font-semibold">{lowStockItems.length} low-stock ingredient(s):</span>{' '}
              {lowStockItems.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(', ')}
            </div>
          </div>
          <Link
            to="/admin/inventory"
            className="text-xs font-semibold text-amber-900 dark:text-amber-300 underline whitespace-nowrap shrink-0"
          >
            Manage Stock
          </Link>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
          <h2 className="font-semibold text-sm text-zinc-900 dark:text-white mb-4 capitalize">
            {range} Revenue Overview
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.18} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 12, fill: '#71717a' }} />
                <Tooltip
                  formatter={(value: unknown) => [formatCurrency(Number(value || 0), settings.currency), 'Revenue']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #27272a', backgroundColor: '#18181b', color: '#fff', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#ea580c" strokeWidth={2} fill="#ea580c" fillOpacity={0.16} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
          <h2 className="font-semibold text-sm text-zinc-900 dark:text-white mb-4">
            Order Status Distribution
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #27272a', backgroundColor: '#18181b', color: '#fff', fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
            {statusData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="truncate">{s.name}: {s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Popularity + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
          <h2 className="font-semibold text-sm text-zinc-900 dark:text-white mb-4">
            Best-Selling Products (Units Sold)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProductsData} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.18} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: '#71717a' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #27272a', backgroundColor: '#18181b', color: '#fff', fontSize: 12 }}
                />
                <Bar dataKey="qty" fill="#ea580c" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-sm text-zinc-900 dark:text-white">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-medium text-orange-600 inline-flex items-center gap-1 hover:underline">
              Manage All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="py-2 pr-3 font-medium">Order</th>
                  <th className="py-2 pr-3 font-medium">Customer</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="py-2.5 pr-3">
                      <p className="font-mono text-xs font-semibold">{o.id}</p>
                      <p className="text-[11px] text-zinc-400 tabular-nums">{formatDateTime(o.createdAt)}</p>
                    </td>
                    <td className="py-2.5 pr-3 text-xs">{o.customerName}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap ${getOrderStatusStyle(o.status)}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-xs font-semibold tabular-nums">
                      {formatCurrency(o.grandTotal, settings.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
