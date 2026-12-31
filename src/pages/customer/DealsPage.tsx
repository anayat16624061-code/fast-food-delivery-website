import React from 'react';
import { Copy } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../../components/products/ProductCard';
import { formatCurrency, formatDate } from '../../utils/helpers';

export function DealsPage() {
  const { products, promocodes, settings, pushToast } = useStore();

  const comboProducts = products.filter((p) => p.categoryId === 'cat-deals');
  const discountedProducts = products.filter(
    (p) => p.categoryId !== 'cat-deals' && p.discountedPrice && p.discountedPrice < p.price
  );
  const activePromos = promocodes.filter(
    (p) => p.isActive && new Date(p.expiresAt).getTime() >= Date.now()
  );

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      pushToast('success', 'Promo code copied', `Apply ${code} at cart or checkout.`);
    } catch {
      pushToast('info', `Code: ${code}`, 'Enter this code manually at checkout.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white">
          Deals, Combos &amp; Promo Codes
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
          Save more on bundle boxes and apply active promo codes directly at checkout.
        </p>
      </div>

      {/* Promo Codes */}
      {activePromos.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-white mb-5">
            Active Promo Codes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activePromos.map((promo) => (
              <div
                key={promo.id}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141417] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-sm font-bold text-orange-600 dark:text-orange-400">
                      {promo.code}
                    </span>
                    <button
                      onClick={() => copyCode(promo.code)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-orange-600 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </button>
                  </div>
                  <h3 className="font-semibold text-zinc-900 dark:text-white">{promo.title}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                    {promo.description}
                  </p>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 tabular-nums">
                  Min order {formatCurrency(promo.minOrderValue, settings.currency)} · Valid until{' '}
                  {formatDate(promo.expiresAt)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Combo Boxes */}
      <section className="mb-14">
        <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-white mb-5">
          Combo Boxes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {comboProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Discounted Items */}
      {discountedProducts.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-white mb-5">
            Discounted Menu Favorites
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {discountedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
