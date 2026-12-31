import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Flame, MapPin, Phone, Star, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { FOOD_IMAGES } from '../../constants/images';
import { ProductCard } from '../../components/products/ProductCard';
import { SafeImage } from '../../components/common/SafeImage';
import { formatCurrency } from '../../utils/helpers';

export function HomePage() {
  const { settings, categories, products, reviews, promocodes } = useStore();

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured && p.isAvailable).slice(0, 6),
    [products]
  );

  const bestSellers = useMemo(
    () => products.filter((p) => p.isBestSeller && p.isAvailable).slice(0, 3),
    [products]
  );

  const comboDeals = useMemo(
    () => products.filter((p) => p.categoryId === 'cat-deals' && p.isAvailable).slice(0, 3),
    [products]
  );

  const activePromo = useMemo(
    () => promocodes.find((p) => p.isActive && new Date(p.expiresAt).getTime() > Date.now()),
    [promocodes]
  );

  return (
    <div className="bg-white dark:bg-[#0C0C0E]">
      {/* Hero Section */}
      <section className="border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wider text-orange-600 dark:text-orange-400 uppercase mb-4">
                Fresh Kitchen · {settings.openingHours} – {settings.closingHours}
              </p>
              <h1
                className="font-display font-bold tracking-tight text-zinc-900 dark:text-white leading-[1.06] mb-5"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
              >
                Flame-grilled cravings, delivered hot and crisp.
              </h1>
              <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl mb-8">
                {settings.description}
              </p>
              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Order Now
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/deals"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Browse Deals
                </Link>
              </div>
              {activePromo && (
                <p className="mt-6 text-xs text-zinc-500 dark:text-zinc-400">
                  Use code{' '}
                  <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                    {activePromo.code}
                  </span>{' '}
                  at checkout — {activePromo.title} (min order{' '}
                  {formatCurrency(activePromo.minOrderValue, settings.currency)}).
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden bg-zinc-900">
                <SafeImage
                  src={FOOD_IMAGES.heroBurger}
                  alt="Ember Double Smash Burger with seasoned fries"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-6">
                  <div>
                    <p className="text-xs text-orange-300 font-medium">Signature Dish</p>
                    <p className="font-display text-xl font-semibold text-white">
                      Ember Double Smash · {formatCurrency(790, settings.currency)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Service Strip below Hero */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-zinc-200/80 dark:border-zinc-800/80">
            <div>
              <Truck className="w-4 h-4 text-orange-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-900 dark:text-white">Free Delivery</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                On orders over {formatCurrency(settings.freeDeliveryThreshold, settings.currency)}
              </p>
            </div>
            <div>
              <Flame className="w-4 h-4 text-orange-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-900 dark:text-white">Made to Order</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Never pre-cooked or reheated
              </p>
            </div>
            <div>
              <Clock className="w-4 h-4 text-orange-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-900 dark:text-white">Fast Dispatch</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                25–45 mins across {settings.deliveryAreas.length} zones
              </p>
            </div>
            <div>
              <Star className="w-4 h-4 text-orange-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-900 dark:text-white">4.8 Average Rating</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                From verified local diners
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
              Browse by Category
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              {activeCategories.length} freshly prepared menu sections to explore
            </p>
          </div>
          <Link
            to="/menu"
            className="text-sm font-medium text-orange-600 hover:text-orange-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            Full Menu <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {activeCategories.slice(0, 12).map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/menu?category=${cat.id}`}
                className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden hover:border-orange-500/60 transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {cat.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums mt-0.5">
                    {count} items
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-zinc-50/70 dark:bg-[#111114] border-y border-zinc-200/80 dark:border-zinc-800/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
                Featured Favorites
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Our highest-rated smash burgers, wood-fired pies, and crispy picks
              </p>
            </div>
            <Link
              to="/menu"
              className="text-sm font-medium text-orange-600 hover:text-orange-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Deals & Combos Banner + Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-2xl bg-zinc-900 dark:bg-[#18181B] border border-zinc-800 p-8 sm:p-10 mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase mb-2">
              Today&apos;s Special Deals
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Feast boxes built for solo nights, duos, and family tables.
            </h2>
            <p className="text-sm text-zinc-300 mt-2.5">
              Save up to Rs. 800 on curated combo boxes with fries, dips, and chilled drinks included.
            </p>
          </div>
          <Link
            to="/deals"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Explore All Deals
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {comboDeals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Best Sellers & Customer Reviews */}
      <section className="bg-zinc-50/70 dark:bg-[#111114] border-t border-zinc-200/80 dark:border-zinc-800/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-2">
            What Customers Are Ordering
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">
            Top repeat orders and verified local reviews
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {reviews.slice(0, 4).map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-zinc-300 dark:text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
                  <p className="font-semibold text-zinc-900 dark:text-white">{rev.customerName}</p>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">{rev.productName}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Kitchen Info Row */}
          <div className="mt-12 pt-10 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">Flagship Kitchen</p>
                <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">{settings.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">Opening Hours</p>
                <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">
                  Daily: {settings.openingHours} – {settings.closingHours}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">Direct Orders &amp; Help</p>
                <p className="text-zinc-600 dark:text-zinc-400 mt-0.5 tabular-nums">
                  {settings.phone} · WhatsApp: {settings.whatsapp}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
