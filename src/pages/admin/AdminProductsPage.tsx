import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { FOOD_IMAGES } from '../../constants/images';
import { Product } from '../../types';
import { formatCurrency, slugify } from '../../utils/helpers';
import { Button, ConfirmDialog, Input, Modal, Pagination, SearchBar, Textarea } from '../../components/common/UI';
import { SafeImage } from '../../components/common/SafeImage';

const PER_PAGE = 10;

export function AdminProductsPage() {
  const { products, categories, inventory, saveProduct, deleteProduct, settings } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'name'>('newest');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'cat-burgers');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [image, setImage] = useState<string>(FOOD_IMAGES.heroBurger);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isSoldOut, setIsSoldOut] = useState(false);
  const [prepTime, setPrepTime] = useState('15');
  const [sizesText, setSizesText] = useState('Regular:0, Large:250');
  const [linkedIngredientId, setLinkedIngredientId] = useState('');
  const [linkedIngredientQty, setLinkedIngredientQty] = useState('1');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
        if (q && !`${p.name} ${p.description}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [products, search, catFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setCategoryId(categories[0]?.id ?? 'cat-burgers');
    setDescription('');
    setPrice('650');
    setDiscountedPrice('');
    setImage(FOOD_IMAGES.heroBurger);
    setIsFeatured(false);
    setIsBestSeller(false);
    setIsAvailable(true);
    setIsSoldOut(false);
    setPrepTime('15');
    setSizesText('Regular:0, Large:250');
    setLinkedIngredientId('');
    setLinkedIngredientQty('1');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setCategoryId(p.categoryId);
    setDescription(p.description);
    setPrice(String(p.price));
    setDiscountedPrice(p.discountedPrice ? String(p.discountedPrice) : '');
    setImage(p.image);
    setIsFeatured(p.isFeatured);
    setIsBestSeller(p.isBestSeller);
    setIsAvailable(p.isAvailable);
    setIsSoldOut(p.isSoldOut);
    setPrepTime(String(p.prepTimeMinutes));
    setSizesText(p.sizes.map((s) => `${s.label}:${s.priceDelta}`).join(', '));
    setLinkedIngredientId(p.ingredients?.[0]?.ingredientId ?? '');
    setLinkedIngredientQty(String(p.ingredients?.[0]?.quantity ?? 1));
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(1, Number(price) || 0);
    const numericDiscount = discountedPrice ? Number(discountedPrice) : undefined;
    const parsedSizes = sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((entry, idx) => {
        const [labelPart, deltaPart] = entry.split(':');
        return {
          id: `sz-${idx}`,
          label: (labelPart || 'Standard').trim(),
          priceDelta: Number(deltaPart) || 0,
        };
      });

    saveProduct({
      id: editing?.id,
      name: name.trim(),
      slug: slugify(name),
      categoryId,
      description: description.trim(),
      price: numericPrice,
      discountedPrice:
        numericDiscount && numericDiscount > 0 && numericDiscount < numericPrice
          ? numericDiscount
          : undefined,
      image,
      sizes: parsedSizes.length ? parsedSizes : [{ id: 'reg', label: 'Regular', priceDelta: 0 }],
      extraCheeseOptions: editing?.extraCheeseOptions ?? [
        { id: 'cheddar', label: 'Extra Cheddar Slice', price: 110 },
      ],
      extraToppings: editing?.extraToppings ?? [
        { id: 'jalapeno', label: 'Pickled Jalapenos', price: 70 },
      ],
      extraSauces: editing?.extraSauces ?? [
        { id: 'ember-mayo', label: 'Ember Chipotle Mayo', price: 60 },
      ],
      isFeatured,
      isBestSeller,
      isAvailable,
      isSoldOut,
      rating: editing?.rating ?? 4.8,
      reviewCount: editing?.reviewCount ?? 0,
      prepTimeMinutes: Math.max(1, Number(prepTime) || 15),
      popularityScore: editing?.popularityScore ?? 75,
      ingredients: linkedIngredientId
        ? [{ ingredientId: linkedIngredientId, quantity: Math.max(0.1, Number(linkedIngredientQty) || 1) }]
        : editing?.ingredients,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            Product Management
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {products.length} menu items stored locally.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="Search products..."
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={catFilter}
            onChange={(e) => { setCatFilter(e.target.value); setPage(1); }}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
          >
            <option value="newest">Newest First</option>
            <option value="name">Name (A-Z)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="py-3 px-4 font-medium">Product</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium text-right">Price</th>
                <th className="py-3 px-4 font-medium">Flags</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {rows.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <SafeImage src={p.image} alt={p.name} className="w-11 h-11 rounded-lg object-cover shrink-0 bg-zinc-100 dark:bg-zinc-800" />
                        <div className="min-w-0">
                          <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">{p.name}</p>
                          <p className="text-xs text-zinc-500 truncate max-w-[240px]">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      {cat?.name ?? '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      <p className="font-semibold text-zinc-900 dark:text-white">
                        {formatCurrency(p.discountedPrice ?? p.price, settings.currency)}
                      </p>
                      {p.discountedPrice && (
                        <p className="text-zinc-400 line-through">{formatCurrency(p.price, settings.currency)}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-zinc-500 whitespace-nowrap">
                      {[p.isFeatured ? 'Featured' : '', p.isBestSeller ? 'Best Seller' : ''].filter(Boolean).join(' · ') || 'Standard'}
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      {p.isSoldOut ? (
                        <span className="text-rose-600 font-medium">Sold Out</span>
                      ) : p.isAvailable ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">Available</span>
                      ) : (
                        <span className="text-zinc-500 font-medium">Disabled</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        >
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
        <div className="px-4 pb-4">
          <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add New Product'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Product Name *" value={name} onChange={(e) => setName(e.target.value)} required />
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <Input label="Regular Price (PKR) *" type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} required />
            <Input label="Discounted Price (optional)" type="number" min={0} value={discountedPrice} onChange={(e) => setDiscountedPrice(e.target.value)} />
            <Input label="Prep Time (mins)" type="number" min={1} value={prepTime} onChange={(e) => setPrepTime(e.target.value)} />
            <Input label="Sizes (Label:ExtraPrice)" value={sizesText} onChange={(e) => setSizesText(e.target.value)} placeholder="Regular:0, Large:250" />
          </div>

          <Textarea label="Description *" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Link Inventory Ingredient (optional)
              </label>
              <select
                value={linkedIngredientId}
                onChange={(e) => setLinkedIngredientId(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
              >
                <option value="">None</option>
                {inventory.map((inv) => (
                  <option key={inv.id} value={inv.id}>{inv.name} ({inv.quantity} {inv.unit})</option>
                ))}
              </select>
            </div>
            <Input label="Qty Deducted Per Order Unit" type="number" step="0.1" min={0.1} value={linkedIngredientQty} onChange={(e) => setLinkedIngredientQty(e.target.value)} />
          </div>

          {/* Image picker + upload */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Product Image</label>
            <div className="flex items-center gap-3">
              <SafeImage src={image} alt="Preview" className="w-16 h-16 rounded-lg object-cover border border-zinc-200 dark:border-zinc-700" />
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <Upload className="w-3.5 h-3.5" />
                Upload Image
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              <select
                value={Object.values(FOOD_IMAGES).includes(image as typeof FOOD_IMAGES[keyof typeof FOOD_IMAGES]) ? image : ''}
                onChange={(e) => e.target.value && setImage(e.target.value)}
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-2 text-xs"
              >
                <option value="">Choose preset photo...</option>
                <option value={FOOD_IMAGES.heroBurger}>Smash Burger</option>
                <option value={FOOD_IMAGES.pizza}>Wood-Fired Pizza</option>
                <option value={FOOD_IMAGES.zinger}>Crispy Zinger</option>
                <option value={FOOD_IMAGES.shawarma}>Shawarma Wrap</option>
                <option value={FOOD_IMAGES.broastFries}>Broast &amp; Fries</option>
                <option value={FOOD_IMAGES.dessertDrink}>Dessert &amp; Shake</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2 text-xs">
            {[
              { label: 'Featured', val: isFeatured, set: setIsFeatured },
              { label: 'Best Seller', val: isBestSeller, set: setIsBestSeller },
              { label: 'Available', val: isAvailable, set: setIsAvailable },
              { label: 'Sold Out', val: isSoldOut, set: setIsSoldOut },
            ].map((flag) => (
              <label key={flag.label} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={flag.val} onChange={(e) => flag.set(e.target.checked)} className="accent-orange-600" />
                {flag.label}
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Add Product'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete product?"
        message="This will permanently remove the item from the menu and any active carts."
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteId) deleteProduct(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
