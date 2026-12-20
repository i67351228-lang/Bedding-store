import { ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";

import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import type { Language } from "../types";

export default function Favorites() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const cart = useCart();
  const favorites = useFavorites();

  const favoriteProducts = products.filter((product) =>
    favorites.favoriteIds.includes(product.id),
  );

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  return (
    <div className="store-page">
      <Header
        language={language}
        cartCount={cart.itemCount}
        favoriteCount={favorites.favoriteIds.length}
        onLanguageChange={handleLanguageChange}
      />

      <main className="simple-page">
        <div className="simple-page-heading">
          <span className="eyebrow">DOUCE NUIT</span>

          <h1>Sevimlilar</h1>

          <p>
            Siz saqlagan mahsulotlar shu yerda ko‘rinadi.
          </p>
        </div>

        {favoriteProducts.length === 0 ? (
          <div className="empty-page">
            <div className="empty-page-icon">
              <ShoppingBag size={25} />
            </div>

            <h2>Sevimlilar bo‘sh</h2>

            <p>
              Yoqtirgan mahsulotlaringizni yurak tugmasi orqali
              saqlang.
            </p>

            <a href="/catalog" className="primary-button">
              Katalogni ko‘rish
            </a>
          </div>
        ) : (
          <div className="favorites-layout">
            <div className="favorite-count-line">
              <span>
                {favoriteProducts.length} ta mahsulot
              </span>

              <button
                type="button"
                onClick={favorites.clearFavorites}
              >
                <Trash2 size={15} />
                Hammasini o‘chirish
              </button>
            </div>

            <div className="product-grid">
              {favoriteProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  language={language}
                  isFavorite={favorites.isFavorite(product.id)}
                  onAddToCart={cart.addToCart}
                  onToggleFavorite={favorites.toggleFavorite}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
