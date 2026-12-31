import React, { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { FloatingWhatsApp } from '../components/layout/FloatingWhatsApp';
import { CartDrawer } from '../components/cart/CartDrawer';
import { AdminLayout } from '../components/layout/AdminLayout';

// Customer pages
import { HomePage } from '../pages/customer/HomePage';
import { MenuPage } from '../pages/customer/MenuPage';
import { DealsPage } from '../pages/customer/DealsPage';
import { ProductDetailsPage } from '../pages/customer/ProductDetailsPage';
import { CartPage } from '../pages/customer/CartPage';
import { CheckoutPage } from '../pages/customer/CheckoutPage';
import { TrackOrderPage } from '../pages/customer/TrackOrderPage';
import { CustomerAccountPage } from '../pages/customer/CustomerAccountPage';
import { AboutPage, ContactPage, FaqPage, LegalPage } from '../pages/customer/InfoPages';

// Admin pages
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { AdminProductsPage } from '../pages/admin/AdminProductsPage';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage';
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage';
import { AdminCustomersPage } from '../pages/admin/AdminCustomersPage';
import { AdminPromoCodesPage } from '../pages/admin/AdminPromoCodesPage';
import { AdminDeliveryPage } from '../pages/admin/AdminDeliveryPage';
import { AdminInventoryPage } from '../pages/admin/AdminInventoryPage';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0C0C0E] text-zinc-900 dark:text-zinc-100">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </div>
  );
}

function ProtectedAdminRoute() {
  const { adminSession } = useStore();
  if (!adminSession) {
    return <Navigate to="/admin/login" replace />;
  }
  return <AdminLayout />;
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Customer Storefront */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/deals" element={<DealsPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/track-order" element={<TrackOrderPage />} />
          <Route path="/account" element={<CustomerAccountPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
        </Route>

        {/* Admin Auth */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Dashboard */}
        <Route path="/admin" element={<ProtectedAdminRoute />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="promocodes" element={<AdminPromoCodesPage />} />
          <Route path="delivery" element={<AdminDeliveryPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
