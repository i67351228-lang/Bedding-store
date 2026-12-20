import {
  Check,
  Package,
  Phone,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  getOrders,
  updateOrderStatus as updateLocalOrderStatus,
} from "../../services/ordersService";
import { supabaseOrdersService } from "../../services/supabaseOrdersService";
import { formatPrice } from "../../lib/formatPrice";
import type {
  Language,
  Order,
  OrderStatus,
} from "../../types";

type AdminOrdersProps = {
  language: Language;
};

const orderText = {
  uz: {
    title: "Buyurtmalar",
    subtitle: "Mijozlar buyurtmalarini boshqaring",
    order: "Buyurtma",
    customer: "Mijoz",
    phone: "Telefon",
    delivery: "Yetkazib berish",
    total: "Jami",
    date: "Sana",
    status: "Holat",
    action: "Amal",
    empty: "Hozircha buyurtmalar yo‘q",
    new: "Yangi",
    confirmed: "Qabul qilindi",
    preparing: "Tayyorlanmoqda",
    delivering: "Yetkazilmoqda",
    delivered: "Yetkazildi",
    cancelled: "Bekor qilingan",
    accept: "Buyurtmani qabul qilish",
    accepted: "Qabul qilingan",
    cancel: "Bekor qilish",
  },

  ru: {
    title: "Заказы",
    subtitle: "Управляйте заказами клиентов",
    order: "Заказ",
    customer: "Клиент",
    phone: "Телефон",
    delivery: "Доставка",
    total: "Итого",
    date: "Дата",
    status: "Статус",
    action: "Действие",
    empty: "Заказов пока нет",
    new: "Новый",
    confirmed: "Принят",
    preparing: "Готовится",
    delivering: "Доставляется",
    delivered: "Доставлен",
    cancelled: "Отменён",
    accept: "Принять заказ",
    accepted: "Принят",
    cancel: "Отменить",
  },

  en: {
    title: "Orders",
    subtitle: "Manage customer orders",
    order: "Order",
    customer: "Customer",
    phone: "Phone",
    delivery: "Delivery",
    total: "Total",
    date: "Date",
    status: "Status",
    action: "Action",
    empty: "No orders yet",
    new: "New",
    confirmed: "Accepted",
    preparing: "Preparing",
    delivering: "Delivering",
    delivered: "Delivered",
    cancelled: "Cancelled",
    accept: "Accept order",
    accepted: "Accepted",
    cancel: "Cancel",
  },
};

function getStatusLabel(
  status: OrderStatus,
  language: Language,
) {
  const text = orderText[language];

  const labels: Record<OrderStatus, string> = {
    new: text.new,
    confirmed: text.confirmed,
    preparing: text.preparing,
    delivering: text.delivering,
    delivered: text.delivered,
    cancelled: text.cancelled,
  };

  return labels[status];
}

function formatOrderDate(date: string) {
  return new Date(date).toLocaleDateString(
    "uz-UZ",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    },
  );
}

export default function AdminOrders({
  language,
}: AdminOrdersProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] =
    useState<string | null>(null);

  const text = orderText[language];

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      try {
        setIsLoading(true);
        setError("");

        const [supabaseOrders, localOrders] =
          await Promise.all([
            supabaseOrdersService.getOrders(),
            Promise.resolve(getOrders()),
          ]);

        const mergedOrders = [
          ...supabaseOrders,
          ...localOrders.filter(
            (localOrder) =>
              !supabaseOrders.some(
                (remoteOrder) =>
                  remoteOrder.id === localOrder.id,
              ),
          ),
        ];

        if (isMounted) {
          setOrders(mergedOrders);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Buyurtmalarni yuklashda xatolik yuz berdi.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  async function changeStatus(
    orderId: string,
    status: OrderStatus,
  ) {
    try {
      setUpdatingOrderId(orderId);

      let updatedOrder: Order | undefined;
      let localAlreadyUpdated = false;

      try {
        updatedOrder =
          await supabaseOrdersService.updateOrderStatus(
            orderId,
            status,
          );
      } catch {
        // Supabase’da mavjud bo‘lmagan eski local order.
        const updatedLocalOrders = updateLocalOrderStatus(
          orderId,
          status,
        );
        updatedOrder = updatedLocalOrders.find(
          (order) => order.id === orderId,
        );
        localAlreadyUpdated = true;
      }

      // Eski admin sahifalar bilan vaqtincha moslik.
      if (!localAlreadyUpdated) {
        updateLocalOrderStatus(orderId, status);
      }

      if (updatedOrder) {
        setOrders((currentOrders) =>
          currentOrders.map((order) =>
            order.id === orderId
              ? updatedOrder as Order
              : order,
          ),
        );
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Buyurtma statusini yangilashda xatolik yuz berdi.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  return (
    <div className="admin-orders-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            DOUCE NUIT • ORDERS
          </span>

          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>
      </div>

      {error ? (
        <div className="admin-empty-orders admin-form-error">
          <Package size={28} />
          <h2>{error}</h2>
        </div>
      ) : isLoading ? (
        <div className="admin-empty-orders">
          <Package size={28} />
          <h2>Yuklanmoqda...</h2>
        </div>
      ) : orders.length === 0 ? (
        <div className="admin-empty-orders">
          <Package size={28} />

          <h2>{text.empty}</h2>
        </div>
      ) : (
        <section className="admin-panel-card">
          <div className="admin-table-wrapper">
            <table className="admin-table admin-orders-table">
              <thead>
                <tr>
                  <th>{text.order}</th>
                  <th>{text.customer}</th>
                  <th>{text.phone}</th>
                  <th>{text.delivery}</th>
                  <th>{text.total}</th>
                  <th>{text.date}</th>
                  <th>{text.status}</th>
                  <th>{text.action}</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <a
                        href={`/admin/orders/${encodeURIComponent(
                          order.id,
                        )}`}
                        className="admin-order-id-link"
                      >
                        <strong>{order.id}</strong>
                      </a>
                    </td>

                    <td>{order.customerName}</td>

                    <td>
                      <a
                        href={`tel:${order.phone}`}
                        className="admin-phone-link"
                      >
                        <Phone size={14} />
                        {order.phone}
                      </a>
                    </td>

                    <td>
                      <div className="admin-delivery-cell">
                        <strong>
                          {order.deliveryMethod === "pickup"
                            ? "Olib ketish"
                            : "Kuryer"}
                        </strong>

                        {order.deliveryMethod ===
                          "courier" && (
                          <small>
                            {order.deliveryZone ===
                            "regions"
                              ? "Viloyatlar"
                              : "Toshkent"}
                          </small>
                        )}

                        <small>
                          {order.deliveryPrice ===
                            undefined ||
                          order.deliveryPrice === 0
                            ? "Bepul"
                            : formatPrice(
                                order.deliveryPrice,
                              )}
                        </small>
                      </div>
                    </td>

                    <td>
                      {formatPrice(order.totalPrice)}
                    </td>

                    <td>
                      {formatOrderDate(order.createdAt)}
                    </td>

                    <td>
                      <select
                        className={`admin-order-status-select admin-order-status-${order.status}`}
                        value={order.status}
                        disabled={updatingOrderId === order.id}
                        onChange={(event) =>
                          changeStatus(
                            order.id,
                            event.target.value as OrderStatus,
                          )
                        }
                      >
                        <option value="new">
                          {text.new}
                        </option>

                        <option value="confirmed">
                          {text.confirmed}
                        </option>

                        <option value="preparing">
                          {text.preparing}
                        </option>

                        <option value="delivering">
                          {text.delivering}
                        </option>

                        <option value="delivered">
                          {text.delivered}
                        </option>

                        <option value="cancelled">
                          {text.cancelled}
                        </option>
                      </select>
                    </td>

                    <td>
                      <div className="admin-order-actions">
                        {order.status === "new" && (
                          <button
                            type="button"
                            className="admin-accept-order-button"
                            onClick={() =>
                              changeStatus(
                                order.id,
                                "confirmed",
                              )
                            }
                          >
                            <Check size={14} />
                            {text.accept}
                          </button>
                        )}

                        {order.status === "confirmed" && (
                          <span className="admin-accepted-label">
                            <Check size={14} />
                            {text.accepted}
                          </span>
                        )}

                        {order.status !== "cancelled" &&
                          order.status !== "delivered" && (
                            <button
                              type="button"
                              className="admin-cancel-order-button"
                              onClick={() =>
                                changeStatus(
                                  order.id,
                                  "cancelled",
                                )
                              }
                            >
                              <X size={14} />
                              {text.cancel}
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
