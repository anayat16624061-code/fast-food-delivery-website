import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../../components/products/ProductCard';
import { EmptyState, Pagination, SearchBar } from '../../components/common/UI';
import { getEffectivePrice } from '../../utils/helpers';

const ITEMS_PER_PAGE = 12;

export function MenuPage() {
  const { categories, products, recentlyViewed } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategoryParam = searchParams.get('category') || 'all';
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'rating'>('popular');
  const [filterFlag, setFilterFlag] = useState<'all' | 'featured' | 'bestseller' | 'discounted'>('all');
  const [page, setPage] = useState(1);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (activeCategoryParam !== 'all' && p.categoryId !== activeCategoryParam) return false;
        if (q && !`${p.name} ${p.description}`.toLowerCase().includes(q)) return false;
        const eff = getEffectivePrice(p.price, p.discountedPrice);
        if (eff > maxPrice) return false;
        if (filterFlag === 'featured' && !p.isFeatured) return false;
        if (filterFlag === 'bestseller' && !p.isBestSeller) return false;
        if (filterFlag === 'discounted' && !(p.discountedPrice && p.discountedPrice < p.price)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return getEffectivePrice(a.price, a.discountedPrice) - getEffectivePrice(b.price, b.discountedPrice);
        if (sortBy === 'price_desc') return getEffectivePrice(b.price, b.discountedPrice) - getEffectivePrice(a.price, a.discountedPrice);
        if (sortBy === 'rating') return b.rating - a.rating;
        return b.popularityScore - a.popularityScore;
      });
  }, [products, activeCategoryParam, search, maxPrice, filterFlag, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [recentlyViewed, products]
  );

  const selectCategory = (catId: string) => {
    setPage(1);
    if (catId === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: catId });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white">
          Our Menu
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
          Filter by category, search dishes, or sort by price and popularity.
        </p>
      </div>

      {/* Category Scroll Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
        <button
          onClick={() => selectCategory('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeCategoryParam === 'all'
              ? 'bg-orange-600 text-white'
              : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          All ({products.length})
        </button>
        {activeCategories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              onClick={() => selectCategory(cat.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategoryParam === cat.id
                  ? 'bg-orange-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="md:col-span-5">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search burgers, pizza, shawarma, deals..."
          />
        </div>
        <div className="md:col-span-2">
          <select
            value={filterFlag}
            onChange={(e) => {
              setFilterFlag(e.target.value as typeof filterFlag);
              setPage(1);
            }}
            aria-label="Filter collection"
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 focus:border-orange-500 focus:outline-none"
          >
            <option value="all">All Items</option>
            <option value="featured">Featured</option>
            <option value="bestseller">Best Sellers</option>
            <option value="discounted">Discounted</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort products"
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 focus:border-orange-500 focus:outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
        <div className="md:col-span-3 flex flex-col justify-center">
          <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400 mb-1">
            <span>Max Price</span>
            <span className="font-mono tabular-nums font-medium text-zinc-900 dark:text-white">
              Rs. {maxPrice.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min={200}
            max={5000}
            step={100}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(Number(e.target.value));
              setPage(1);
            }}
            className="accent-orange-600 w-full cursor-pointer"
          />
        </div>
      </div>

      {/* Results */}
      <div className="flex items-center justify-between mb-5 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="tabular-nums">Showing {paginatedProducts.length} of {filteredProducts.length} dishes</span>
        {(search || filterFlag !== 'all' || maxPrice < 5000 || activeCategoryParam !== 'all') && (
          <button
            onClick={() => {
              setSearch('');
              setFilterFlag('all');
              setMaxPrice(5000);
              selectCategory('all');
            }}
            className="text-orange-600 hover:underline font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {paginatedProducts.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No matching dishes found"
          description="Try clearing your search term, increasing the price range, or switching categories."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}

      {recentProducts.length > 0 && (
        <div className="mt-16 pt-10 border-t border-zinc-200 dark:border-zinc-800">
          <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-white mb-5">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
