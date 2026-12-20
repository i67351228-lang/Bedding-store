import { useMemo, useState } from "react";
import {
  Check,
  Heart,
  ShoppingBag,
  Sparkles,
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

const previewText = {
  uz: {
    eyebrow: "DOUCE NUIT • ROOM PREVIEW",
    title: "Mahsulotni xonada ko‘rib ko‘ring",
    description:
      "Mahsulotni tanlang va turli ranglarda yotoqxonangizda qanday ko‘rinishini ko‘ring.",
    chooseProduct: "Mahsulotni tanlang",
    chooseColor: "Rangni tanlang",
    preview: "Xonadagi ko‘rinish",
    addToCart: "Savatga qo‘shish",
    added: "Savatga qo‘shildi",
    favorite: "Sevimlilarga qo‘shish",
    selected: "Tanlangan",
    material: "Material",
    softness: "Yumshoqlik",
    season: "Fasl",
    soft: "Yumshoq",
    medium: "O‘rtacha",
    firm: "Qattiq",
    summer: "Yozgi",
    winter: "Qishki",
    allSeason: "Barcha fasllar",
  },

  ru: {
    eyebrow: "DOUCE NUIT • ROOM PREVIEW",
    title: "Посмотрите товар в интерьере",
    description:
      "Выберите товар и посмотрите, как он будет выглядеть в спальне в разных цветах.",
    chooseProduct: "Выберите товар",
    chooseColor: "Выберите цвет",
    preview: "В интерьере",
    addToCart: "Добавить в корзину",
    added: "Добавлено в корзину",
    favorite: "Добавить в избранное",
    selected: "Выбрано",
    material: "Материал",
    softness: "Мягкость",
    season: "Сезон",
    soft: "Мягкий",
    medium: "Средний",
    firm: "Плотный",
    summer: "Летний",
    winter: "Зимний",
    allSeason: "Все сезоны",
  },

  en: {
    eyebrow: "DOUCE NUIT • ROOM PREVIEW",
    title: "See the product in your room",
    description:
      "Choose a product and preview how it looks in your bedroom in different colors.",
    chooseProduct: "Choose a product",
    chooseColor: "Choose a color",
    preview: "Room preview",
    addToCart: "Add to cart",
    added: "Added to cart",
    favorite: "Add to favorites",
    selected: "Selected",
    material: "Material",
    softness: "Softness",
    season: "Season",
    soft: "Soft",
    medium: "Medium",
    firm: "Firm",
    summer: "Summer",
    winter: "Winter",
    allSeason: "All seasons",
  },
};

const colorStyles: Record<string, string> = {
  Oq: "#f7f4ed",
  Bej: "#d5c1a8",
  Krem: "#e9ddca",
  Jigarrang: "#8b6f59",
  "Och pushti": "#e8c4c1",
  "Och ko‘k": "#b9ced5",
  "Sut rang": "#eee8dc",
};

function getSoftness(
  softness: Product["softness"],
  language: Language,
) {
  const text = previewText[language];

  if (softness === "soft") return text.soft;
  if (softness === "firm") return text.firm;

  return text.medium;
}

function getSeason(
  season: Product["season"],
  language: Language,
) {
  const text = previewText[language];

  if (season === "summer") return text.summer;
  if (season === "winter") return text.winter;

  return text.allSeason;
}

export default function RoomPreview() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const [selectedProductId, setSelectedProductId] =
    useState(products[0]?.id ?? 1);

  const [selectedColor, setSelectedColor] = useState("");

  const [toast, setToast] = useState("");

  const cart = useCart();
  const favorites = useFavorites();

  const text = previewText[language];

  const previewProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.isActive &&
          ["pillows", "duvets", "sets", "blankets"].includes(
            product.category,
          ),
      ),
    [],
  );

  const selectedProduct =
    previewProducts.find(
      (product) => product.id === selectedProductId,
    ) ?? previewProducts[0];

  const currentColor =
    selectedColor || selectedProduct?.colors[0] || "Oq";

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

  function handleProductChange(product: Product) {
    setSelectedProductId(product.id);
    setSelectedColor(product.colors[0] || "");
  }

  function handleAddToCart() {
    if (!selectedProduct) return;

    cart.addToCart(selectedProduct, currentColor);
    showToast(text.added);
  }

  function handleToggleFavorite() {
    if (!selectedProduct) return;

    favorites.toggleFavorite(selectedProduct);
  }

  if (!selectedProduct) {
    return null;
  }

  const isFavorite = favorites.isFavorite(selectedProduct.id);

  return (
    <div className="store-page">
      <Header
        language={language}
        cartCount={cart.itemCount}
        favoriteCount={favorites.favoriteIds.length}
        onLanguageChange={handleLanguageChange}
      />

      <main>
        <section className="room-preview-intro">
          <span className="eyebrow">{text.eyebrow}</span>

          <h1>{text.title}</h1>

          <p>{text.description}</p>
        </section>

        <section className="room-preview-layout">
          <div className="room-preview-scene">
            <div className="scene-label">
              <Sparkles size={15} />
              {text.preview}
            </div>

            <div className="scene-room">
              <div className="scene-wall" />

              <div className="scene-window">
                <span />
                <span />
              </div>

              <div className="scene-picture">
                <span />
              </div>

              <div className="scene-bed">
                <div className="scene-headboard" />

                <div
                  className="scene-duvet"
                  style={{
                    backgroundColor:
                      colorStyles[currentColor] || "#e9ddca",
                  }}
                />

                <div
                  className="scene-pillow scene-pillow-left"
                  style={{
                    backgroundColor:
                      colorStyles[currentColor] || "#f7f4ed",
                  }}
                />

                <div
                  className="scene-pillow scene-pillow-right"
                  style={{
                    backgroundColor:
                      colorStyles[currentColor] || "#f7f4ed",
                  }}
                />

                <div className="scene-blanket" />
              </div>

              <div className="scene-bedside scene-bedside-left">
                <span className="scene-lamp" />
                <span className="scene-table" />
              </div>

              <div className="scene-bedside scene-bedside-right">
                <span className="scene-lamp" />
                <span className="scene-table" />
              </div>

              <div className="scene-rug" />
              <div className="scene-plant">
                <span className="plant-stem" />
                <span className="plant-leaf leaf-one" />
                <span className="plant-leaf leaf-two" />
                <span className="plant-leaf leaf-three" />
              </div>
            </div>

            <div className="scene-product-label">
              <span>{text.selected}</span>
              <strong>{selectedProduct.name[language]}</strong>
              <small>{currentColor}</small>
            </div>
          </div>

          <aside className="room-preview-controls">
            <div className="preview-control-section">
              <h2>{text.chooseProduct}</h2>

              <div className="preview-product-list">
                {previewProducts.map((product) => (
                  <button
                    type="button"
                    key={product.id}
                    className={`preview-product-option ${
                      selectedProduct.id === product.id
                        ? "preview-product-option-active"
                        : ""
                    }`}
                    onClick={() => handleProductChange(product)}
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name[language]}
                    />

                    <span>
                      <strong>{product.name[language]}</strong>
                      <small>
                        {formatPrice(product.price)}
                      </small>
                    </span>

                    {selectedProduct.id === product.id && (
                      <Check size={17} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="preview-control-section">
              <h2>{text.chooseColor}</h2>

              <div className="preview-color-list">
                {selectedProduct.colors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className={`preview-color-option ${
                      currentColor === color
                        ? "preview-color-option-active"
                        : ""
                    }`}
                    onClick={() => setSelectedColor(color)}
                  >
                    <span
                      className="preview-color-circle"
                      style={{
                        backgroundColor:
                          colorStyles[color] || "#ddd",
                      }}
                    />

                    <span>{color}</span>

                    {currentColor === color && (
                      <Check size={15} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="preview-product-info">
              <h2>{selectedProduct.name[language]}</h2>

              <div className="preview-price">
                <strong>
                  {formatPrice(selectedProduct.price)}
                </strong>

                {selectedProduct.oldPrice && (
                  <del>
                    {formatPrice(selectedProduct.oldPrice)}
                  </del>
                )}
              </div>

              <div className="preview-meta">
                <div>
                  <span>{text.material}</span>
                  <strong>
                    {selectedProduct.material[language]}
                  </strong>
                </div>

                <div>
                  <span>{text.softness}</span>
                  <strong>
                    {getSoftness(
                      selectedProduct.softness,
                      language,
                    )}
                  </strong>
                </div>

                <div>
                  <span>{text.season}</span>
                  <strong>
                    {getSeason(
                      selectedProduct.season,
                      language,
                    )}
                  </strong>
                </div>
              </div>

              <div className="preview-action-row">
                <button
                  type="button"
                  className="primary-button preview-cart-button"
                  onClick={handleAddToCart}
                >
                  <ShoppingBag size={17} />
                  {text.addToCart}
                </button>

                <button
                  type="button"
                  className={`preview-favorite-button ${
                    isFavorite
                      ? "preview-favorite-active"
                      : ""
                  }`}
                  onClick={handleToggleFavorite}
                  aria-label={text.favorite}
                >
                  <Heart
                    size={19}
                    fill={isFavorite ? "currentColor" : "none"}
                  />
                </button>
              </div>
            </div>
          </aside>
        </section>
      </main>

      {toast && <div className="product-toast">{toast}</div>}
    </div>
  );
}
