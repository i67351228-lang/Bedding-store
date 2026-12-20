import type { CartItem } from "../types";
import {
  getStorageItem,
  setStorageItem,
} from "../lib/localStorage";

const CART_KEY = "douce-nuit-cart";
const FAVORITES_KEY = "douce-nuit-favorites";
const LANGUAGE_KEY = "douce-nuit-language";

export function getCartItems(): CartItem[] {
  return getStorageItem<CartItem[]>(CART_KEY, []);
}

export function saveCartItems(items: CartItem[]): void {
  setStorageItem(CART_KEY, items);
}

export function getFavoriteIds(): number[] {
  return getStorageItem<number[]>(FAVORITES_KEY, []);
}

export function saveFavoriteIds(ids: number[]): void {
  setStorageItem(FAVORITES_KEY, ids);
}

export function getSavedLanguage(): "uz" | "ru" | "en" {
  return getStorageItem<"uz" | "ru" | "en">(
    LANGUAGE_KEY,
    "uz",
  );
}

export function saveLanguage(
  language: "uz" | "ru" | "en",
): void {
  setStorageItem(LANGUAGE_KEY, language);
}
