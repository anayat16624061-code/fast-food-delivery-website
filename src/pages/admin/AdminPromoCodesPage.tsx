import React, { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PromoCode } from '../../types';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { Button, ConfirmDialog, Input, Modal, Textarea } from '../../components/common/UI';

export function AdminPromoCodesPage() {
  const { promocodes, savePromoCode, deletePromoCode, settings } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PromoCode | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<PromoCode['type']>('percentage');
  const [value, setValue] = useState('15');
  const [minOrderValue, setMinOrderValue] = useState('1000');
  const [maxDiscount, setMaxDiscount] = useState('500');
  const [expiresAt, setExpiresAt] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [usageLimit, setUsageLimit] = useState('100');
  const [isActive, setIsActive] = useState(true);

  const openAdd = () => {
    setEditing(null);
    setCode('');
    setTitle('');
    setDescription('');
    setType('percentage');
    setValue('15');
    setMinOrderValue('1000');
    setMaxDiscount('500');
    setUsageLimit('100');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (p: PromoCode) => {
    setEditing(p);
    setCode(p.code);
    setTitle(p.title);
    setDescription(p.description);
    setType(p.type);
    setValue(String(p.value));
    setMinOrderValue(String(p.minOrderValue));
    setMaxDiscount(p.maxDiscount ? String(p.maxDiscount) : '');
    setExpiresAt(p.expiresAt);
    setUsageLimit(String(p.usageLimit));
    setIsActive(p.isActive);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    savePromoCode({
      id: editing?.id,
      code: code.trim().toUpperCase(),
      title: title.trim(),
      description: description.trim(),
      type,
      value: Math.max(1, Number(value) || 0),
      minOrderValue: Math.max(0, Number(minOrderValue) || 0),
      maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
      expiresAt,
      usageLimit: Math.max(1, Number(usageLimit) || 100),
      usedCount: editing?.usedCount ?? 0,
      isActive,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            Promo Codes &amp; Discounts
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Configure percentage, fixed amount, and Buy One Get One offers validated live at checkout.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4" />
          New Promo Code
        </Button>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="py-3 px-4 font-medium">Code</th>
                <th className="py-3 px-4 font-medium">Offer</th>
                <th className="py-3 px-4 font-medium">Min Order</th>
                <th className="py-3 px-4 font-medium">Usage</th>
                <th className="py-3 px-4 font-medium">Expires</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {promocodes.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-orange-600 dark:text-orange-400 whitespace-nowrap">
                    {p.code}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-zinc-900 dark:text-white">{p.title}</p>
                    <p className="text-xs text-zinc-500">
                      {p.type === 'percentage'
                        ? `${p.value}% off`
                        : p.type === 'fixed'
                        ? `${formatCurrency(p.value, settings.currency)} flat off`
                        : 'Buy One Get One'}
                      {p.maxDiscount ? ` (cap ${formatCurrency(p.maxDiscount, settings.currency)})` : ''}
                    </p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                    {formatCurrency(p.minOrderValue, settings.currency)}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                    {p.usedCount} / {p.usageLimit}
                  </td>
                  <td className="py-3 px-4 text-xs tabular-nums whitespace-nowrap">
                    {formatDate(p.expiresAt)}
                  </td>
                  <td className="py-3 px-4 text-xs whitespace-nowrap">
                    <button
                      onClick={() => savePromoCode({ ...p, isActive: !p.isActive })}
                      className={`font-medium cursor-pointer hover:underline ${
                        p.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'
                      }`}
                    >
                      {p.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer" aria-label="Edit promo">
                      <Edit2 className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                    </button>
                    <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer" aria-label="Delete promo">
                      <Trash2 className="w-4 h-4 text-rose-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.code}` : 'Create Promo Code'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Promo Code *" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SAVE25" required />
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Discount Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PromoCode['type'])}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (PKR)</option>
                <option value="bogo">Buy One Get One</option>
              </select>
            </div>
          </div>
          <Input label="Title *" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weekend Feast 25% Off" required />
          <Textarea label="Description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            {type !== 'bogo' && (
              <Input label={type === 'percentage' ? 'Discount %' : 'Fixed PKR Off'} type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} required />
            )}
            <Input label="Min Order Value" type="number" min={0} value={minOrderValue} onChange={(e) => setMinOrderValue(e.target.value)} />
            <Input label="Max Discount Cap" type="number" min={0} value={maxDiscount} onChange={(e) => setMaxDiscount(e.target.value)} />
            <Input label="Usage Limit" type="number" min={1} value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} />
            <Input label="Expiration Date" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} required />
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-orange-600" />
            Active immediately
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Promo Code</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete promo code?"
        message="Customers will no longer be able to redeem this code at checkout."
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteId) deletePromoCode(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
