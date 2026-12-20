import type { Product } from "../types";

export type StockHistoryReason =
  | "order-created"
  | "order-cancelled"
  | "order-restored"
  | "admin-update";

export type StockHistoryEntry = {
  id: string;
  productId: number;
  productName: string;
  previousStock: number;
  newStock: number;
  difference: number;
  reason: StockHistoryReason;
  orderId?: string;
  createdAt: string;
};

const STOCK_HISTORY_KEY =
  "douce-nuit-stock-history";

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function createHistoryId(): string {
  return `stock-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function getStockHistory(): StockHistoryEntry[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const savedHistory = localStorage.getItem(
      STOCK_HISTORY_KEY,
    );

    if (!savedHistory) {
      return [];
    }

    const parsedHistory = JSON.parse(savedHistory);

    return Array.isArray(parsedHistory)
      ? (parsedHistory as StockHistoryEntry[])
      : [];
  } catch {
    return [];
  }
}

export function saveStockHistory(
  history: StockHistoryEntry[],
): void {
  if (!canUseStorage()) {
    return;
  }

  localStorage.setItem(
    STOCK_HISTORY_KEY,
    JSON.stringify(history),
  );
}

export function addStockHistory(
  entries: StockHistoryEntry[],
): void {
  if (entries.length === 0) {
    return;
  }

  const currentHistory = getStockHistory();

  saveStockHistory([
    ...entries,
    ...currentHistory,
  ]);
}

export function recordStockChanges(
  previousProducts: Product[],
  nextProducts: Product[],
  reason: StockHistoryReason,
  orderId?: string,
): void {
  const entries: StockHistoryEntry[] = [];

  for (const nextProduct of nextProducts) {
    const previousProduct = previousProducts.find(
      (product) => product.id === nextProduct.id,
    );

    if (!previousProduct) {
      continue;
    }

    if (previousProduct.stock === nextProduct.stock) {
      continue;
    }

    entries.push({
      id: createHistoryId(),
      productId: nextProduct.id,
      productName: nextProduct.name.uz,
      previousStock: previousProduct.stock,
      newStock: nextProduct.stock,
      difference:
        nextProduct.stock - previousProduct.stock,
      reason,
      orderId,
      createdAt: new Date().toISOString(),
    });
  }

  addStockHistory(entries);
}
