import type {
  DeliveryMethod,
  DeliveryZone,
} from "../types";

export const DELIVERY_PRICES = {
  tashkent: 25000,
  regions: 45000,
  pickup: 0,
} as const;

export const FREE_DELIVERY_LIMIT = 500000;

export function calculateDeliveryPrice(
  subtotal: number,
  method: DeliveryMethod,
  zone: DeliveryZone,
): number {
  if (method === "pickup") {
    return DELIVERY_PRICES.pickup;
  }

  if (subtotal >= FREE_DELIVERY_LIMIT) {
    return 0;
  }

  return DELIVERY_PRICES[zone];
}
