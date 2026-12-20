import { useState } from "react";

import { AuthProvider } from "./contexts/AuthContext";
import Login from "./pages/Login";
import BundleBuilder from "./pages/BundleBuilder";
import Cart from "./pages/Cart";
import Catalog from "./pages/Catalog";
import Checkout from "./pages/Checkout";
import Compare from "./pages/Compare";
import Favorites from "./pages/Favorites";
import GiftMode from "./pages/GiftMode";
import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import SleepQuiz from "./pages/SleepQuiz";

import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminProductForm from "./pages/admin/AdminProductForm";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminOrderDetails from "./pages/admin/AdminOrderDetails";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminPromos from "./pages/admin/AdminPromos";
import AdminStockHistory from "./pages/admin/AdminStockHistory";
import { hasValidAdminSession } from "./services/adminAuthService";

import type { Language } from "./types";

function AdminApp() {
  const [language, setLanguage] = useState<Language>("uz");
  const adminPath = window.location.pathname;

  if (adminPath === "/admin/login") {
    return <AdminLogin />;
  }

  if (!hasValidAdminSession()) {
    window.location.href = "/admin/login";
    return null;
  }

  if (adminPath === "/admin/products/new") {
    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminProductForm language={language} />
      </AdminLayout>
    );
  }

  if (adminPath.startsWith("/admin/products/edit/")) {
    const productId = Number(adminPath.split("/").pop());

    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminProductForm language={language} productId={productId} />
      </AdminLayout>
    );
  }

  if (adminPath === "/admin") {
    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminDashboard language={language} />
      </AdminLayout>
    );
  }

  if (adminPath === "/admin/products") {
    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminProducts language={language} />
      </AdminLayout>
    );
  }

  if (adminPath.startsWith("/admin/orders/")) {
    const orderId = decodeURIComponent(
      adminPath.replace("/admin/orders/", ""),
    );

    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminOrderDetails language={language} orderId={orderId} />
      </AdminLayout>
    );
  }

  if (adminPath === "/admin/orders") {
    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminOrders language={language} />
      </AdminLayout>
    );
  }

  if (adminPath === "/admin/customers") {
    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminCustomers language={language} />
      </AdminLayout>
    );
  }

  if (adminPath === "/admin/analytics") {
    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminAnalytics language={language} />
      </AdminLayout>
    );
  }

  if (adminPath === "/admin/stock-history") {
    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminStockHistory language={language} />
      </AdminLayout>
    );
  }

  if (adminPath === "/admin/promos") {
    return (
      <AdminLayout language={language} onLanguageChange={setLanguage}>
        <AdminPromos language={language} />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout language={language} onLanguageChange={setLanguage}>
      <AdminDashboard language={language} />
    </AdminLayout>
  );
}

function StoreApp() {
  const path = window.location.pathname;

  if (path === "/login") {
    return <Login language="uz" />;
  }

  if (path === "/catalog" || path.startsWith("/category/")) {
    return <Catalog />;
  }

  if (path === "/cart") return <Cart />;
  if (path === "/favorites") return <Favorites />;
  if (path === "/checkout") return <Checkout />;
  if (path === "/sleep-quiz") return <SleepQuiz />;
  if (path === "/bundle-builder") return <BundleBuilder />;
  if (path === "/gift-mode") return <GiftMode />;
  if (path === "/compare") return <Compare />;
  if (path.startsWith("/product/")) return <ProductDetails />;

  return <Home />;
}

export default function App() {
  const path = window.location.pathname;

  return (
    <AuthProvider>
      {path.startsWith("/admin") ? <AdminApp /> : <StoreApp />}
    </AuthProvider>
  );
}
