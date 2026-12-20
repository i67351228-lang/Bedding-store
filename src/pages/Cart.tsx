import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import Header from "../components/Header";
import { supabaseAdminProductService } from "../services/supabaseAdminProductService";

import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import { formatPrice } from "../lib/formatPrice";
import type { CartItem, Language, Product } from "../types";

type CartProduct = {
  item: CartItem;
  product: Product;
};

export default function Cart() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const cart = useCart();
  const favorites = useFavorites();

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        setLoadError("");
        const loadedProducts =
          await supabaseAdminProductService.getAll();

        if (isMounted) {
          setProducts(loadedProducts);
        }
      } catch (caughtError) {
        if (isMounted) {
          setLoadError(
            caughtError instanceof Error
              ? caughtError.message
              : "Mahsulotlarni yuklashda xatolik yuz berdi.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const cartProducts = useMemo<CartProduct[]>(
    () =>
      cart.items
        .map((item) => {
          const product = products.find(
            (currentProduct) =>
              currentProduct.id === item.productId,
          );

          return product ? { item, product } : null;
        })
        .filter(
          (value): value is CartProduct => value !== null,
        ),
    [cart.items, products],
  );

  const individualProducts = cartProducts.filter(
    ({ item }) => !item.bundleId,
  );

  const bundleMap = new Map<string, CartProduct[]>();

  cartProducts
    .filter(({ item }) => item.bundleId)
    .forEach((cartProduct) => {
      const bundleId = cartProduct.item.bundleId as string;

      const currentGroup = bundleMap.get(bundleId) ?? [];

      bundleMap.set(bundleId, [
        ...currentGroup,
        cartProduct,
      ]);
    });

  const bundles = Array.from(bundleMap.entries());

  const totalPrice = cartProducts.reduce(
    (total, { item, product }) =>
      total + product.price * item.quantity,
    0,
  );

  function getLineId(item: CartItem) {
    return item.lineId ?? `${item.productId}`;
  }

  function renderCartItem({
    item,
    product,
  }: CartProduct) {
    const lineId = getLineId(item);

    return (
      <article
        className="cart-item"
        key={lineId}
      >
        <img
          src={product.images[0]}
          alt={product.name[language]}
        />

        <div className="cart-item-info">
          <a href={`/product/${product.slug}`}>
            {product.name[language]}
          </a>

          <span>{formatPrice(product.price)}</span>

          {item.selectedColor && (
            <small>
              Rang: {item.selectedColor}
            </small>
          )}

          {item.selectedSize && (
            <small>
              O‘lcham: {item.selectedSize}
            </small>
          )}

          <div className="quantity-control">
            <button
              type="button"
              onClick={() =>
                cart.updateQuantity(
                  lineId,
                  item.quantity - 1,
                )
              }
              aria-label="Mahsulot sonini kamaytirish"
            >
              <Minus size={14} />
            </button>


            <span>{item.quantity}</span>

            <button
              type="button"
              disabled={item.quantity >= product.stock}
              onClick={() =>
                cart.updateQuantity(
                  lineId,
                  item.quantity + 1,
                )
              }
              aria-label="Mahsulot sonini oshirish"
            >
              <Plus size={14} />
            </button>

          </div>
        </div>

        <div className="cart-item-side">
          <strong>
            {formatPrice(product.price * item.quantity)}
          </strong>

          <button
            type="button"
            onClick={() =>
              cart.removeFromCart(lineId)
            }
            aria-label="Mahsulotni o‘chirish"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </article>
    );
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
          <span className="eyebrow">
            DOUCE NUIT • SAVAT
          </span>

          <h1>Savat</h1>

          <p>
            Tanlagan mahsulotlaringizni tekshiring.
          </p>
        </div>

        {isLoading ? (
          <div className="empty-page">
            <h2>Mahsulotlar yuklanmoqda...</h2>
          </div>
        ) : loadError ? (
          <div className="empty-page">
            <h2>Mahsulotlarni yuklashda xatolik yuz berdi.</h2>
            <p>{loadError}</p>
          </div>
        ) : cartProducts.length === 0 ? (
          <div className="empty-page">
            <div className="empty-page-icon">
              <ShoppingBag size={25} />
            </div>

            <h2>Savat bo‘sh</h2>

            <p>
              Savatga mahsulot qo‘shganingizdan keyin shu
              yerda ko‘rinadi.
            </p>

            <a href="/catalog" className="primary-button">
              Katalogni ko‘rish
            </a>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {individualProducts.length > 0 && (
                <section className="cart-section">
                  <div className="cart-section-heading">
                    <h2>Oddiy buyurtmalar</h2>
                    <span>
                      {individualProducts.length} ta mahsulot
                    </span>
                  </div>

                  <div className="cart-section-items">
                    {individualProducts.map(renderCartItem)}
                  </div>
                </section>
              )}

              {bundles.map(([bundleId, bundleItems], index) => {
                const bundleTotal = bundleItems.reduce(
                  (total, { item, product }) =>
                    total + product.price * item.quantity,
                  0,
                );

                const bundleName =
                  bundleItems[0]?.item.bundleName ||
                  `Komplekt ${index + 1}`;

                return (
                  <section
                    className="cart-section cart-bundle"
                    key={bundleId}
                  >
                    <div className="cart-section-heading">
                      <div>
                        <span className="bundle-label">
                          DOUCE NUIT SET
                        </span>

                        <h2>{bundleName}</h2>
                      </div>

                      <strong>
                        {formatPrice(bundleTotal)}
                      </strong>
                    </div>

                    <div className="cart-section-items">
                      {bundleItems.map(renderCartItem)}
                    </div>
                  </section>
                );
              })}

              <button
                type="button"
                className="clear-cart-button"
                onClick={cart.clearCart}
              >
                Savatni tozalash
              </button>
            </div>

            <aside className="cart-summary">
              <h2>Buyurtma xulosasi</h2>

              <div className="summary-row">
                <span>Mahsulotlar</span>
                <strong>
                  {formatPrice(totalPrice)}
                </strong>
              </div>

              <div className="summary-row">
                <span>Yetkazib berish</span>
                <strong>Bepul</strong>
              </div>

              <div className="summary-total">
                <span>Jami</span>
                <strong>
                  {formatPrice(totalPrice)}
                </strong>
              </div>

              <a
                href="/checkout"
                className="primary-button checkout-button"
              >
                Buyurtma berish
              </a>

              <a
                href="/catalog"
                className="continue-shopping"
              >
                Xaridni davom ettirish
              </a>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
