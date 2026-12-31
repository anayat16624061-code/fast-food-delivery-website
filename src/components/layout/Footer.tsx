import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppQuickUrl } from '../../utils/helpers';

export function Footer() {
  const { settings, subscribeNewsletter, pushToast } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    if (res.ok) {
      pushToast('success', 'Subscribed', res.message);
      setEmail('');
    } else {
      pushToast('error', 'Subscription error', res.message);
    }
  };

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0A0A0C] text-zinc-700 dark:text-zinc-300 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link
              to="/"
              className="font-display text-xl font-bold text-zinc-900 dark:text-white tracking-tight"
            >
              {settings.name}
            </Link>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {settings.footerContent}
            </p>
            <div className="mt-4 text-xs text-zinc-500 dark:text-zinc-400 space-y-1">
              <p>Hours: {settings.openingHours} – {settings.closingHours}</p>
              <p>Phone: {settings.phone}</p>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">Order &amp; Menu</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/menu" className="hover:text-orange-600 transition-colors">Full Menu</Link></li>
              <li><Link to="/deals" className="hover:text-orange-600 transition-colors">Deals &amp; Combos</Link></li>
              <li><Link to="/cart" className="hover:text-orange-600 transition-colors">Shopping Cart</Link></li>
              <li><Link to="/track-order" className="hover:text-orange-600 transition-colors">Track Order</Link></li>
              <li><Link to="/account" className="hover:text-orange-600 transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">Restaurant</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-orange-600 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-orange-600 transition-colors">Contact &amp; Location</Link></li>
              <li><Link to="/faq" className="hover:text-orange-600 transition-colors">FAQ</Link></li>
              <li><Link to="/privacy" className="hover:text-orange-600 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-orange-600 transition-colors">Terms &amp; Conditions</Link></li>
              <li>
                <a
                  href={buildWhatsAppQuickUrl(settings)}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-orange-600 transition-colors"
                >
                  Order on WhatsApp
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">Get Exclusive Deals</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
              Join for weekend combo drops and promo codes stored locally for this demo storefront.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="flex-1 min-w-0 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-orange-600 text-white text-sm font-medium hover:bg-zinc-800 dark:hover:bg-orange-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <p>
            © {new Date().getFullYear()} {settings.name}. {settings.address}
          </p>
          <div className="flex items-center gap-5">
            <Link to="/admin/login" className="hover:text-orange-600 transition-colors">
              Staff Admin Portal
            </Link>
            <span>Local Demo Storage</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
