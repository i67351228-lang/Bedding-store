import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";

import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import { supabaseProductService } from "../services/supabaseProductService";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import { formatPrice } from "../lib/formatPrice";
import type { Language, Product } from "../types";

const pageText = {
  uz: {
    catalog: "Katalog",
    productDetails: "Mahsulot tafsilotlari",
    addToCart: "Savatga qo‘shish",
    addedToCart: "Mahsulot savatga qo‘shildi",
    stock: "Dona mavjud",
    color: "Rang",
    size: "O‘lcham",
    quantity: "Miqdor",
    material: "Material",
    season: "Fasl",
    softness: "Yumshoqlik",
    allSeason: "Barcha fasllar",
    summer: "Yozgi",
    winter: "Qishki",
    soft: "Yumshoq",
    medium: "O‘rtacha",
    firm: "Qattiq",
    details: "Mahsulot haqida",
    delivery: "Yetkazib berish",
    deliveryText:
      "Toshkent shahri bo‘ylab 1–2 ish kunida yetkazib beramiz.",
    care: "Parvarish qilish",
    careText:
      "Mahsulot yorlig‘idagi ko‘rsatmalarga muvofiq yuvish tavsiya etiladi.",
    reviews: "mijoz fikri",
    related: "Sizga yoqishi mumkin",
    favoriteAdded: "Sevimlilarga qo‘shildi",
    favoriteRemoved: "Sevimlilardan olib tashlandi",
    unavailable: "Mahsulot topilmadi",
    backToCatalog: "Katalogga qaytish",
  },

  ru: {
    catalog: "Каталог",
    productDetails: "Детали товара",
    addToCart: "Добавить в корзину",
    addedToCart: "Товар добавлен в корзину",
    stock: "шт. в наличии",
    color: "Цвет",
    size: "Размер",
    quantity: "Количество",
    material: "Материал",
    season: "Сезон",
    softness: "Мягкость",
    allSeason: "Все сезоны",
    summer: "Летний",
    winter: "Зимний",
    soft: "Мягкий",
    medium: "Средний",
    firm: "Плотный",
    details: "О товаре",
    delivery: "Доставка",
    deliveryText:
      "Доставка по Ташкенту осуществляется в течение 1–2 рабочих дней.",
    care: "Уход",
    careText:
      "Рекомендуется следовать инструкции на этикетке товара.",
    reviews: "отзывов",
    related: "Вам также может понравиться",
    favoriteAdded: "Добавлено в избранное",
    favoriteRemoved: "Удалено из избранного",
    unavailable: "Товар не найден",
    backToCatalog: "Вернуться в каталог",
  },

  en: {
    catalog: "Catalog",
    productDetails: "Product details",
    addToCart: "Add to cart",
    addedToCart: "Product added to cart",
    stock: "items available",
    color: "Color",
    size: "Size",
    quantity: "Quantity",
    material: "Material",
    season: "Season",
    allSeason: "All seasons",
    summer: "Summer",
    winter: "Winter",
    soft: "Soft",
    medium: "Medium",
    firm: "Firm",
    details: "About the product",
    delivery: "Delivery",
    deliveryText:
      "Delivery across Tashkent is available within 1–2 business days.",
    care: "Care",
    careText:
      "Please follow the care instructions on the product label.",
    reviews: "reviews",
    related: "You may also like",
    favoriteAdded: "Added to favorites",
    favoriteRemoved: "Removed from favorites",
    unavailable: "Product not found",
    backToCatalog: "Back to catalog",
  },
};

function getProductSlug(): string {
  const parts = window.location.pathname.split("/");
  return parts[parts.length - 1] || "";
}

function getSoftnessLabel(
  value: Product["softness"],
  language: Language,
) {
  const labels = pageText[language];

  if (value === "soft") return labels.soft;
  if (value === "firm") return labels.firm;

  return labels.medium;
}

function getSeasonLabel(
  value: Product["season"],
  language: Language,
) {
  const labels = pageText[language];

  if (value === "summer") return labels.summer;
  if (value === "winter") return labels.winter;

  return labels.allSeason;
}

export default function ProductDetails() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState("");
  const [product, setProduct] = useState<Product | undefined>();
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const cart = useCart();
  const favorites = useFavorites();

  const slug = getProductSlug();

  const text = pageText[language];

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      try {
        setIsLoading(true);
        setLoadError("");

        const loadedProduct =
          await supabaseProductService.getBySlug(slug);

        if (!isMounted) {
          return;
        }

        setProduct(loadedProduct);

        if (loadedProduct) {
          const allProducts =
            await supabaseProductService.getAll();

          if (isMounted) {
            setRelatedProducts(
              allProducts
                .filter(
                  (item) =>
                    item.category === loadedProduct.category &&
                    item.id !== loadedProduct.id,
                )
                .slice(0, 4),
            );
          }
        } else {
          setRelatedProducts([]);
        }
      } catch (caughtError) {
        if (isMounted) {
          setLoadError(
            caughtError instanceof Error
              ? caughtError.message
              : "Mahsulotni yuklashda xatolik yuz berdi.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  function showMessage(message: string) {
    setShowToast(message);

    window.setTimeout(() => {
      setShowToast("");
    }, 2500);
  }

  if (isLoading) {
    return (
      <div className="store-page">
        <Header
          language={language}
          cartCount={cart.itemCount}
          favoriteCount={favorites.favoriteIds.length}
          onLanguageChange={handleLanguageChange}
        />
        <main className="product-not-found">
          <h1>Mahsulot yuklanmoqda...</h1>
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="store-page">
        <Header
          language={language}
          cartCount={cart.itemCount}
          favoriteCount={favorites.favoriteIds.length}
          onLanguageChange={handleLanguageChange}
        />

        <main className="product-not-found">
          <h1>{text.unavailable}</h1>
          {loadError && <p>{loadError}</p>}

          <a href="/catalog" className="primary-button">
            {text.backToCatalog}
          </a>
        </main>
      </div>
    );
  }

  const isFavorite = favorites.isFavorite(product.id);

  function handleAddToCart() {
    for (let index = 0; index < quantity; index += 1) {
      cart.addToCart(
        product,
        selectedColor || product.colors[0],
        selectedSize || product.sizes[0],
      );
    }

    showMessage(text.addedToCart);
  }

  function handleToggleFavorite() {
    favorites.toggleFavorite(product);

    showMessage(
      isFavorite
        ? text.favoriteRemoved
        : text.favoriteAdded,
    );
  }

  function increaseQuantity() {
    setQuantity((current) =>
      Math.min(current + 1, product.stock),
    );
  }

  function decreaseQuantity() {
    setQuantity((current) => Math.max(current - 1, 1));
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
        <div className="product-breadcrumb">
          <a href="/">{text.catalog}</a>
          <span>/</span>
          <span>{text.productDetails}</span>
        </div>

        <section className="product-details-layout">
          <div className="product-gallery">
            <div className="product-thumbnails">
              {product.images.map((image, index) => (
                <button
                  type="button"
                  key={image}
                  className={
                    selectedImage === index
                      ? "thumbnail-active"
                      : ""
                  }
                  onClick={() => setSelectedImage(index)}
                >
                  <img
                    src={image}
                    alt={`${product.name[language]} ${index + 1}`}
                  />
                </button>
              ))}
            </div>

            <div className="product-main-image">
              <img
                src={product.images[selectedImage]}
                alt={product.name[language]}
              />

              {product.isSale && product.oldPrice && (
                <span className="product-detail-sale">
                  Sale
                </span>
              )}
            </div>
          </div>

          <div className="product-details-content">
            <div className="product-detail-category">
              {product.category}
            </div>

            <h1>{product.name[language]}</h1>

            <div className="product-detail-rating">
              <Star size={17} fill="currentColor" />
              <span>{product.rating}</span>
              <span>
                ({product.reviewCount} {text.reviews})
              </span>
            </div>

            <div className="product-detail-price">
              <strong>{formatPrice(product.price)}</strong>

              {product.oldPrice && (
                <del>{formatPrice(product.oldPrice)}</del>
              )}
            </div>

            <p className="product-detail-description">
              {product.description[language]}
            </p>

            <div className="product-option-group">
              <div className="product-option-heading">
                <span>{text.color}</span>
                <strong>
                  {selectedColor || product.colors[0]}
                </strong>
              </div>

              <div className="color-options">
                {product.colors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className={
                      (selectedColor || product.colors[0]) === color
                        ? "color-option color-option-active"
                        : "color-option"
                    }
                    onClick={() => setSelectedColor(color)}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-option-group">
              <div className="product-option-heading">
                <span>{text.size}</span>
                <strong>
                  {selectedSize || product.sizes[0]}
                </strong>
              </div>

              <div className="size-options">
                {product.sizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    className={
                      (selectedSize || product.sizes[0]) === size
                        ? "size-option size-option-active"
                        : "size-option"
                    }
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-purchase-row">
              <div className="quantity-control product-quantity">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  aria-label="Miqdorni kamaytirish"
                >
                  <Minus size={15} />
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  aria-label="Miqdorni oshirish"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                className="detail-add-button"
                onClick={handleAddToCart}
              >
                <ShoppingBag size={18} />
                {text.addToCart}
              </button>

              <button
                type="button"
                className={`detail-favorite-button ${
                  isFavorite ? "detail-favorite-active" : ""
                }`}
                onClick={handleToggleFavorite}
                aria-label="Sevimlilarga qo‘shish"
              >
                <Heart
                  size={20}
                  fill={isFavorite ? "currentColor" : "none"}
                />
              </button>
            </div>

            <div className="product-stock">
              <Check size={16} />
              {product.stock} {text.stock}
            </div>

            <div className="product-meta-list">
              <div>
                <span>{text.material}</span>
                <strong>{product.material[language]}</strong>
              </div>

              <div>
                <span>{text.season}</span>
                <strong>
                  {getSeasonLabel(product.season, language)}
                </strong>
              </div>

              <div>
                <span>{text.softness}</span>
                <strong>
                  {getSoftnessLabel(product.softness, language)}
                </strong>
              </div>
            </div>

            <div className="product-accordions">
              <details open>
                <summary>
                  {text.details}
                  <ChevronDown size={17} />
                </summary>

                <p>{product.description[language]}</p>
              </details>

              <details>
                <summary>
                  {text.delivery}
                  <ChevronDown size={17} />
                </summary>

                <p>{text.deliveryText}</p>
              </details>

              <details>
                <summary>
                  {text.care}
                  <ChevronDown size={17} />
                </summary>

                <p>{text.careText}</p>
              </details>
            </div>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="related-products-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOU MAY ALSO LIKE</span>
                <h2>{text.related}</h2>
              </div>

              <a href="/catalog" className="text-link">
                {text.catalog}
              </a>
            </div>

            <div className="product-grid">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  language={language}
                  isFavorite={favorites.isFavorite(
                    relatedProduct.id,
                  )}
                  onAddToCart={cart.addToCart}
                  onToggleFavorite={
                    favorites.toggleFavorite
                  }
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {showToast && (
        <div className="product-toast">
          {showToast}
        </div>
      )}
    </div>
  );
}
