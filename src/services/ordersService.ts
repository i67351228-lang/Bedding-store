import type {
  CartItem,
  Order,
  OrderStatus,
} from "../types";

import {
  decreaseProductStock,
  increaseProductStock,
  validateProductStock,
} from "./adminProductService";

const ORDERS_KEY = "douce-nuit-orders";

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function isProductNotFoundError(
  error: unknown,
): boolean {
  return (
    error instanceof Error &&
    error.message.startsWith("PRODUCT_NOT_FOUND:")
  );
}

function safeValidateProductStock(
  items: CartItem[],
): void {
  try {
    validateProductStock(items);
  } catch (error) {
    if (!isProductNotFoundError(error)) {
      throw error;
    }
  }
}

function safeDecreaseProductStock(
  items: CartItem[],
  reason: string,
  orderId: string,
): void {
  try {
    decreaseProductStock(items, reason, orderId);
  } catch (error) {
    if (!isProductNotFoundError(error)) {
      throw error;
    }
  }
}

function safeIncreaseProductStock(
  items: CartItem[],
  reason: string,
  orderId: string,
): void {
  try {
    increaseProductStock(items, reason, orderId);
  } catch (error) {
    if (!isProductNotFoundError(error)) {
      throw error;
    }
  }
}

export function getOrders(): Order[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const savedOrders =
      localStorage.getItem(ORDERS_KEY);

    if (!savedOrders) {
      return [];
    }

    const parsedOrders = JSON.parse(savedOrders);

    if (!Array.isArray(parsedOrders)) {
      return [];
    }

    return parsedOrders as Order[];
  } catch {
    return [];
  }
}

export function saveOrders(
  orders: Order[],
): void {
  if (!canUseStorage()) {
    return;
  }

  localStorage.setItem(
    ORDERS_KEY,
    JSON.stringify(orders),
  );
}

export function validateOrderStock(
  items: CartItem[],
): void {
  safeValidateProductStock(items);
}

export function createOrder(
  order: Order,
): Order {
  /*
   * Eski localStorage mahsulotlari uchun stock kamayadi.
   * Supabase’dagi mahsulot localStorage’da bo‘lmasa,
   * buyurtma PRODUCT_NOT_FOUND sababli to‘xtamaydi.
   */
  safeDecreaseProductStock(
    order.items,
    "order-created",
    order.id,
  );

  const currentOrders = getOrders();

  const nextOrders = [
    order,
    ...currentOrders,
  ];

  saveOrders(nextOrders);

  return order;
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Order[] {
  const currentOrders = getOrders();

  const currentOrder = currentOrders.find(
    (order) => order.id === orderId,
  );

  if (!currentOrder) {
    return currentOrders;
  }

  const oldStatus = currentOrder.status;

  if (
    oldStatus !== "cancelled" &&
    status === "cancelled"
  ) {
    safeIncreaseProductStock(
      currentOrder.items,
      "order-cancelled",
      currentOrder.id,
    );
  }

  if (
    oldStatus === "cancelled" &&
    status !== "cancelled"
  ) {
    safeValidateProductStock(currentOrder.items);
    safeDecreaseProductStock(
      currentOrder.items,
      "order-restored",
      currentOrder.id,
    );
  }

  const nextOrders = currentOrders.map(
    (order) => {
      if (order.id !== orderId) {
        return order;
      }

      const now = new Date().toISOString();

      return {
        ...order,
        status,

        courierAssignedAt:
          status === "delivering"
            ? order.courierAssignedAt || now
            : order.courierAssignedAt,

        deliveredAt:
          status === "delivered"
            ? order.deliveredAt || now
            : order.deliveredAt,
      };
    },
  );

  saveOrders(nextOrders);

  return nextOrders;
}

export function updateOrderDelivery(
  orderId: string,
  delivery: {
    deliveryMethod: Order["deliveryMethod"];
    deliveryZone?: Order["deliveryZone"];
    deliveryPrice?: number;
  },
): Order[] {
  const currentOrders = getOrders();

  const nextOrders = currentOrders.map(
    (order) =>
      order.id === orderId
        ? {
            ...order,
            ...delivery,
          }
        : order,
  );

  saveOrders(nextOrders);

  return nextOrders;
}

export function getOrderById(
  orderId: string,
): Order | undefined {
  return getOrders().find(
    (order) => order.id === orderId,
  );
}
