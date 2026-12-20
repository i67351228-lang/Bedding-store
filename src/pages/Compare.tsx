import { useMemo, useState } from "react";
import {
  Check,
  Heart,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from "lucide-react";

import Header from "../components/Header";
import { products } from "../data/products";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import { formatPrice } from "../lib/formatPrice";
import type { Language, Product } from "../types";

const compareText = {
  uz: {
    eyebrow: "DOUCE NUIT • SOLISHTIRISH",
    title: "Mahsulotlarni solishtiring",
    description:
      "Sizga mos mahsulotni tanlash uchun ularning asosiy xususiyatlarini yonma-yon ko‘ring.",
    chooseProducts: "Mahsulot tanlang",
    chooseText:
      "Solishtirish uchun 2 yoki 3 ta mahsulot tanlang.",
    selected: "ta mahsulot tanlangan",
    addProduct: "Mahsulot qo‘shish",
    remove: "O‘chirish",
    price: "Narx",
    rating: "Reyting",
    reviews: "Sharhlar",
    material: "Material",
    softness: "Yumshoqlik",
    season: "Fasl",
    stock: "Mavjud",
    category: "Kategoriya",
    addToCart: "Savatga qo‘shish",
    added: "Savatga qo‘shildi",
    soft: "Yumshoq",
    medium: "O‘rtacha",
    firm: "Qattiq",
    summer: "Yozgi",
    winter: "Qishki",
    allSeason: "Barcha fasllar",
    clear: "Tozalash",
    emptyTitle: "Mahsulot tanlanmagan",
    emptyText:
      "Solishtirish uchun katalogdan mahsulotlarni tanlang.",
    catalog: "Katalogga o‘tish",
    maxProducts:
      "Ko‘pi bilan 3 ta mahsulotni solishtirish mumkin.",
  },

  ru: {
    eyebrow: "DOUCE NUIT • СРАВНЕНИЕ",
    title: "Сравните товары",
    description:
      "Сравните основные характеристики товаров и выберите подходящий вариант.",
    chooseProducts: "Выберите товары",
    chooseText:
      "Выберите 2 или 3 товара для сравнения.",
    selected: "товаров выбрано",
    addProduct: "Добавить товар",
    remove: "Удалить",
    price: "Цена",
    rating: "Рейтинг",
    reviews: "Отзывы",
    material: "Материал",
    softness: "Мягкость",
    season: "Сезон",
    stock: "В наличии",
    category: "Категория",
    addToCart: "Добавить в корзину",
    added: "Добавлено в корзину",
    soft: "Мягкий",
    medium: "Средний",
    firm: "Плотный",
    summer: "Летний",
    winter: "Зимний",
    allSeason: "Все сезоны",
    clear: "Очистить",
    emptyTitle: "Товары не выбраны",
    emptyText:
      "Выберите товары из каталога для сравнения.",
    catalog: "Перейти в каталог",
    maxProducts:
      "Можно сравнить максимум 3 товара.",
  },

  en: {
    eyebrow: "DOUCE NUIT • COMPARE",
    title: "Compare products",
    description:
      "Compare the main product features side by side and choose what suits you.",
    chooseProducts: "Choose products",
    chooseText:
      "Select 2 or 3 products to compare.",
    selected: "products selected",
    addProduct: "Add product",
    remove: "Remove",
    price: "Price",
    rating: "Rating",
    reviews: "Reviews",
    material: "Material",
    softness: "Softness",
    season: "Season",
    stock: "In stock",
    category: "Category",
    addToCart: "Add to cart",
    added: "Added to cart",
    soft: "Soft",
    medium: "Medium",
    firm: "Firm",
    summer: "Summer",
    winter: "Winter",
    allSeason: "All seasons",
    clear: "Clear",
    emptyTitle: "No products selected",
    emptyText:
      "Choose products from the catalog to compare them.",
    catalog: "Go to catalog",
    maxProducts:
      "You can compare a maximum of 3 products.",
  },
};

function getSoftnessLabel(
  softness: Product["softness"],
  language: Language,
) {
  const text = compareText[language];

  if (softness === "soft") {
    return text.soft;
  }

  if (softness === "firm") {
    return text.firm;
  }

  return text.medium;
}

function getSeasonLabel(
  season: Product["season"],
  language: Language,
) {
  const text = compareText[language];

  if (season === "summer") {
    return text.summer;
  }

  if (season === "winter") {
    return text.winter;
  }

  return text.allSeason;
}

export default function Compare() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const [selectedIds, setSelectedIds] = useState<number[]>(
    [],
  );

  const [isProductPickerOpen, setIsProductPickerOpen] =
    useState(false);

  const [toast, setToast] = useState("");

  const cart = useCart();
  const favorites = useFavorites();
  const text = compareText[language];

  const selectedProducts = useMemo(
    () =>
      selectedIds
        .map((id) =>
          products.find((product) => product.id === id),
        )
        .filter(
          (product): product is Product =>
            Boolean(product),
        ),
    [selectedIds],
  );

  const availableProducts = products.filter(
    (product) =>
      product.isActive && !selectedIds.includes(product.id),
  );

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  function showToast(message: string) {
    setToast(message);

    window.setTimeout(() => {
      setToast("");
    }, 2200);
  }

  function addProduct(product: Product) {
    if (selectedIds.length >= 3) {
      showToast(text.maxProducts);
      return;
    }

    setSelectedIds((current) => [
      ...current,
      product.id,
    ]);

    setIsProductPickerOpen(false);
  }

  function removeProduct(productId: number) {
    setSelectedIds((current) =>
      current.filter((id) => id !== productId),
    );
  }

  function clearProducts() {
    setSelectedIds([]);
  }

  function addToCart(product: Product) {
    cart.addToCart(
      product,
      product.colors[0],
      product.sizes[0],
    );

    showToast(text.added);
  }

  return (
    <div className="store-page">
      <Header
        language={language}
        cartCount={cart.itemCount}
        favoriteCount={favorites.favoriteIds.length}
        onLanguageChange={handleLanguageChange}
      />

      <main>
        <section className="compare-intro">
          <span className="eyebrow">{text.eyebrow}</span>

          <h1>{text.title}</h1>

          <p>{text.description}</p>
        </section>

        <section className="compare-page">
          <div className="compare-toolbar">
            <div>
              <h2>{text.chooseProducts}</h2>
              <p>{text.chooseText}</p>
            </div>

            <div className="compare-toolbar-actions">
              <span>
                {selectedProducts.length} {text.selected}
              </span>

              {selectedProducts.length > 0 && (
                <button
                  type="button"
                  className="compare-clear-button"
                  onClick={clearProducts}
                >
                  <Trash2 size={15} />
                  {text.clear}
                </button>
              )}

              <button
                type="button"
                className="primary-button compare-add-button"
                onClick={() =>
                  setIsProductPickerOpen(true)
                }
                disabled={selectedProducts.length >= 3}
              >
                <Plus size={17} />
                {text.addProduct}
              </button>
            </div>
          </div>

          {isProductPickerOpen && (
            <div className="compare-picker">
              <div className="compare-picker-header">
                <h2>{text.addProduct}</h2>

                <button
                  type="button"
                  onClick={() =>
                    setIsProductPickerOpen(false)
                  }
                  aria-label="Yopish"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="compare-picker-grid">
                {availableProducts.map((product) => (
                  <button
                    type="button"
                    className="compare-picker-product"
                    key={product.id}
                    onClick={() => addProduct(product)}
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name[language]}
                    />

                    <span>
                      <strong>
                        {product.name[language]}
                      </strong>

                      <small>
                        {formatPrice(product.price)}
                      </small>
                    </span>

                    <Plus size={17} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedProducts.length === 0 ? (
            <div className="compare-empty">
              <div className="compare-empty-icon">
                <ShoppingBag size={25} />
              </div>

              <h2>{text.emptyTitle}</h2>

              <p>{text.emptyText}</p>

              <a href="/catalog" className="primary-button">
                {text.catalog}
              </a>
            </div>
          ) : (
            <div className="comparison-table-wrapper">
              <div className="comparison-table">
                <div className="comparison-label-column">
                  <div className="comparison-label-product">
                    {text.chooseProducts}
                  </div>

                  <div>{text.price}</div>
                  <div>{text.rating}</div>
                  <div>{text.material}</div>
                  <div>{text.softness}</div>
                  <div>{text.season}</div>
                  <div>{text.category}</div>
                  <div>{text.stock}</div>
                  <div className="comparison-label-action" />
                </div>

                {selectedProducts.map((product) => {
                  const isFavorite = favorites.isFavorite(
                    product.id,
                  );

                  return (
                    <div
                      className="comparison-product-column"
                      key={product.id}
                    >
                      <div className="comparison-product-header">
                        <button
                          type="button"
                          className="comparison-remove"
                          onClick={() =>
                            removeProduct(product.id)
                          }
                          aria-label={text.remove}
                        >
                          <X size={16} />
                        </button>

                        <img
                          src={product.images[0]}
                          alt={product.name[language]}
                        />

                        <h3>{product.name[language]}</h3>
                      </div>

                      <div className="comparison-value comparison-price">
                        {formatPrice(product.price)}
                      </div>

                      <div className="comparison-value">
                        <span className="comparison-rating">
                          <Star size={15} fill="currentColor" />
                          {product.rating}
                        </span>

                        <small>
                          {product.reviewCount} {text.reviews}
                        </small>
                      </div>

                      <div className="comparison-value">
                        {product.material[language]}
                      </div>

                      <div className="comparison-value">
                        {getSoftnessLabel(
                          product.softness,
                          language,
                        )}
                      </div>

                      <div className="comparison-value">
                        {getSeasonLabel(
                          product.season,
                          language,
                        )}
                      </div>

                      <div className="comparison-value">
                        {product.category}
                      </div>

                      <div className="comparison-value comparison-stock">
                        <Check size={15} />
                        {product.stock} {text.stock}
                      </div>

                      <div className="comparison-actions">
                        <button
                          type="button"
                          className="comparison-cart-button"
                          onClick={() =>
                            addToCart(product)
                          }
                        >
                          <ShoppingBag size={16} />
                          {text.addToCart}
                        </button>

                        <button
                          type="button"
                          className={`comparison-favorite-button ${
                            isFavorite
                              ? "comparison-favorite-active"
                              : ""
                          }`}
                          onClick={() =>
                            favorites.toggleFavorite(product)
                          }
                          aria-label="Sevimlilarga qo‘shish"
                        >
                          <Heart
                            size={17}
                            fill={
                              isFavorite
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>

      {toast && <div className="product-toast">{toast}</div>}
    </div>
  );
}
