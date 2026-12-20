import { useState } from "react";
import type { Product } from "../types";
import {
  getFavoriteIds,
  saveFavoriteIds,
} from "../services/storageService";

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<number[]>(
    () => getFavoriteIds(),
  );

  function toggleFavorite(product: Product) {
    const exists = favoriteIds.includes(product.id);

    const nextIds = exists
      ? favoriteIds.filter((id) => id !== product.id)
      : [...favoriteIds, product.id];

    setFavoriteIds(nextIds);
    saveFavoriteIds(nextIds);
  }

  function isFavorite(productId: number): boolean {
    return favoriteIds.includes(productId);
  }

  function removeFavorite(productId: number) {
    const nextIds = favoriteIds.filter(
      (id) => id !== productId,
    );

    setFavoriteIds(nextIds);
    saveFavoriteIds(nextIds);
  }

  function clearFavorites() {
    setFavoriteIds([]);
    saveFavoriteIds([]);
  }

  return {
    favoriteIds,
    toggleFavorite,
    isFavorite,
    removeFavorite,
    clearFavorites,
  };
}
