import {
  Heart,
  LogOut,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";

import { useAuth } from "../contexts/AuthContext";
import type { Language } from "../types";

type HeaderProps = {
  language?: Language;
  onLanguageChange?: (language: Language) => void;
  cartCount?: number;
  favoriteCount?: number;
};

const text = {
  uz: {
    catalog: "Katalog",
    quiz: "Uyqu testi",
    bundles: "Komplektlar",
    gifts: "Sovg‘alar",
    favorites: "Sevimlilar",
    cart: "Savat",
    account: "Akkaunt",
    login: "Kirish",
    logout: "Chiqish",
    profile: "Profil ma’lumotlari",
    email: "Email",
    orders: "Xaridlarim",
    ordersSoon: "Xaridlar tarixi account sahifasida ko‘rinadi",
    open: "Menyuni ochish",
    close: "Menyuni yopish",
    language: "Til",
  },
  ru: {
    catalog: "Каталог",
    quiz: "Тест сна",
    bundles: "Комплекты",
    gifts: "Подарки",
    favorites: "Избранное",
    cart: "Корзина",
    account: "Аккаунт",
    login: "Войти",
    logout: "Выйти",
    profile: "Данные профиля",
    email: "Email",
    orders: "Мои покупки",
    ordersSoon: "История покупок будет в аккаунте",
    open: "Открыть меню",
    close: "Закрыть меню",
    language: "Язык",
  },
  en: {
    catalog: "Catalog",
    quiz: "Sleep quiz",
    bundles: "Bundles",
    gifts: "Gifts",
    favorites: "Favorites",
    cart: "Cart",
    account: "Account",
    login: "Sign in",
    logout: "Log out",
    profile: "Profile information",
    email: "Email",
    orders: "My purchases",
    ordersSoon: "Purchase history will be available in the account page",
    open: "Open menu",
    close: "Close menu",
    language: "Language",
  },
};

export default function Header({
  language = "uz",
  onLanguageChange,
  cartCount = 0,
  favoriteCount = 0,
}: HeaderProps) {
  const { user, signOut } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const currentText = text[language];
  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    currentText.account;

  async function handleLogout() {
    const result = await signOut();

    if (!result.success) return;

    setIsProfileOpen(false);
    setIsMenuOpen(false);
    window.location.href = "/";
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand-logo" href="/" onClick={closeMenu}>
            <span className="brand-symbol">☾</span>
            <span className="brand-text">
              <strong>Bedding-store</strong>
              <small>Sokin uyqu • Nafis makon</small>
            </span>
          </a>

          <nav className="desktop-navigation" aria-label="Main navigation">
            <a href="/catalog">{currentText.catalog}</a>
            <a href="/sleep-quiz">{currentText.quiz}</a>
            <a href="/bundle-builder">{currentText.bundles}</a>
            <a href="/gift-mode">{currentText.gifts}</a>
          </nav>

          <div className="header-actions">
            {user ? (
              <div className="header-profile-wrapper">
                <button
                  type="button"
                  className="header-sticker-button"
                  aria-label={currentText.account}
                  aria-expanded={isProfileOpen}
                  onClick={() => setIsProfileOpen((open) => !open)}
                >
                  <UserRound size={20} strokeWidth={1.7} />
                </button>

                {isProfileOpen && (
                  <div className="header-profile-popover">
                    <strong>{currentText.profile}</strong>
                    <span className="header-profile-name">{displayName}</span>
                    <small>
                      {currentText.email}: {user.email}
                    </small>
                    <a href="/account" onClick={() => setIsProfileOpen(false)}>
                      {currentText.orders}
                    </a>
                    <span className="header-profile-note">
                      {currentText.ordersSoon}
                    </span>
                    <button type="button" onClick={handleLogout}>
                      <LogOut size={15} />
                      {currentText.logout}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <a
                className="header-sticker-button"
                href="/login"
                aria-label={currentText.login}
                title={currentText.login}
              >
                <UserRound size={20} strokeWidth={1.7} />
              </a>
            )}

            <a
              className="header-sticker-button"
              href="/favorites"
              aria-label={currentText.favorites}
              title={currentText.favorites}
            >
              <Heart size={20} strokeWidth={1.7} />
              {favoriteCount > 0 && <span className="icon-badge">{favoriteCount}</span>}
            </a>

            <a
              className="header-sticker-button"
              href="/cart"
              aria-label={currentText.cart}
              title={currentText.cart}
            >
              <ShoppingBag size={20} strokeWidth={1.7} />
              {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
            </a>

            {onLanguageChange && (
              <select
                value={language}
                aria-label={currentText.language}
                onChange={(event) => onLanguageChange(event.target.value as Language)}
              >
                <option value="uz">UZ</option>
                <option value="ru">RU</option>
                <option value="en">EN</option>
              </select>
            )}

            <button
              type="button"
              className="mobile-menu-button"
              aria-label={isMenuOpen ? currentText.close : currentText.open}
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="mobile-menu-overlay" onClick={closeMenu}>
          <aside className="mobile-menu" onClick={(event) => event.stopPropagation()}>
            <div className="mobile-menu-header">
              <span className="mobile-menu-title">{currentText.catalog}</span>
              <button type="button" onClick={closeMenu} aria-label={currentText.close}>
                <X size={20} />
              </button>
            </div>
            <nav className="mobile-navigation">
              <a href="/catalog" onClick={closeMenu}>{currentText.catalog}</a>
              <a href="/sleep-quiz" onClick={closeMenu}>{currentText.quiz}</a>
              <a href="/bundle-builder" onClick={closeMenu}>{currentText.bundles}</a>
              <a href="/gift-mode" onClick={closeMenu}>{currentText.gifts}</a>
              {user ? (
                <>
                  <button type="button" onClick={() => setIsProfileOpen((open) => !open)}>
                    <UserRound size={17} /> {currentText.account}
                  </button>
                  <button type="button" onClick={handleLogout}>
                    {currentText.logout}
                  </button>
                </>
              ) : (
                <a href="/login" onClick={closeMenu}>{currentText.login}</a>
              )}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
