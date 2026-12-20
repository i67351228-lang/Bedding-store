import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import { categories } from "../data/categories";
import { supabaseProductService } from "../services/supabaseProductService";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import type {
  Language,
  Product,
  ProductCategory,
} from "../types";

type SortOption =
  | "recommended"
  | "price-low"
  | "price-high"
  | "rating";

const text = {
  uz: {
    label: "DOUCE NUIT • KATALOG",
    title: "Sizga mos qulaylikni tanlang",
    description:
      "Yotoq uchun nafis va sifatli mahsulotlar kolleksiyasi.",
    search: "Mahsulot qidirish...",
    filters: "Filterlar",
    category: "Kategoriya",
    all: "Barchasi",
    price: "Narx oralig‘i",
    minPrice: "Minimal narx",
    maxPrice: "Maksimal narx",
    color: "Rang",
    allColors: "Barcha ranglar",
    sort: "Saralash",
    recommended: "Tavsiya etilgan",
    priceLow: "Arzonidan",
    priceHigh: "Qimmatidan",
    rating: "Reyting bo‘yicha",
    products: "mahsulot",
    clear: "Tozalash",
    noProducts: "Mahsulot topilmadi",
    noProductsText:
      "Qidiruv yoki filterlarni o‘zgartirib ko‘ring.",
    showResults: "Natijalarni ko‘rsatish",
    loading: "Mahsulotlar yuklanmoqda...",
    loadError: "Mahsulotlarni yuklashda xatolik yuz berdi.",
  },

  ru: {
    label: "DOUCE NUIT • КАТАЛОГ",
    title: "Выберите свой комфорт",
    description:
      "Элегантная и качественная коллекция товаров для спальни.",
    search: "Поиск товара...",
    filters: "Фильтры",
    category: "Категория",
    all: "Все товары",
    price: "Диапазон цен",
    minPrice: "Минимальная цена",
    maxPrice: "Максимальная цена",
    color: "Цвет",
    allColors: "Все цвета",
    sort: "Сортировка",
    recommended: "Рекомендуемые",
    priceLow: "Сначала дешёвые",
    priceHigh: "Сначала дорогие",
    rating: "По рейтингу",
    products: "товаров",
    clear: "Очистить",
    noProducts: "Товаров не найдено",
    noProductsText:
      "Попробуйте изменить поиск или фильтры.",
    showResults: "Показать результаты",
    loading: "Загрузка товаров...",
    loadError: "Не удалось загрузить товары.",
  },

  en: {
    label: "DOUCE NUIT • CATALOG",
    title: "Choose your comfort",
    description:
      "An elegant and quality collection for your bedroom.",
    search: "Search products...",
    filters: "Filters",
    category: "Category",
    all: "All products",
    price: "Price range",
    minPrice: "Minimum price",
    maxPrice: "Maximum price",
    color: "Color",
    allColors: "All colors",
    sort: "Sort by",
    recommended: "Recommended",
    priceLow: "Price: low to high",
    priceHigh: "Price: high to low",
    rating: "Highest rated",
    products: "products",
    clear: "Clear",
    noProducts: "No products found",
    noProductsText:
      "Try changing your search or filters.",
    showResults: "Show results",
    loading: "Loading products...",
    loadError: "Failed to load products.",
  },
};

const colors = [
  "Oq",
  "Bej",
  "Krem",
  "Jigarrang",
  "Och pushti",
  "Och ko‘k",
];

export default function Catalog() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory | "all">(() => {
      const categorySlug = window.location.pathname.replace(
        "/category/",
        "",
      ) as ProductCategory;

      const isValidCategory = categories.some(
        (category) => category.slug === categorySlug,
      );

      return isValidCategory ? categorySlug : "all";
    });
  const [selectedColor, setSelectedColor] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] =
    useState<SortOption>("recommended");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [storeProducts, setStoreProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const cart = useCart();
  const favorites = useFavorites();

  const currentText = text[language];

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        setLoadError("");

        const loadedProducts =
          await supabaseProductService.getAll();

        if (isMounted) {
          setStoreProducts(loadedProducts);
        }
      } catch {
        if (isMounted) {
          setLoadError(text[language].loadError);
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
  }, [language]);

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  function clearFilters() {
    setSearchText("");
    setSelectedCategory("all");
    setSelectedColor("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("recommended");
  }

  const filteredProducts = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;

    const filtered = storeProducts.filter((product) => {
      const searchableText = [
        product.name.uz,
        product.name.ru,
        product.name.en,
        product.description.uz,
        product.description.ru,
        product.description.en,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesCategory =
        selectedCategory === "all" ||
        product.category === selectedCategory;

      const matchesColor =
        selectedColor === "all" ||
        product.colors.includes(selectedColor);

      const matchesPrice =
        product.price >= min && product.price <= max;

      return (
        product.isActive &&
        matchesSearch &&
        matchesCategory &&
        matchesColor &&
        matchesPrice
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "price-low") {
        return a.price - b.price;
      }

      if (sortBy === "price-high") {
        return b.price - a.price;
      }

      if (sortBy === "rating") {
        return b.rating - a.rating;
      }

      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [
    searchText,
    selectedCategory,
    selectedColor,
    minPrice,
    maxPrice,
    sortBy,
    storeProducts,
  ]);

  return (
    <div className="store-page">
      <Header
        language={language}
        cartCount={cart.itemCount}
        favoriteCount={favorites.favoriteIds.length}
        onLanguageChange={handleLanguageChange}
      />

      <main>
        <section className="catalog-intro">
          <span className="eyebrow">{currentText.label}</span>
          <h1>{currentText.title}</h1>
          <p>{currentText.description}</p>
        </section>

        <section className="catalog-layout">
          {isFilterOpen && (
            <button
              type="button"
              className="filter-backdrop"
              onClick={() => setIsFilterOpen(false)}
              aria-label="Filterni yopish"
            />
          )}

          <aside
            className={`catalog-sidebar ${
              isFilterOpen ? "catalog-sidebar-open" : ""
            }`}
          >
            <div className="mobile-filter-header">
              <h2>{currentText.filters}</h2>

              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                aria-label="Yopish"
              >
                <X size={22} />
              </button>
            </div>

            <div className="filter-group">
              <label>{currentText.category}</label>

              <button
                type="button"
                className={`filter-option ${
                  selectedCategory === "all"
                    ? "filter-option-active"
                    : ""
                }`}
                onClick={() => setSelectedCategory("all")}
              >
                <span>{currentText.all}</span>
                <span>{storeProducts.length}</span>
              </button>

              {categories.map((category) => {
                const count = storeProducts.filter(
                  (product) =>
                    product.category === category.slug,
                ).length;

                return (
                  <button
                    type="button"
                    className={`filter-option ${
                      selectedCategory === category.slug
                        ? "filter-option-active"
                        : ""
                    }`}
                    key={category.id}
                    onClick={() =>
                      setSelectedCategory(category.slug)
                    }
                  >
                    <span>{category.name[language]}</span>
                    <span>{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="filter-group">
              <label>{currentText.price}</label>

              <div className="price-inputs">
                <input
                  type="number"
                  min="0"
                  placeholder={currentText.minPrice}
                  value={minPrice}
                  onChange={(event) =>
                    setMinPrice(event.target.value)
                  }
                />

                <input
                  type="number"
                  min="0"
                  placeholder={currentText.maxPrice}
                  value={maxPrice}
                  onChange={(event) =>
                    setMaxPrice(event.target.value)
                  }
                />
              </div>
            </div>

            <div className="filter-group">
              <label>{currentText.color}</label>

              <select
                value={selectedColor}
                onChange={(event) =>
                  setSelectedColor(event.target.value)
                }
              >
                <option value="all">
                  {currentText.allColors}
                </option>

                {colors.map((color) => (
                  <option value={color} key={color}>
                    {color}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="clear-filter-button"
              onClick={clearFilters}
            >
              {currentText.clear}
            </button>

            <button
              type="button"
              className="mobile-filter-result-button"
              onClick={() => setIsFilterOpen(false)}
            >
              {currentText.showResults}
            </button>
          </aside>

          <div className="catalog-content">
            <div className="catalog-toolbar">
              <button
                type="button"
                className="mobile-filter-button"
                onClick={() => setIsFilterOpen(true)}
              >
                <SlidersHorizontal size={17} />
                {currentText.filters}
              </button>

              <div className="catalog-search">
                <Search size={18} />

                <input
                  type="search"
                  placeholder={currentText.search}
                  value={searchText}
                  onChange={(event) =>
                    setSearchText(event.target.value)
                  }
                />
              </div>

              <div className="catalog-sort">
                <label htmlFor="sort">
                  {currentText.sort}
                </label>

                <div className="sort-select-wrapper">
                  <select
                    id="sort"
                    value={sortBy}
                    onChange={(event) =>
                      setSortBy(
                        event.target.value as SortOption,
                      )
                    }
                  >
                    <option value="recommended">
                      {currentText.recommended}
                    </option>
                    <option value="price-low">
                      {currentText.priceLow}
                    </option>
                    <option value="price-high">
                      {currentText.priceHigh}
                    </option>
                    <option value="rating">
                      {currentText.rating}
                    </option>
                  </select>

                  <ChevronDown size={15} />
                </div>
              </div>
            </div>

            <div className="catalog-result-line">
              <span>
                {filteredProducts.length}{" "}
                {currentText.products}
              </span>

              <button
                type="button"
                onClick={clearFilters}
              >
                {currentText.clear}
              </button>
            </div>

            {isLoading ? (
              <div className="catalog-empty-state catalog-loading-state">
                <div className="empty-state-icon">
                  <Search size={24} />
                </div>
                <h2>{currentText.loading}</h2>
              </div>
            ) : loadError ? (
              <div className="catalog-empty-state">
                <div className="empty-state-icon">
                  <Search size={24} />
                </div>
                <h2>{currentText.loadError}</h2>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => window.location.reload()}
                >
                  {currentText.clear}
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="catalog-empty-state">
                <div className="empty-state-icon">
                  <Search size={24} />
                </div>

                <h2>{currentText.noProducts}</h2>
                <p>{currentText.noProductsText}</p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={clearFilters}
                >
                  {currentText.clear}
                </button>
              </div>
            ) : (
              <div className="catalog-product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    language={language}
                    isFavorite={favorites.isFavorite(
                      product.id,
                    )}
                    onAddToCart={cart.addToCart}
                    onToggleFavorite={
                      favorites.toggleFavorite
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
