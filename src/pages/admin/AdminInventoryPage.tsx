import React, { useState } from 'react';
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { InventoryItem } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import { Button, ConfirmDialog, Input, Modal } from '../../components/common/UI';

export function AdminInventoryPage() {
  const { inventory, stockHistory, saveInventoryItem, adjustStock, deleteInventoryItem, settings } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState<InventoryItem | null>(null);

  const [name, setName] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [quantity, setQuantity] = useState('20');
  const [threshold, setThreshold] = useState('5');
  const [cost, setCost] = useState('100');
  const [supplier, setSupplier] = useState('');

  const [delta, setDelta] = useState('10');
  const [reason, setReason] = useState('Restock delivery');

  const lowStock = inventory.filter((i) => i.quantity <= i.lowStockThreshold);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setUnit('pcs');
    setQuantity('20');
    setThreshold('5');
    setCost('100');
    setSupplier('');
    setModalOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setName(item.name);
    setUnit(item.unit);
    setQuantity(String(item.quantity));
    setThreshold(String(item.lowStockThreshold));
    setCost(String(item.costPerUnit));
    setSupplier(item.supplier ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveInventoryItem({
      id: editing?.id,
      name: name.trim(),
      unit: unit.trim() || 'pcs',
      quantity: Math.max(0, Number(quantity) || 0),
      lowStockThreshold: Math.max(0, Number(threshold) || 0),
      costPerUnit: Math.max(0, Number(cost) || 0),
      supplier: supplier.trim() || undefined,
    });
    setModalOpen(false);
  };

  const handleAdjust = (sign: 1 | -1) => {
    if (!adjusting) return;
    const amt = Math.max(0.1, Number(delta) || 0) * sign;
    adjustStock(adjusting.id, amt, reason);
    setAdjusting(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            Inventory Management
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Stock deducts automatically once per order when confirmed or prepared.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Ingredient
        </Button>
      </div>

      {lowStock.length > 0 && (
        <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-sm text-amber-900 dark:text-amber-300 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <p>
            <strong>Low Stock Alert:</strong> {lowStock.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(', ')}
          </p>
        </div>
      )}

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="py-3 px-4 font-medium">Ingredient</th>
                <th className="py-3 px-4 font-medium">Supplier</th>
                <th className="py-3 px-4 font-medium text-right">In Stock</th>
                <th className="py-3 px-4 font-medium text-right">Alert Level</th>
                <th className="py-3 px-4 font-medium text-right">Unit Cost</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {inventory.map((item) => {
                const isLow = item.quantity <= item.lowStockThreshold;
                return (
                  <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="py-3 px-4 font-medium text-zinc-900 dark:text-white">{item.name}</td>
                    <td className="py-3 px-4 text-xs text-zinc-500">{item.supplier ?? '—'}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-zinc-500">
                      {item.lowStockThreshold} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {formatCurrency(item.costPerUnit, settings.currency)}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {item.quantity === 0 ? (
                        <span className="text-rose-600 font-semibold">Out of Stock</span>
                      ) : isLow ? (
                        <span className="text-amber-600 font-semibold">Low Stock</span>
                      ) : (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">Healthy</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => { setAdjusting(item); setDelta('10'); setReason('Supplier restock'); }}>
                          Adjust
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>Edit</Button>
                        <button onClick={() => setDeleteId(item.id)} className="p-1.5 text-rose-600 cursor-pointer" aria-label={`Delete ${item.name}`}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock History */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5">
        <h2 className="font-semibold text-sm text-zinc-900 dark:text-white mb-4">Recent Stock Movements</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-2 pr-3 font-medium">Ingredient</th>
                <th className="py-2 pr-3 font-medium">Change</th>
                <th className="py-2 pr-3 font-medium">Reason</th>
                <th className="py-2 text-right font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {stockHistory.slice(0, 15).map((h) => (
                <tr key={h.id}>
                  <td className="py-2 pr-3 font-medium">{h.ingredientName}</td>
                  <td className={`py-2 pr-3 font-mono font-semibold tabular-nums ${h.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {h.change >= 0 ? `+${h.change}` : h.change} ({h.previousQuantity} → {h.newQuantity})
                  </td>
                  <td className="py-2 pr-3 text-zinc-500">{h.reason}</td>
                  <td className="py-2 text-right text-zinc-400 tabular-nums whitespace-nowrap">{formatDateTime(h.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.name}` : 'Add Ingredient'} size="sm">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name *" value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Unit (pcs/kg/L)" value={unit} onChange={(e) => setUnit(e.target.value)} required />
            <Input label="Quantity" type="number" step="0.1" min={0} value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
            <Input label="Low Stock Alert" type="number" step="0.1" min={0} value={threshold} onChange={(e) => setThreshold(e.target.value)} required />
            <Input label="Cost per Unit" type="number" min={0} value={cost} onChange={(e) => setCost(e.target.value)} required />
          </div>
          <Input label="Supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(adjusting)} onClose={() => setAdjusting(null)} title={`Adjust Stock: ${adjusting?.name ?? ''}`} size="sm">
        <div className="space-y-4">
          <p className="text-xs text-zinc-500">
            Current quantity: <span className="font-mono font-semibold text-zinc-900 dark:text-white">{adjusting?.quantity} {adjusting?.unit}</span>
          </p>
          <Input label="Adjustment Quantity" type="number" step="0.1" min={0.1} value={delta} onChange={(e) => setDelta(e.target.value)} />
          <Input label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Button variant="danger" onClick={() => handleAdjust(-1)}>
              <Minus className="w-4 h-4" /> Remove Stock
            </Button>
            <Button onClick={() => handleAdjust(1)}>
              <Plus className="w-4 h-4" /> Add Stock
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete ingredient?"
        message="This will remove the ingredient from inventory tracking."
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteId) deleteInventoryItem(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
