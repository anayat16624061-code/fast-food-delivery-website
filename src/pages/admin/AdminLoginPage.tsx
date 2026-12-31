import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { DEMO_ADMIN_CREDENTIALS, useStore } from '../../context/StoreContext';
import { Button, Input } from '../../components/common/UI';

export function AdminLoginPage() {
  const { adminSession, loginAdmin, settings, pushToast } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (adminSession) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginAdmin(email, password);
    if (!res.ok) {
      pushToast('error', 'Access denied', res.message);
      return;
    }
    navigate('/admin');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-[#0C0C0E] p-4">
      <div className="max-w-md w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-8">
        <div className="mb-6">
          <Link to="/" className="font-display text-lg font-bold text-orange-600">
            {settings.name}
          </Link>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white mt-2">
            Admin Dashboard Sign In
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Manage menu, orders, inventory, analytics, and settings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Admin Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={DEMO_ADMIN_CREDENTIALS.email}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          <Button type="submit" className="w-full">
            Sign In to Dashboard
          </Button>
        </form>

        <div className="mt-6 p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-300">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Demo Credentials (LocalStorage Only)</span>
          </div>
          <p className="font-mono text-zinc-800 dark:text-zinc-200">
            {DEMO_ADMIN_CREDENTIALS.email} / {DEMO_ADMIN_CREDENTIALS.password}
          </p>
          <p className="text-amber-800 dark:text-amber-400 leading-relaxed">
            Client-side LocalStorage authentication is strictly for demo use and is not secure for a live production business.
          </p>
          <button
            type="button"
            onClick={() => {
              setEmail(DEMO_ADMIN_CREDENTIALS.email);
              setPassword(DEMO_ADMIN_CREDENTIALS.password);
            }}
            className="text-orange-700 dark:text-orange-400 font-semibold hover:underline cursor-pointer pt-1"
          >
            Auto-fill demo credentials
          </button>
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
            ← Return to Customer Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
