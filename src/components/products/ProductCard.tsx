import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Star } from 'lucide-react';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, getEffectivePrice } from '../../utils/helpers';
import { SafeImage } from '../common/SafeImage';

export function ProductCard({ product }: { product: Product }) {
  const { categories, favorites, toggleFavorite, addToCart, settings } = useStore();
  const isFav = favorites.includes(product.id);
  const category = categories.find((c) => c.id === product.categoryId);
  const effectivePrice = getEffectivePrice(product.price, product.discountedPrice);
  const hasDiscount = effectivePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;
  const unavailable = !product.isAvailable || product.isSoldOut;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (unavailable) return;
    const defaultSize = product.sizes[0];
    const unitPrice = effectivePrice + (defaultSize?.priceDelta ?? 0);
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      baseUnitPrice: effectivePrice,
      unitPrice,
      quantity: 1,
      customization: defaultSize ? { selectedSize: defaultSize } : {},
    });
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group flex flex-col rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        <SafeImage
          src={product.image}
          alt={product.name}
          fallbackTitle={product.name}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
            unavailable ? 'grayscale opacity-60' : ''
          }`}
        />
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-200 hover:text-orange-600 transition-colors cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-orange-600 text-orange-600' : ''}`} />
        </button>
        {unavailable && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-xs font-semibold tracking-wide text-white bg-zinc-900/90 px-3 py-1 rounded">
              Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-1.5">
          <span className="truncate">
            {category?.name ?? 'Menu'}
            {hasDiscount ? ` · ${discountPercent}% off` : product.isBestSeller ? ' · Best Seller' : ''}
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums shrink-0 text-zinc-700 dark:text-zinc-300">
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="font-semibold text-[15px] text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-1 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
          {product.name}
        </h3>

        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-white">
              {formatCurrency(effectivePrice, settings.currency)}
            </span>
            {hasDiscount && (
              <span className="font-mono text-xs tabular-nums text-zinc-400 line-through">
                {formatCurrency(product.price, settings.currency)}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={unavailable}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-orange-600 dark:hover:bg-orange-500 text-white dark:text-zinc-900 dark:hover:text-white text-xs font-medium transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </Link>
  );
}
