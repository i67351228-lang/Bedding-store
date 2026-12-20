import { getOrders } from "./ordersService";
import type { Order } from "../types";

export type Customer = {
  key: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
  orders: Order[];
};

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

function splitAddress(address: string): {
  city: string;
  address: string;
} {
  const [city, ...rest] = address.split(",");

  return {
    city: city?.trim() || "—",
    address: rest.join(",").trim() || address,
  };
}

export function getCustomers(): Customer[] {
  const orders = getOrders();
  const grouped = new Map<string, Customer>();

  orders.forEach((order) => {
    const phoneKey = normalizePhone(order.phone);

    const key =
      phoneKey ||
      order.email?.toLowerCase() ||
      order.customerName.toLowerCase().trim();

    const address = splitAddress(order.address);
    const existingCustomer = grouped.get(key);

    if (!existingCustomer) {
      grouped.set(key, {
        key,
        customerName: order.customerName,
        phone: order.phone,
        email: order.email,
        address: address.address,
        city: order.city || address.city,
        orderCount: 1,
        totalSpent: order.totalPrice,
        lastOrderAt: order.createdAt,
        orders: [order],
      });

      return;
    }

    existingCustomer.orderCount += 1;
    existingCustomer.totalSpent += order.totalPrice;
    existingCustomer.orders.push(order);

    const currentOrderTime = new Date(
      order.createdAt,
    ).getTime();

    const existingOrderTime = new Date(
      existingCustomer.lastOrderAt,
    ).getTime();

    if (currentOrderTime > existingOrderTime) {
      existingCustomer.lastOrderAt =
        order.createdAt;

      existingCustomer.customerName =
        order.customerName;

      existingCustomer.phone = order.phone;

      existingCustomer.email =
        order.email || existingCustomer.email;

      existingCustomer.address = address.address;

      existingCustomer.city =
        order.city || address.city;
    }
  });

  return Array.from(grouped.values()).sort(
    (firstCustomer, secondCustomer) =>
      new Date(
        secondCustomer.lastOrderAt,
      ).getTime() -
      new Date(
        firstCustomer.lastOrderAt,
      ).getTime(),
  );
}
