import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DeliveryArea } from '../../types';
import { formatCurrency, generateId } from '../../utils/helpers';
import { Button, Input } from '../../components/common/UI';

export function AdminDeliveryPage() {
  const { settings, updateSettings, orders, updateOrderDetails } = useStore();

  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('Lahore');
  const [newCharge, setNewCharge] = useState('180');
  const [newMinOrder, setNewMinOrder] = useState('600');
  const [newMinutes, setNewMinutes] = useState('35');

  const [riderInputs, setRiderInputs] = useState<Record<string, { name: string; phone: string }>>({});

  const activeDeliveryOrders = orders.filter(
    (o) =>
      o.orderType === 'delivery' &&
      !['Delivered', 'Cancelled'].includes(o.status)
  );

  const handleAddArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const area: DeliveryArea = {
      id: generateId('area'),
      name: newName.trim(),
      city: newCity.trim() || 'Lahore',
      deliveryCharge: Math.max(0, Number(newCharge) || 0),
      minOrderAmount: Math.max(0, Number(newMinOrder) || 0),
      estimatedMinutes: Math.max(10, Number(newMinutes) || 35),
      isActive: true,
    };
    updateSettings({
      ...settings,
      deliveryAreas: [...settings.deliveryAreas, area],
    });
    setNewName('');
  };

  const toggleArea = (id: string) => {
    updateSettings({
      ...settings,
      deliveryAreas: settings.deliveryAreas.map((a) =>
        a.id === id ? { ...a, isActive: !a.isActive } : a
      ),
    });
  };

  const deleteArea = (id: string) => {
    updateSettings({
      ...settings,
      deliveryAreas: settings.deliveryAreas.filter((a) => a.id !== id),
    });
  };

  const assignRider = (orderId: string) => {
    const val = riderInputs[orderId];
    if (!val?.name?.trim()) return;
    updateOrderDetails(orderId, {
      assignedRiderName: val.name.trim(),
      assignedRiderPhone: val.phone?.trim() || '',
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
          Delivery Management
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Manage area-wise charges, thresholds, pickup availability, and rider dispatch.
        </p>
      </div>

      {/* Global Delivery Rules */}
      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Input
          label="Default Delivery Charge"
          type="number"
          min={0}
          value={settings.defaultDeliveryCharge}
          onChange={(e) => updateSettings({ ...settings, defaultDeliveryCharge: Number(e.target.value) || 0 })}
        />
        <Input
          label="Free Delivery Threshold"
          type="number"
          min={0}
          value={settings.freeDeliveryThreshold}
          onChange={(e) => updateSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) || 0 })}
        />
        <div className="flex flex-col justify-end gap-2 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.deliveryEnabled}
              onChange={(e) => updateSettings({ ...settings, deliveryEnabled: e.target.checked })}
              className="accent-orange-600"
            />
            Home Delivery Enabled
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.pickupEnabled}
              onChange={(e) => updateSettings({ ...settings, pickupEnabled: e.target.checked })}
              className="accent-orange-600"
            />
            Pickup Option Enabled
          </label>
        </div>
      </div>

      {/* Delivery Areas Table */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="font-semibold text-sm text-zinc-900 dark:text-white">Delivery Zones</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="py-3 px-4 font-medium">Area</th>
                <th className="py-3 px-4 font-medium">City</th>
                <th className="py-3 px-4 font-medium text-right">Fee</th>
                <th className="py-3 px-4 font-medium text-right">Min Order</th>
                <th className="py-3 px-4 font-medium text-right">Est. Time</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {settings.deliveryAreas.map((area) => (
                <tr key={area.id}>
                  <td className="py-3 px-4 font-medium">{area.name}</td>
                  <td className="py-3 px-4 text-xs text-zinc-500">{area.city}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {formatCurrency(area.deliveryCharge, settings.currency)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {formatCurrency(area.minOrderAmount, settings.currency)}
                  </td>
                  <td className="py-3 px-4 text-right text-xs tabular-nums">{area.estimatedMinutes} mins</td>
                  <td className="py-3 px-4 text-xs">
                    <button
                      onClick={() => toggleArea(area.id)}
                      className={`font-medium cursor-pointer hover:underline ${
                        area.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'
                      }`}
                    >
                      {area.isActive ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => deleteArea(area.id)} className="text-rose-600 p-1 cursor-pointer" aria-label={`Delete ${area.name}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleAddArea} className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 grid grid-cols-2 sm:grid-cols-6 gap-2.5 items-end">
          <Input label="Area Name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Askari 11" required />
          <Input label="City" value={newCity} onChange={(e) => setNewCity(e.target.value)} />
          <Input label="Fee (PKR)" type="number" min={0} value={newCharge} onChange={(e) => setNewCharge(e.target.value)} />
          <Input label="Min Order" type="number" min={0} value={newMinOrder} onChange={(e) => setNewMinOrder(e.target.value)} />
          <Input label="Est. Mins" type="number" min={10} value={newMinutes} onChange={(e) => setNewMinutes(e.target.value)} />
          <Button type="submit" className="h-[42px]">
            <Plus className="w-4 h-4" />
            Add Zone
          </Button>
        </form>
      </div>

      {/* Active Delivery Rider Assignment */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5 space-y-4">
        <h2 className="font-semibold text-sm text-zinc-900 dark:text-white">
          Assign Riders to Active Deliveries ({activeDeliveryOrders.length})
        </h2>
        {activeDeliveryOrders.length === 0 ? (
          <p className="text-xs text-zinc-500">All delivery orders are completed.</p>
        ) : (
          <div className="space-y-3">
            {activeDeliveryOrders.map((o) => {
              const current = riderInputs[o.id] ?? {
                name: o.assignedRiderName ?? '',
                phone: o.assignedRiderPhone ?? '',
              };
              return (
                <div
                  key={o.id}
                  className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                >
                  <div className="md:col-span-4 text-xs">
                    <p className="font-mono font-semibold">{o.id} · {o.status}</p>
                    <p className="text-zinc-500 truncate">{o.customerName} — {o.deliveryAddress.area}</p>
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      placeholder="Rider name"
                      value={current.name}
                      onChange={(e) =>
                        setRiderInputs((prev) => ({
                          ...prev,
                          [o.id]: { ...current, name: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      placeholder="Rider phone"
                      value={current.phone}
                      onChange={(e) =>
                        setRiderInputs((prev) => ({
                          ...prev,
                          [o.id]: { ...current, phone: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button size="sm" onClick={() => assignRider(o.id)} className="w-full">
                      Assign
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
