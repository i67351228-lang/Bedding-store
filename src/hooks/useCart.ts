import { useMemo, useState } from "react";

import type {
  CartItem,
  Product,
} from "../types";

import {
  getCartItems,
  saveCartItems,
} from "../services/storageService";

type AddToCartOptions = {
  bundleId?: string;
  bundleName?: string;
};

function createLineId(): string {
  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

function normalizeItems(
  items: CartItem[],
): CartItem[] {
  return items.map((item, index) => ({
    ...item,
    lineId:
      item.lineId ??
      `legacy-${item.productId}-${index}-${Date.now()}`,
  }));
}

function areSameCartLine(
  first: CartItem,
  second: CartItem,
): boolean {
  return (
    first.productId === second.productId &&
    first.selectedColor === second.selectedColor &&
    first.selectedSize === second.selectedSize &&
    first.bundleId === second.bundleId &&
    first.bundleName === second.bundleName
  );
}

function getStoredProductStock(
  productId: number,
): number {
  // Eski localStorage mahsulotlari uchun fallback.
  // Supabase mahsulotlari addToCart() ichida product.stock orqali tekshiriladi.
  try {
    const raw = localStorage.getItem(
      "douce-nuit-admin-products",
    );

    if (!raw) {
      return Number.POSITIVE_INFINITY;
    }

    const products = JSON.parse(raw) as Product[];
    const product = products.find(
      (item) => item.id === productId,
    );

    return product?.stock ?? Number.POSITIVE_INFINITY;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(
    () => normalizeItems(getCartItems()),
  );

  function updateItems(
    nextItems: CartItem[],
  ): void {
    setItems(nextItems);
    saveCartItems(nextItems);
  }

  function addToCart(
    product: Product,
    selectedColor?: string,
    selectedSize?: string,
    options?: AddToCartOptions,
  ): void {
    const productStock = Math.max(
      Number(product.stock) || 0,
      0,
    );

    if (productStock <= 0) {
      return;
    }

    const newItem: CartItem = {
      lineId: createLineId(),
      productId: product.id,
      quantity: 1,
      selectedColor,
      selectedSize,
      bundleId: options?.bundleId,
      bundleName: options?.bundleName,
    };

    setItems((currentItems) => {
      const existingItemIndex = currentItems.findIndex(
        (item) => areSameCartLine(item, newItem),
      );

      let nextItems: CartItem[];

      if (existingItemIndex !== -1) {
        const existingItem =
          currentItems[existingItemIndex];

        if (existingItem.quantity >= productStock) {
          return currentItems;
        }

        nextItems = currentItems.map((item, index) =>
          index === existingItemIndex
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + 1,
                  productStock,
                ),
              }
            : item,
        );
      } else {
        nextItems = [...currentItems, newItem];
      }

      saveCartItems(nextItems);
      return nextItems;
    });
  }

  function addItemsToCart(
    newItems: CartItem[],
  ): void {
    const nextItems = [...items];

    for (const item of newItems) {
      const productStock = getStoredProductStock(
        item.productId,
      );

      if (productStock <= 0) {
        continue;
      }

      const preparedItem: CartItem = {
        ...item,
        lineId:
          item.lineId ?? createLineId(),
      };

      const existingItemIndex =
        nextItems.findIndex((currentItem) =>
          areSameCartLine(
            currentItem,
            preparedItem,
          ),
        );

      if (existingItemIndex !== -1) {
        const existingItem =
          nextItems[existingItemIndex];

        const nextQuantity = Math.min(
          existingItem.quantity +
            preparedItem.quantity,
          productStock,
        );

        nextItems[existingItemIndex] = {
          ...existingItem,
          quantity: nextQuantity,
        };
      } else {
        nextItems.push({
          ...preparedItem,
          quantity: Math.min(
            preparedItem.quantity,
            productStock,
          ),
        });
      }
    }

    updateItems(nextItems);
  }

  function removeFromCart(
    lineId: string,
  ): void {
    updateItems(
      items.filter(
        (item) => item.lineId !== lineId,
      ),
    );
  }

  function updateQuantity(
    lineId: string,
    quantity: number,
  ): void {
    if (quantity <= 0) {
      removeFromCart(lineId);
      return;
    }

    const currentItem = items.find(
      (item) => item.lineId === lineId,
    );

    if (!currentItem) {
      return;
    }

    const productStock = getStoredProductStock(
      currentItem.productId,
    );

    const safeQuantity = Math.min(
      quantity,
      productStock,
    );

    if (safeQuantity <= 0) {
      removeFromCart(lineId);
      return;
    }

    updateItems(
      items.map((item) =>
        item.lineId === lineId
          ? {
              ...item,
              quantity: safeQuantity,
            }
          : item,
      ),
    );
  }

  function clearCart(): void {
    updateItems([]);
  }

  const itemCount = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + item.quantity,
        0,
      ),
    [items],
  );

  return {
    items,
    itemCount,
    addToCart,
    addItemsToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };
}
