import React, { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { FOOD_IMAGES } from '../../constants/images';
import { Category } from '../../types';
import { slugify } from '../../utils/helpers';
import { Button, Input, Modal, SearchBar, Textarea } from '../../components/common/UI';
import { SafeImage } from '../../components/common/SafeImage';

export function AdminCategoriesPage() {
  const { categories, products, saveCategory, deleteCategory, pushToast } = useStore();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [reassignTo, setReassignTo] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string>(FOOD_IMAGES.heroBurger);
  const [isActive, setIsActive] = useState(true);

  const filtered = categories
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setImage(FOOD_IMAGES.heroBurger);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
    setIsActive(cat.isActive);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveCategory({
      id: editing?.id,
      name: name.trim(),
      slug: slugify(name),
      description: description.trim(),
      image,
      isActive,
      sortOrder: editing?.sortOrder ?? categories.length + 1,
    });
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleting) return;
    const count = products.filter((p) => p.categoryId === deleting.id).length;
    const res = deleteCategory(deleting.id, count > 0 ? reassignTo : undefined);
    if (!res.ok) {
      pushToast('warning', 'Cannot delete category', res.message);
      return;
    }
    setDeleting(null);
    setReassignTo('');
  };

  const deletingProductCount = deleting
    ? products.filter((p) => p.categoryId === deleting.id).length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            Category Management
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Organize menu sections. Categories with active products require reassignment before removal.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Category
        </Button>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search categories..." className="max-w-sm" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/9] bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                <SafeImage src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-semibold text-base text-zinc-900 dark:text-white">{cat.name}</h2>
                    <span className={`text-xs font-medium ${cat.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-400'}`}>
                      {cat.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">{cat.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                  <span className="text-xs font-mono tabular-nums text-zinc-500">{count} product(s)</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(cat)} className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer" aria-label={`Edit ${cat.name}`}>
                      <Edit2 className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                    </button>
                    <button
                      onClick={() => {
                        setDeleting(cat);
                        const fallback = categories.find((c) => c.id !== cat.id);
                        setReassignTo(fallback?.id ?? '');
                      }}
                      className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="w-4 h-4 text-rose-600" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.name}` : 'Add Category'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Category Name *" value={name} onChange={(e) => setName(e.target.value)} required />
          <Textarea label="Description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Cover Photo</label>
            <select
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
            >
              <option value={FOOD_IMAGES.heroBurger}>Smash Burger</option>
              <option value={FOOD_IMAGES.pizza}>Wood-Fired Pizza</option>
              <option value={FOOD_IMAGES.zinger}>Crispy Zinger</option>
              <option value={FOOD_IMAGES.shawarma}>Shawarma Wrap</option>
              <option value={FOOD_IMAGES.broastFries}>Broast &amp; Fries</option>
              <option value={FOOD_IMAGES.dessertDrink}>Dessert &amp; Shake</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-orange-600" />
            Visible on customer menu
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Category</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title={`Delete ${deleting?.name ?? ''}?`} size="sm">
        <div className="space-y-4">
          {deletingProductCount > 0 ? (
            <>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                This category still has <span className="font-semibold">{deletingProductCount}</span> product(s). Select another category to reassign them before deleting.
              </p>
              <select
                value={reassignTo}
                onChange={(e) => setReassignTo(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
              >
                {categories
                  .filter((c) => c.id !== deleting?.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
              </select>
            </>
          ) : (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              No products are linked to this category. Are you sure you want to remove it?
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleConfirmDelete}>Delete Category</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
