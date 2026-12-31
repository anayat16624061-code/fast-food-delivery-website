import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, LogOut, MapPin, Package, RefreshCw, Trash2, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DeliveryAddress } from '../../types';
import { formatCurrency, formatDateTime, generateId, getOrderStatusStyle } from '../../utils/helpers';
import { Button, EmptyState, Input } from '../../components/common/UI';
import { ProductCard } from '../../components/products/ProductCard';

export function CustomerAccountPage() {
  const {
    currentCustomer,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    updateCustomerProfile,
    orders,
    products,
    favorites,
    reorderFromOrder,
    settings,
    pushToast,
  } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [activeTab, setActiveTab] = useState<'orders' | 'favorites' | 'addresses' | 'profile'>('orders');

  // Auth form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Profile edit
  const [editName, setEditName] = useState(currentCustomer?.fullName ?? '');
  const [editPhone, setEditPhone] = useState(currentCustomer?.phone ?? '');
  const [editWhatsapp, setEditWhatsapp] = useState(currentCustomer?.whatsapp ?? '');

  // New Address
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrArea, setAddrArea] = useState(settings.deliveryAreas[0]?.name ?? 'Gulberg III');
  const [addrHouse, setAddrHouse] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrFull, setAddrFull] = useState('');

  const customerOrders = useMemo(() => {
    if (!currentCustomer) return [];
    return orders.filter(
      (o) =>
        o.customerId === currentCustomer.id ||
        o.email?.toLowerCase() === currentCustomer.email.toLowerCase()
    );
  }, [orders, currentCustomer]);

  const favoriteProducts = useMemo(
    () => products.filter((p) => favorites.includes(p.id)),
    [products, favorites]
  );

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'login') {
      const res = loginCustomer(email, password);
      if (!res.ok) pushToast('error', 'Sign in failed', res.message);
    } else {
      const res = registerCustomer({ fullName, email, phone, password });
      if (!res.ok) pushToast('error', 'Registration failed', res.message);
    }
  };

  if (!currentCustomer) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-8">
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white mb-1">
            {authMode === 'login' ? 'Customer Sign In' : 'Create Account'}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
            Local demo account stored in browser LocalStorage (not production security).
          </p>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 mb-6">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                authMode === 'register'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-500'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <>
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  required
                />
              </>
            )}
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hamza.tariq@example.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="demo123"
              required
            />
            <Button type="submit" className="w-full">
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          {authMode === 'login' && (
            <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 space-y-1">
              <p className="font-medium text-zinc-700 dark:text-zinc-300">Demo Customer Account:</p>
              <p className="font-mono">hamza.tariq@example.com / demo123</p>
              <button
                type="button"
                onClick={() => {
                  setEmail('hamza.tariq@example.com');
                  setPassword('demo123');
                }}
                className="text-orange-600 hover:underline font-medium mt-1 cursor-pointer"
              >
                Fill demo credentials
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile({
      fullName: editName || currentCustomer.fullName,
      phone: editPhone || currentCustomer.phone,
      whatsapp: editWhatsapp || currentCustomer.whatsapp,
    });
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const newAddr: DeliveryAddress = {
      id: generateId('addr'),
      label: addrLabel,
      city: 'Lahore',
      area: addrArea,
      houseNumber: addrHouse,
      street: addrStreet,
      completeAddress: addrFull || `${addrHouse}, ${addrStreet}, ${addrArea}`,
    };
    updateCustomerProfile({
      savedAddresses: [...currentCustomer.savedAddresses, newAddr],
    });
    setAddrHouse('');
    setAddrStreet('');
    setAddrFull('');
  };

  const handleRemoveAddress = (id?: string) => {
    updateCustomerProfile({
      savedAddresses: currentCustomer.savedAddresses.filter((a) => a.id !== id),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white">
            {currentCustomer.fullName}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {currentCustomer.email} · {currentCustomer.phone}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={logoutCustomer}>
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto mb-8">
        {[
          { key: 'orders' as const, label: `Orders (${customerOrders.length})`, icon: Package },
          { key: 'favorites' as const, label: `Favorites (${favoriteProducts.length})`, icon: Heart },
          { key: 'addresses' as const, label: 'Saved Addresses', icon: MapPin },
          { key: 'profile' as const, label: 'Profile Settings', icon: User },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => {
                setActiveTab(t.key);
                if (t.key === 'profile') {
                  setEditName(currentCustomer.fullName);
                  setEditPhone(currentCustomer.phone);
                  setEditWhatsapp(currentCustomer.whatsapp ?? '');
                }
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === t.key
                  ? 'bg-orange-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {customerOrders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No previous orders"
              description="Orders you place while signed in appear here for easy tracking and reordering."
              action={<Link to="/menu" className="text-orange-600 font-medium hover:underline">Browse Menu</Link>}
            />
          ) : (
            customerOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <p className="font-mono font-semibold text-zinc-900 dark:text-white">{order.id}</p>
                    <p className="text-xs text-zinc-500 tabular-nums">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded border text-xs font-medium ${getOrderStatusStyle(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                  {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <span className="font-mono text-sm font-bold tabular-nums">
                    {formatCurrency(order.grandTotal, settings.currency)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/track-order?id=${order.id}`}
                      className="px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      Track
                    </Link>
                    <Button size="sm" onClick={() => reorderFromOrder(order)}>
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reorder
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'favorites' && (
        <div>
          {favoriteProducts.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No favorite dishes yet"
              description="Tap the heart icon on any burger, pizza, or dessert to save it here."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoriteProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            {currentCustomer.savedAddresses.length === 0 ? (
              <p className="text-sm text-zinc-500">No saved addresses yet.</p>
            ) : (
              currentCustomer.savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {addr.label || 'Saved Address'} · {addr.area}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">{addr.completeAddress}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveAddress(addr.id)}
                    className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
          <form
            onSubmit={handleAddAddress}
            className="lg:col-span-5 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141417] space-y-4"
          >
            <h2 className="font-semibold text-base text-zinc-900 dark:text-white">Add New Address</h2>
            <Input label="Label" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} required />
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Area
              </label>
              <select
                value={addrArea}
                onChange={(e) => setAddrArea(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm"
              >
                {settings.deliveryAreas.map((a) => (
                  <option key={a.id} value={a.name}>{a.name}</option>
                ))}
              </select>
            </div>
            <Input label="House / Flat No." value={addrHouse} onChange={(e) => setAddrHouse(e.target.value)} required />
            <Input label="Street / Sector" value={addrStreet} onChange={(e) => setAddrStreet(e.target.value)} required />
            <Input label="Complete Address" value={addrFull} onChange={(e) => setAddrFull(e.target.value)} required />
            <Button type="submit" className="w-full">Save Address</Button>
          </form>
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4"
        >
          <Input label="Full Name" value={editName} onChange={(e) => setEditName(e.target.value)} required />
          <Input label="Phone Number" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} required />
          <Input label="WhatsApp Number" value={editWhatsapp} onChange={(e) => setEditWhatsapp(e.target.value)} />
          <Button type="submit">Save Profile Changes</Button>
        </form>
      )}
    </div>
  );
}
