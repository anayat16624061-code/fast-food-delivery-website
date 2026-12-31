import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductOption, ProductSize } from '../../types';
import { formatCurrency, formatDate, getEffectivePrice } from '../../utils/helpers';
import { SafeImage } from '../../components/common/SafeImage';
import { ProductCard } from '../../components/products/ProductCard';
import { Button, Input, Textarea } from '../../components/common/UI';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    products,
    categories,
    favorites,
    toggleFavorite,
    addToCart,
    recordProductView,
    reviews,
    addReview,
    currentCustomer,
    settings,
    setIsCartDrawerOpen,
  } = useStore();

  const product = products.find((p) => p.id === id);

  const [selectedSize, setSelectedSize] = useState<ProductSize | undefined>(product?.sizes[0]);
  const [selectedCheese, setSelectedCheese] = useState<ProductOption[]>([]);
  const [selectedToppings, setSelectedToppings] = useState<ProductOption[]>([]);
  const [selectedSauces, setSelectedSauces] = useState<ProductOption[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewName, setReviewName] = useState(currentCustomer?.fullName || '');

  useEffect(() => {
    if (product) {
      recordProductView(product.id);
      setSelectedSize(product.sizes[0]);
      setSelectedCheese([]);
      setSelectedToppings([]);
      setSelectedSauces([]);
      setQuantity(1);
      setInstructions('');
    }
  }, [product?.id]);

  const baseEffectivePrice = product ? getEffectivePrice(product.price, product.discountedPrice) : 0;

  const unitPrice = useMemo(() => {
    const sizeDelta = selectedSize?.priceDelta ?? 0;
    const cheeseSum = selectedCheese.reduce((s, o) => s + o.price, 0);
    const toppingSum = selectedToppings.reduce((s, o) => s + o.price, 0);
    const sauceSum = selectedSauces.reduce((s, o) => s + o.price, 0);
    return baseEffectivePrice + sizeDelta + cheeseSum + toppingSum + sauceSum;
  }, [baseEffectivePrice, selectedSize, selectedCheese, selectedToppings, selectedSauces]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white mb-2">
          Dish not found
        </h1>
        <p className="text-sm text-zinc-500 mb-6">This item may have been removed from the menu.</p>
        <Link to="/menu" className="text-orange-600 font-medium hover:underline">
          Back to Menu
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const isFav = favorites.includes(product.id);
  const unavailable = !product.isAvailable || product.isSoldOut;
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id && p.isAvailable)
    .slice(0, 3);

  const toggleOption = (
    opt: ProductOption,
    list: ProductOption[],
    setter: React.Dispatch<React.SetStateAction<ProductOption[]>>
  ) => {
    setter((prev) =>
      prev.some((x) => x.id === opt.id) ? prev.filter((x) => x.id !== opt.id) : [...prev, opt]
    );
  };

  const handleAddToCart = (goToCheckout = false) => {
    if (unavailable) return;
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      baseUnitPrice: baseEffectivePrice,
      unitPrice,
      quantity,
      customization: {
        selectedSize,
        selectedCheese,
        selectedToppings,
        selectedSauces,
        specialInstructions: instructions.trim() || undefined,
      },
    });
    if (goToCheckout) {
      navigate('/checkout');
    } else {
      setIsCartDrawerOpen(true);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    addReview(product.id, reviewRating, reviewComment, reviewName || 'Guest Diner');
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <SafeImage
              src={product.image}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400 mb-2">
              <span>
                {category?.name ?? 'Menu'} · <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {product.prepTimeMinutes} mins</span>
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums text-zinc-800 dark:text-zinc-200">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white leading-tight">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-label="Toggle favorite"
                className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
              >
                <Heart className={`w-5 h-5 ${isFav ? 'fill-orange-600 text-orange-600' : 'text-zinc-500'}`} />
              </button>
            </div>

            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {product.description}
            </p>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">
                {formatCurrency(unitPrice, settings.currency)}
              </span>
              {baseEffectivePrice < product.price && (
                <span className="font-mono text-sm tabular-nums text-zinc-400 line-through">
                  {formatCurrency(product.price + (selectedSize?.priceDelta ?? 0), settings.currency)}
                </span>
              )}
              {unavailable && (
                <span className="text-xs font-semibold text-rose-600">Currently Sold Out</span>
              )}
            </div>
          </div>

          {/* Size Selection */}
          {product.sizes.length > 0 && (
            <div className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">
                Choose Size / Option
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.sizes.map((size) => {
                  const active = selectedSize?.id === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`flex items-center justify-between px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer ${
                        active
                          ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-900 dark:text-orange-200 font-medium'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                      }`}
                    >
                      <span>{size.label}</span>
                      <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                        {size.priceDelta > 0 ? `+${formatCurrency(size.priceDelta, settings.currency)}` : 'Included'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extra Cheese */}
          {product.extraCheeseOptions.length > 0 && (
            <div className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">
                Extra Cheese
              </h2>
              <div className="space-y-2">
                {product.extraCheeseOptions.map((opt) => {
                  const checked = selectedCheese.some((x) => x.id === opt.id);
                  return (
                    <label
                      key={opt.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <span className="flex items-center gap-2.5 text-sm text-zinc-800 dark:text-zinc-200">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOption(opt, selectedCheese, setSelectedCheese)}
                          className="accent-orange-600 w-4 h-4 rounded"
                        />
                        {opt.label}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-zinc-500">
                        +{formatCurrency(opt.price, settings.currency)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extra Toppings */}
          {product.extraToppings.length > 0 && (
            <div className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">
                Extra Toppings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.extraToppings.map((opt) => {
                  const checked = selectedToppings.some((x) => x.id === opt.id);
                  return (
                    <label
                      key={opt.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <span className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200 truncate">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOption(opt, selectedToppings, setSelectedToppings)}
                          className="accent-orange-600 w-4 h-4 rounded shrink-0"
                        />
                        <span className="truncate">{opt.label}</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-zinc-500 ml-2 shrink-0">
                        +{formatCurrency(opt.price, settings.currency)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extra Sauces */}
          {product.extraSauces.length > 0 && (
            <div className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">
                Dipping Sauces
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.extraSauces.map((opt) => {
                  const checked = selectedSauces.some((x) => x.id === opt.id);
                  return (
                    <label
                      key={opt.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <span className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200 truncate">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOption(opt, selectedSauces, setSelectedSauces)}
                          className="accent-orange-600 w-4 h-4 rounded shrink-0"
                        />
                        <span className="truncate">{opt.label}</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-zinc-500 ml-2 shrink-0">
                        +{formatCurrency(opt.price, settings.currency)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          <div className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
            <Textarea
              label="Special Kitchen Instructions (optional)"
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g., No onions, extra crispy fries, cut pizza into 8 slices..."
            />
          </div>

          {/* Quantity & Actions */}
          <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center justify-between border border-zinc-300 dark:border-zinc-700 rounded-lg px-1 h-12 sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-white">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <Button
              size="lg"
              disabled={unavailable}
              onClick={() => handleAddToCart(false)}
              className="flex-1 h-12"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart · {formatCurrency(unitPrice * quantity, settings.currency)}
            </Button>
          </div>
          {!unavailable && (
            <Button
              variant="outline"
              size="md"
              onClick={() => handleAddToCart(true)}
              className="w-full"
            >
              Buy Now &amp; Proceed to Checkout
            </Button>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 pt-12 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            Customer Reviews ({productReviews.length})
          </h2>
          {productReviews.length === 0 ? (
            <p className="text-sm text-zinc-500">Be the first to review this dish.</p>
          ) : (
            <div className="space-y-4">
              {productReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417]"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {rev.customerName}
                    </p>
                    <span className="text-xs text-zinc-500 tabular-nums">{formatDate(rev.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-0.5 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-zinc-300 dark:text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141417] space-y-4"
          >
            <h3 className="font-semibold text-base text-zinc-900 dark:text-white">Write a Review</h3>
            <Input
              label="Your Name"
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              placeholder="e.g., Ali Hassan"
              required
            />
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Rating
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-zinc-300 dark:text-zinc-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              label="Comment"
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share what you liked about taste, crunch, or delivery..."
              required
            />
            <Button type="submit" className="w-full">
              Submit Review
            </Button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-zinc-200 dark:border-zinc-800">
          <h2 className="font-display text-2xl font-bold text-zinc-900 dark:text-white mb-6">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
