import {
  BarChart3,
  Box,
  LogOut,
  Menu,
  Settings,
  ShoppingCart,
  Tag,
  History,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import type { Language } from "../types";
import {
  clearAdminSession,
  getAdminSession,
} from "../services/adminAuthService";

type AdminLayoutProps = {
  children: ReactNode;
  language: Language;
  onLanguageChange: (language: Language) => void;
};

const labels = {
  uz: {
    dashboard: "Dashboard",
    products: "Mahsulotlar",
    orders: "Buyurtmalar",
    customers: "Mijozlar",
    analytics: "Analitika",
    promos: "Promo kodlar",
    stockHistory: "Ombor tarixi",
    settings: "Sozlamalar",
    store: "Do‘konga qaytish",
    logout: "Chiqish",
    admin: "Admin panel",
    openMenu: "Menyuni ochish",
    closeMenu: "Menyuni yopish",
    language: "Tilni tanlash",
  },

  ru: {
    dashboard: "Дашборд",
    products: "Товары",
    orders: "Заказы",
    customers: "Клиенты",
    analytics: "Аналитика",
    promos: "Промокоды",
    stockHistory: "История склада",
    settings: "Настройки",
    store: "Вернуться в магазин",
    logout: "Выйти",
    admin: "Панель администратора",
    openMenu: "Открыть меню",
    closeMenu: "Закрыть меню",
    language: "Выбор языка",
  },

  en: {
    dashboard: "Dashboard",
    products: "Products",
    orders: "Orders",
    customers: "Customers",
    analytics: "Analytics",
    promos: "Promo codes",
    stockHistory: "Stock history",
    settings: "Settings",
    store: "Back to store",
    logout: "Logout",
    admin: "Admin panel",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Choose language",
  },
};

export default function AdminLayout({
  children,
  language,
  onLanguageChange,
}: AdminLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] =
    useState(false);

  const text = labels[language];
  const currentPath = window.location.pathname;

  useEffect(() => {
    const checkSession = () => {
      if (!getAdminSession()) {
        window.location.href = "/admin/login";
      }
    };

    checkSession();
    const timer = window.setInterval(checkSession, 60_000);

    return () => window.clearInterval(timer);
  }, []);

  const navigation = [
    {
      label: text.dashboard,
      href: "/admin",
      icon: BarChart3,
    },
    {
      label: text.products,
      href: "/admin/products",
      icon: Box,
    },
    {
      label: text.orders,
      href: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      label: text.customers,
      href: "/admin/customers",
      icon: Users,
    },
    {
      label: text.analytics,
      href: "/admin/analytics",
      icon: BarChart3,
    },
    {
      label: text.promos,
      href: "/admin/promos",
      icon: Tag,
    },
    {
      label: text.stockHistory,
      href: "/admin/stock-history",
      icon: History,
    },
    {
      label: text.settings,
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  function isActive(href: string) {
    if (href === "/admin") {
      return currentPath === "/admin";
    }

    return (
      currentPath === href ||
      currentPath.startsWith(`${href}/`)
    );
  }

  function handleLogout() {
    clearAdminSession();
    window.location.href = "/admin/login";
  }

  function closeSidebar() {
    setIsSidebarOpen(false);
  }

  return (
    <div className="admin-layout">
      <button
        type="button"
        className="admin-mobile-menu-button"
        onClick={() => setIsSidebarOpen(true)}
        aria-label={text.openMenu}
      >
        <Menu size={22} />
      </button>

      {isSidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          onClick={closeSidebar}
          aria-label={text.closeMenu}
        />
      )}

      <aside
        className={`admin-sidebar ${
          isSidebarOpen
            ? "admin-sidebar-open"
            : ""
        }`}
      >
        <div className="admin-brand">
          <span className="admin-brand-symbol">
            ☾
          </span>

          <div>
            <strong>Douce Nuit</strong>
            <small>{text.admin}</small>
          </div>

          <button
            type="button"
            className="admin-sidebar-close"
            onClick={closeSidebar}
            aria-label={text.closeMenu}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <a
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "admin-nav-active"
                    : ""
                }
                aria-current={
                  active ? "page" : undefined
                }
                onClick={closeSidebar}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <a href="/" onClick={closeSidebar}>
            {text.store}
          </a>

          <button
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            {text.logout}
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-eyebrow">
              DOUCE NUIT
            </span>

            <strong>{text.admin}</strong>
          </div>

          <select
            value={language}
            onChange={(event) =>
              onLanguageChange(
                event.target.value as Language,
              )
            }
            aria-label={text.language}
          >
            <option value="uz">UZ</option>
            <option value="ru">RU</option>
            <option value="en">EN</option>
          </select>
        </header>

        <main className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}
