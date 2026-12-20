import {
  Heart,
  ShoppingBag,
  Star,
} from "lucide-react";

import { formatPrice } from "../lib/formatPrice";
import type {
  Language,
  Product,
} from "../types";

type ProductCardProps = {
  product: Product;
  language: Language;
  isFavorite?: boolean;
  onAddToCart?: (product: Product) => void;
  onToggleFavorite?: (product: Product) => void;
};

const stockText = {
  uz: {
    available: "Mavjud",
    low: "Kam qoldi",
    out: "Tugagan",
    addToCart: "Savatga qo‘shish",
    favorite: "Sevimlilarga qo‘shish",
    new: "Yangi",
  },
  ru: {
    available: "В наличии",
    low: "Мало осталось",
    out: "Закончился",
    addToCart: "Добавить в корзину",
    favorite: "Добавить в избранное",
    new: "Новинка",
  },
  en: {
    available: "In stock",
    low: "Low stock",
    out: "Out of stock",
    addToCart: "Add to cart",
    favorite: "Add to favorites",
    new: "New",
  },
};

export default function ProductCard({
  product,
  language,
  isFavorite = false,
  onAddToCart,
  onToggleFavorite,
}: ProductCardProps) {
  const productName = product.name[language];
  const labels = stockText[language];

  const discountPercentage = product.oldPrice
    ? Math.round(
        (1 - product.price / product.oldPrice) * 100,
      )
    : 0;

  const isOutOfStock = product.stock <= 0;
  const isLowStock =
    product.stock > 0 && product.stock <= 10;

  const stockLabel = isOutOfStock
    ? labels.out
    : isLowStock
      ? labels.low
      : labels.available;

  const stockClassName = isOutOfStock
    ? "product-stock-out"
    : isLowStock
      ? "product-stock-low"
      : "product-stock-available";

  return (
    <article
      className={`product-card ${
        isOutOfStock
          ? "product-card-out-of-stock"
          : ""
      }`}
    >
      <div className="product-image-wrapper">
        <a href={`/product/${product.slug}`}>
          <img
            src={product.images[0]}
            alt={productName}
            className="product-image"
          />
        </a>

        <div className="product-badges">
          {product.isNew && (
            <span className="badge badge-new">
              {labels.new}
            </span>
          )}

          {product.isSale &&
            discountPercentage > 0 && (
              <span className="badge badge-sale">
                -{discountPercentage}%
              </span>
            )}

          {isOutOfStock && (
            <span className="badge badge-out-of-stock">
              {labels.out}
            </span>
          )}
        </div>

        <button
          type="button"
          className={`favorite-button ${
            isFavorite ? "favorite-active" : ""
          }`}
          aria-label={labels.favorite}
          onClick={() =>
            onToggleFavorite?.(product)
          }
        >
          <Heart
            size={19}
            fill={
              isFavorite
                ? "currentColor"
                : "none"
            }
          />
        </button>
      </div>

      <div className="product-card-content">
        <a
          href={`/product/${product.slug}`}
          className="product-category"
        >
          {product.category}
        </a>

        <a
          href={`/product/${product.slug}`}
          className="product-name"
        >
          {productName}
        </a>

        <div className="product-rating">
          <Star size={15} fill="currentColor" />

          <span>{product.rating}</span>

          <span className="review-count">
            ({product.reviewCount})
          </span>
        </div>

        <div
          className={`product-stock-status ${stockClassName}`}
        >
          <span className="product-stock-dot" />
          <span>{stockLabel}</span>

          {!isOutOfStock && (
            <small>
              {product.stock} dona
            </small>
          )}
        </div>

        <div className="product-card-bottom">
          <div className="product-price">
            <strong>
              {formatPrice(product.price)}
            </strong>

            {product.oldPrice && (
              <del>
                {formatPrice(product.oldPrice)}
              </del>
            )}
          </div>

          <button
            type="button"
            className="add-to-cart-button"
            aria-label={labels.addToCart}
            disabled={isOutOfStock}
            onClick={() =>
              onAddToCart?.(product)
            }
          >
            <ShoppingBag size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}
