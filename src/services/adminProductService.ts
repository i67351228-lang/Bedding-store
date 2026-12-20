import { products as defaultProducts } from "../data/products";
import type {
  CartItem,
  Product,
} from "../types";
import {
  recordStockChanges,
  type StockHistoryReason,
} from "./stockHistoryService";

export const ADMIN_PRODUCTS_KEY =
  "douce-nuit-admin-products";

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export function getAdminProducts(): Product[] {
  if (!canUseStorage()) {
    return defaultProducts;
  }

  try {
    const savedProducts = localStorage.getItem(
      ADMIN_PRODUCTS_KEY,
    );

    if (!savedProducts) {
      return defaultProducts;
    }

    const parsedProducts = JSON.parse(savedProducts);

    return Array.isArray(parsedProducts)
      ? (parsedProducts as Product[])
      : defaultProducts;
  } catch {
    return defaultProducts;
  }
}

export function saveAdminProducts(
  productList: Product[],
): void {
  if (!canUseStorage()) {
    return;
  }

  localStorage.setItem(
    ADMIN_PRODUCTS_KEY,
    JSON.stringify(productList),
  );
}

export function addAdminProduct(
  product: Product,
): Product[] {
  const nextProducts = [
    ...getAdminProducts(),
    product,
  ];

  saveAdminProducts(nextProducts);

  return nextProducts;
}

export function updateAdminProduct(
  product: Product,
): Product[] {
  const previousProducts = getAdminProducts();

  const nextProducts = previousProducts.map(
    (item) =>
      item.id === product.id ? product : item,
  );

  saveAdminProducts(nextProducts);

  recordStockChanges(
    previousProducts,
    nextProducts,
    "admin-update",
  );

  return nextProducts;
}

export function deleteAdminProduct(
  productId: number,
): Product[] {
  const nextProducts = getAdminProducts().filter(
    (product) => product.id !== productId,
  );

  saveAdminProducts(nextProducts);

  return nextProducts;
}

export function updateAdminProductStatus(
  productId: number,
  isActive: boolean,
): Product[] {
  const nextProducts = getAdminProducts().map(
    (product) =>
      product.id === productId
        ? {
            ...product,
            isActive,
          }
        : product,
  );

  saveAdminProducts(nextProducts);

  return nextProducts;
}

export function getNextProductId(): number {
  const productList = getAdminProducts();

  return (
    productList.reduce(
      (maxId, product) =>
        Math.max(maxId, product.id),
      0,
    ) + 1
  );
}

function getRequiredQuantities(
  cartItems: CartItem[],
): Map<number, number> {
  const requiredQuantities = new Map<
    number,
    number
  >();

  for (const item of cartItems) {
    const previousQuantity =
      requiredQuantities.get(item.productId) || 0;

    requiredQuantities.set(
      item.productId,
      previousQuantity + item.quantity,
    );
  }

  return requiredQuantities;
}

export function validateProductStock(
  cartItems: CartItem[],
): void {
  const products = getAdminProducts();
  const requiredQuantities =
    getRequiredQuantities(cartItems);

  for (const [
    productId,
    requiredQuantity,
  ] of requiredQuantities) {
    const product = products.find(
      (item) => item.id === productId,
    );

    if (!product) {
      throw new Error(
        `PRODUCT_NOT_FOUND:${productId}`,
      );
    }

    if (product.stock < requiredQuantity) {
      throw new Error(
        `INSUFFICIENT_STOCK:${productId}`,
      );
    }
  }
}

export function decreaseProductStock(
  cartItems: CartItem[],
  reason: StockHistoryReason = "order-created",
  orderId?: string,
): Product[] {
  validateProductStock(cartItems);

  const previousProducts = getAdminProducts();
  const requiredQuantities =
    getRequiredQuantities(cartItems);

  const nextProducts = previousProducts.map(
    (product) => {
      const requiredQuantity =
        requiredQuantities.get(product.id) || 0;

      if (requiredQuantity === 0) {
        return product;
      }

      return {
        ...product,
        stock:
          product.stock - requiredQuantity,
      };
    },
  );

  saveAdminProducts(nextProducts);

  recordStockChanges(
    previousProducts,
    nextProducts,
    reason,
    orderId,
  );

  return nextProducts;
}

export function increaseProductStock(
  cartItems: CartItem[],
  reason: StockHistoryReason = "order-cancelled",
  orderId?: string,
): Product[] {
  const previousProducts = getAdminProducts();
  const requiredQuantities =
    getRequiredQuantities(cartItems);

  const nextProducts = previousProducts.map(
    (product) => {
      const returnedQuantity =
        requiredQuantities.get(product.id) || 0;

      if (returnedQuantity === 0) {
        return product;
      }

      return {
        ...product,
        stock:
          product.stock + returnedQuantity,
      };
    },
  );

  saveAdminProducts(nextProducts);

  recordStockChanges(
    previousProducts,
    nextProducts,
    reason,
    orderId,
  );

  return nextProducts;
}
