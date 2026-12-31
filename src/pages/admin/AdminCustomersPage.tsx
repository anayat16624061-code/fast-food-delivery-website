import React, { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, formatDate, formatDateTime, getOrderStatusStyle } from '../../utils/helpers';
import { Button, Modal, SearchBar } from '../../components/common/UI';

export function AdminCustomersPage() {
  const { customers, orders, settings } = useStore();
  const [search, setSearch] = useState('');
  const [spendFilter, setSpendFilter] = useState<'all' | 'repeat' | 'vip'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const enriched = useMemo(() => {
    return customers.map((c) => {
      const custOrders = orders.filter(
        (o) =>
          o.customerId === c.id ||
          o.phone.replace(/\D/g, '') === c.phone.replace(/\D/g, '') ||
          o.email?.toLowerCase() === c.email.toLowerCase()
      );
      const validOrders = custOrders.filter((o) => o.status !== 'Cancelled');
      const totalSpent = validOrders.reduce((s, o) => s + o.grandTotal, 0);
      return { ...c, orders: custOrders, orderCount: custOrders.length, totalSpent };
    });
  }, [customers, orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched
      .filter((c) => {
        if (spendFilter === 'repeat' && c.orderCount < 2) return false;
        if (spendFilter === 'vip' && c.totalSpent < 3000) return false;
        if (q && !`${c.fullName} ${c.email} ${c.phone}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.totalSpent - a.totalSpent);
  }, [enriched, search, spendFilter]);

  const selected = enriched.find((c) => c.id === selectedId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
          Customer Management
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {customers.length} registered and guest customer profile(s).
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search name, email, or phone..."
          className="flex-1 max-w-md"
        />
        <select
          value={spendFilter}
          onChange={(e) => setSpendFilter(e.target.value as typeof spendFilter)}
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
        >
          <option value="all">All Customers</option>
          <option value="repeat">Repeat Customers (2+ orders)</option>
          <option value="vip">High Spend (Rs. 3,000+)</option>
        </select>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Contact</th>
                <th className="py-3 px-4 font-medium">Primary Area</th>
                <th className="py-3 px-4 font-medium text-right">Orders</th>
                <th className="py-3 px-4 font-medium text-right">Total Spent</th>
                <th className="py-3 px-4 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="font-medium text-zinc-900 dark:text-white">{c.fullName}</p>
                    <p className="text-[11px] text-zinc-500">Joined {formatDate(c.createdAt)}</p>
                  </td>
                  <td className="py-3 px-4 text-xs whitespace-nowrap">
                    <p>{c.phone}</p>
                    <p className="text-zinc-500">{c.email}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-zinc-600 dark:text-zinc-400">
                    {c.savedAddresses[0]?.area ?? '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{c.orderCount}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums">
                    {formatCurrency(c.totalSpent, settings.currency)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelectedId(c.id)}>
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.fullName ?? ''}
        subtitle={selected ? `${selected.phone} · ${selected.email}` : undefined}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">Total Orders</p>
                <p className="font-mono text-xl font-bold tabular-nums">{selected.orderCount}</p>
              </div>
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">Lifetime Spend</p>
                <p className="font-mono text-xl font-bold tabular-nums">
                  {formatCurrency(selected.totalSpent, settings.currency)}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                Saved Addresses
              </h3>
              {selected.savedAddresses.length === 0 ? (
                <p className="text-xs text-zinc-500">No addresses saved.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {selected.savedAddresses.map((a, idx) => (
                    <li key={idx} className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <span className="font-semibold">{a.area}:</span> {a.completeAddress}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                Order History
              </h3>
              {selected.orders.length === 0 ? (
                <p className="text-xs text-zinc-500">No orders placed yet.</p>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                  {selected.orders.map((o) => (
                    <div key={o.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono font-semibold">{o.id}</p>
                        <p className="text-zinc-500 tabular-nums">{formatDateTime(o.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-0.5 rounded border text-[11px] ${getOrderStatusStyle(o.status)}`}>
                          {o.status}
                        </span>
                        <span className="font-mono font-semibold tabular-nums">
                          {formatCurrency(o.grandTotal, settings.currency)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
