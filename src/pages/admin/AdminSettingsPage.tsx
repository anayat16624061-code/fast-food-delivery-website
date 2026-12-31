import React, { useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AppBackupPayload, RestaurantSettings } from '../../types';
import { Button, ConfirmDialog, Input, Textarea } from '../../components/common/UI';

export function AdminSettingsPage() {
  const { settings, updateSettings, exportJsonBackup, importJsonBackup, resetDemoData, pushToast } = useStore();
  const [draft, setDraft] = useState<RestaurantSettings>(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
  };

  const handleDownloadBackup = () => {
    const payload = exportJsonBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ember-crust-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'Backup downloaded');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppBackupPayload;
        importJsonBackup(parsed);
        setDraft(parsed.settings ?? settings);
      } catch {
        pushToast('error', 'Import failed', 'Please upload a valid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
          Restaurant Settings
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Configure branding, hours, WhatsApp ordering, payment instructions, and LocalStorage backups.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General */}
        <section className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4">
          <h2 className="font-semibold text-base text-zinc-900 dark:text-white">General Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Restaurant Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <Input label="Logo Wordmark" value={draft.logoText} onChange={(e) => setDraft({ ...draft, logoText: e.target.value })} />
            <Input label="Phone Number" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
            <Input label="WhatsApp Number (for order messages)" value={draft.whatsapp} onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })} />
            <Input label="Email Address" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            <Input label="Currency" value={draft.currency} onChange={(e) => setDraft({ ...draft, currency: e.target.value })} />
          </div>
          <Input label="Restaurant Address" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
          <Textarea label="Description" rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          <Textarea label="Footer Content" rows={2} value={draft.footerContent} onChange={(e) => setDraft({ ...draft, footerContent: e.target.value })} />
        </section>

        {/* Business Hours & Theme */}
        <section className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4">
          <h2 className="font-semibold text-base text-zinc-900 dark:text-white">Hours &amp; Appearance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Opening Hours" value={draft.openingHours} onChange={(e) => setDraft({ ...draft, openingHours: e.target.value })} />
            <Input label="Closing Hours" value={draft.closingHours} onChange={(e) => setDraft({ ...draft, closingHours: e.target.value })} />
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Theme Mode</label>
              <select
                value={draft.theme}
                onChange={(e) => setDraft({ ...draft, theme: e.target.value as 'light' | 'dark' })}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
              >
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={draft.isOpen}
              onChange={(e) => setDraft({ ...draft, isOpen: e.target.checked })}
              className="accent-orange-600"
            />
            Restaurant currently open and accepting orders
          </label>
        </section>

        {/* Payment Instructions */}
        <section className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4">
          <h2 className="font-semibold text-base text-zinc-900 dark:text-white">Payment Settings</h2>
          <div className="flex flex-wrap gap-5 text-sm">
            {[
              { k: 'codEnabled' as const, label: 'Cash on Delivery' },
              { k: 'easypaisaEnabled' as const, label: 'Easypaisa' },
              { k: 'jazzcashEnabled' as const, label: 'JazzCash' },
              { k: 'bankEnabled' as const, label: 'Bank Transfer' },
            ].map((p) => (
              <label key={p.k} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.payments[p.k]}
                  onChange={(e) =>
                    setDraft({ ...draft, payments: { ...draft.payments, [p.k]: e.target.checked } })
                  }
                  className="accent-orange-600"
                />
                {p.label}
              </label>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <Input
              label="Easypaisa Account"
              value={draft.payments.easypaisaAccount}
              onChange={(e) => setDraft({ ...draft, payments: { ...draft.payments, easypaisaAccount: e.target.value } })}
            />
            <Input
              label="JazzCash Account"
              value={draft.payments.jazzcashAccount}
              onChange={(e) => setDraft({ ...draft, payments: { ...draft.payments, jazzcashAccount: e.target.value } })}
            />
            <Input
              label="Bank Name"
              value={draft.payments.bankName}
              onChange={(e) => setDraft({ ...draft, payments: { ...draft.payments, bankName: e.target.value } })}
            />
            <Input
              label="Bank IBAN"
              value={draft.payments.bankIban}
              onChange={(e) => setDraft({ ...draft, payments: { ...draft.payments, bankIban: e.target.value } })}
            />
          </div>
        </section>

        <Button type="submit" size="lg">Save All Settings</Button>
      </form>

      {/* Data Backup & Reset */}
      <section className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141417] space-y-4">
        <h2 className="font-semibold text-base text-zinc-900 dark:text-white">
          LocalStorage Backup &amp; Demo Data
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Export all products, orders, customers, inventory, reviews, and settings to JSON or restore from a previous backup.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={handleDownloadBackup}>
            <Download className="w-4 h-4" />
            Export JSON Backup
          </Button>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-sm font-medium cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <Upload className="w-4 h-4" />
            Import JSON Backup
            <input type="file" accept="application/json" onChange={handleImportBackup} className="hidden" />
          </label>
          <Button type="button" variant="danger" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="Reset all demo data?"
        message="This will overwrite your LocalStorage changes with the initial restaurant seed dataset."
        confirmLabel="Reset Data"
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
