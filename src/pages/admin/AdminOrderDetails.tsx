import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Phone,
  Truck,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  getOrderById as getLocalOrderById,
  updateOrderStatus as updateLocalOrderStatus,
} from "../../services/ordersService";
import { supabaseOrdersService } from "../../services/supabaseOrdersService";
import type { OrderWithTotals } from "../../services/supabaseOrdersService";
import { supabaseProductService } from "../../services/supabaseProductService";
import { productService } from "../../services/productService";
import { formatPrice } from "../../lib/formatPrice";
import type { Language, Order, OrderStatus, Product } from "../../types";

type AdminOrderDetailsProps = {
  language: Language;
  orderId: string;
};

const pageText = {
  uz: {
    back: "Buyurtmalarga qaytish",
    eyebrow: "PASTEL OPTOM • BUYURTMA",
    title: "Buyurtma tafsilotlari",
    loading: "Buyurtma yuklanmoqda...",
    notFound: "Buyurtma topilmadi",
    error: "Buyurtmani yuklashda xatolik yuz berdi",
    retry: "Qayta urinish",
    customer: "Mijoz ma’lumotlari",
    name: "Ism",
    phone: "Telefon",
    email: "Email",
    address: "Manzil",
    city: "Shahar / hudud",
    comment: "Izoh",
    products: "Mahsulotlar",
    product: "Mahsulot",
    quantity: "Miqdor",
    options: "Tanlovlar",
    subtotal: "Mahsulotlar summasi",
    discount: "Chegirma",
    delivery: "Yetkazib berish",
    total: "Jami",
    deliveryInfo: "Yetkazib berish va to‘lov",
    method: "Yetkazib berish usuli",
    courier: "Kuryer",
    pickup: "Olib ketish",
    zone: "Hudud",
    tashkent: "Toshkent",
    regions: "Viloyatlar",
    deliveryPrice: "Yetkazib berish narxi",
    payment: "To‘lov usuli",
    cash: "Naqd pul",
    card: "Karta",
    orderDate: "Buyurtma sanasi",
    status: "Buyurtma holati",
    updated: "Holat yangilandi",
    updateError: "Holatni yangilashda xatolik yuz berdi",
    new: "Yangi",
    confirmed: "Qabul qilindi",
    preparing: "Tayyorlanmoqda",
    delivering: "Yetkazilmoqda",
    delivered: "Yetkazildi",
    cancelled: "Bekor qilingan",
    noItems: "Mahsulotlar ro‘yxati bo‘sh",
    unknownProduct: "Mahsulot ma’lumoti topilmadi",
    free: "Bepul",
  },
  ru: {
    back: "Назад к заказам",
    eyebrow: "PASTEL OPTOM • ЗАКАЗ",
    title: "Детали заказа",
    loading: "Загрузка заказа...",
    notFound: "Заказ не найден",
    error: "Ошибка загрузки заказа",
    retry: "Повторить",
    customer: "Данные клиента",
    name: "Имя",
    phone: "Телефон",
    email: "Email",
    address: "Адрес",
    city: "Город / регион",
    comment: "Комментарий",
    products: "Товары",
    product: "Товар",
    quantity: "Количество",
    options: "Выбор",
    subtotal: "Сумма товаров",
    discount: "Скидка",
    delivery: "Доставка",
    total: "Итого",
    deliveryInfo: "Доставка и оплата",
    method: "Способ доставки",
    courier: "Курьер",
    pickup: "Самовывоз",
    zone: "Регион",
    tashkent: "Ташкент",
    regions: "Регионы",
    deliveryPrice: "Стоимость доставки",
    payment: "Способ оплаты",
    cash: "Наличные",
    card: "Карта",
    orderDate: "Дата заказа",
    status: "Статус заказа",
    updated: "Статус обновлён",
    updateError: "Ошибка обновления статуса",
    new: "Новый",
    confirmed: "Принят",
    preparing: "Готовится",
    delivering: "Доставляется",
    delivered: "Доставлен",
    cancelled: "Отменён",
    noItems: "Список товаров пуст",
    unknownProduct: "Данные товара не найдены",
    free: "Бесплатно",
  },
  en: {
    back: "Back to orders",
    eyebrow: "PASTEL OPTOM • ORDER",
    title: "Order details",
    loading: "Loading order...",
    notFound: "Order not found",
    error: "Could not load the order",
    retry: "Try again",
    customer: "Customer information",
    name: "Name",
    phone: "Phone",
    email: "Email",
    address: "Address",
    city: "City / region",
    comment: "Comment",
    products: "Products",
    product: "Product",
    quantity: "Quantity",
    options: "Options",
    subtotal: "Items subtotal",
    discount: "Discount",
    delivery: "Delivery",
    total: "Total",
    deliveryInfo: "Delivery and payment",
    method: "Delivery method",
    courier: "Courier",
    pickup: "Pickup",
    zone: "Zone",
    tashkent: "Tashkent",
    regions: "Regions",
    deliveryPrice: "Delivery price",
    payment: "Payment method",
    cash: "Cash",
    card: "Card",
    orderDate: "Order date",
    status: "Order status",
    updated: "Status updated",
    updateError: "Could not update the status",
    new: "New",
    confirmed: "Confirmed",
    preparing: "Preparing",
    delivering: "Delivering",
    delivered: "Delivered",
    cancelled: "Cancelled",
    noItems: "No products in this order",
    unknownProduct: "Product information unavailable",
    free: "Free",
  },
};

function getStatusLabel(status: OrderStatus, language: Language) {
  const text = pageText[language];
  return text[status];
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("uz-UZ", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDeliveryPrice(order: Order) {
  return order.deliveryPrice ?? 0;
}

export default function AdminOrderDetails({
  language,
  orderId,
}: AdminOrderDetailsProps) {
  const text = pageText[language];
  const [order, setOrder] = useState<OrderWithTotals | undefined>();
  const [products, setProducts] = useState<Record<number, Product>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");

  async function loadOrder() {
    try {
      setIsLoading(true);
      setError("");

      const remoteOrder = await supabaseOrdersService.getOrderById(orderId);
      const localOrder = remoteOrder
        ? undefined
        : getLocalOrderById(orderId);
      const resolvedOrder = remoteOrder ?? localOrder;

      setOrder(resolvedOrder);

      if (!resolvedOrder) {
        setError(text.notFound);
        setProducts({});
        return;
      }

      const productEntries = await Promise.all(
        resolvedOrder.items.map(async (item) => {
          try {
            const remoteProduct = await supabaseProductService.getById(
              item.productId,
            );

            return [item.productId, remoteProduct] as const;
          } catch {
            return [
              item.productId,
              productService.getById(item.productId),
            ] as const;
          }
        }),
      );

      setProducts(
        Object.fromEntries(
          productEntries.filter(
            (entry): entry is [number, Product] => Boolean(entry[1]),
          ),
        ),
      );
    } catch (caughtError) {
      const localOrder = getLocalOrderById(orderId);

      if (localOrder) {
        setOrder(localOrder);
        setError("");
        setProducts(
          Object.fromEntries(
            localOrder.items.flatMap((item) => {
              const product = productService.getById(item.productId);
              return product ? [[item.productId, product] as const] : [];
            }),
          ),
        );
      } else {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : text.error,
        );
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
    // orderId sahifa route’i o‘zgarganda qayta yuklanadi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  async function changeStatus(status: OrderStatus) {
    if (!order || status === order.status) return;

    try {
      setIsUpdating(true);
      setUpdateMessage("");

      let updatedOrder: Order | undefined;

      try {
        updatedOrder = await supabaseOrdersService.updateOrderStatus(
          order.id,
          status,
        );
        updateLocalOrderStatus(order.id, status);
      } catch {
        const localOrders = updateLocalOrderStatus(order.id, status);
        updatedOrder = localOrders.find((item) => item.id === order.id);
      }

      if (updatedOrder) {
        setOrder(updatedOrder);
        setUpdateMessage(text.updated);
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : text.updateError,
      );
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return (
      <div className="admin-empty-orders">
        <Loader2 className="animate-spin" size={28} />
        <h2>{text.loading}</h2>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="admin-order-details-page">
        <a href="/admin/orders" className="admin-back-link">
          <ArrowLeft size={16} />
          {text.back}
        </a>
        <div className="admin-empty-orders admin-form-error">
          <Package size={28} />
          <h2>{error || text.notFound}</h2>
          <button type="button" onClick={loadOrder}>
            {text.retry}
          </button>
        </div>
      </div>
    );
  }

  const deliveryPrice = getDeliveryPrice(order);
  const subtotal =
    order.subtotal !== undefined
      ? order.subtotal
      : order.totalPrice + (order.discountAmount ?? 0) - deliveryPrice;

  return (
    <div className="admin-order-details-page">
      <div className="admin-page-heading admin-order-details-heading">
        <div>
          <a href="/admin/orders" className="admin-back-link">
            <ArrowLeft size={16} />
            {text.back}
          </a>
          <span className="admin-eyebrow">{text.eyebrow}</span>
          <h1>{text.title}</h1>
          <p>#{order.id}</p>
        </div>

        <div className="admin-order-status-control">
          <label htmlFor="order-status">{text.status}</label>
          <select
            id="order-status"
            value={order.status}
            disabled={isUpdating}
            onChange={(event) =>
              changeStatus(event.target.value as OrderStatus)
            }
          >
            <option value="new">{text.new}</option>
            <option value="confirmed">{text.confirmed}</option>
            <option value="preparing">{text.preparing}</option>
            <option value="delivering">{text.delivering}</option>
            <option value="delivered">{text.delivered}</option>
            <option value="cancelled">{text.cancelled}</option>
          </select>
          {isUpdating && <Loader2 className="animate-spin" size={16} />}
          {updateMessage && (
            <span className="admin-order-updated-message">
              <CheckCircle2 size={15} />
              {updateMessage}
            </span>
          )}
        </div>
      </div>

      <div className="admin-order-details-grid">
        <section className="admin-panel-card admin-order-info-card">
          <div className="admin-card-heading">
            <UserRound size={19} />
            <h2>{text.customer}</h2>
          </div>
          <dl className="admin-detail-list">
            <div><dt>{text.name}</dt><dd>{order.customerName}</dd></div>
            <div><dt>{text.phone}</dt><dd><a href={`tel:${order.phone}`}><Phone size={14} />{order.phone}</a></dd></div>
            {order.email && <div><dt>{text.email}</dt><dd>{order.email}</dd></div>}
            {order.city && <div><dt>{text.city}</dt><dd>{order.city}</dd></div>}
            <div><dt>{text.address}</dt><dd><MapPin size={14} />{order.address}</dd></div>
            {order.comment && <div><dt>{text.comment}</dt><dd>{order.comment}</dd></div>}
          </dl>
        </section>

        <section className="admin-panel-card admin-order-info-card">
          <div className="admin-card-heading">
            <Truck size={19} />
            <h2>{text.deliveryInfo}</h2>
          </div>
          <dl className="admin-detail-list">
            <div><dt>{text.method}</dt><dd>{order.deliveryMethod === "pickup" ? text.pickup : text.courier}</dd></div>
            {order.deliveryMethod === "courier" && order.deliveryZone && (
              <div><dt>{text.zone}</dt><dd>{order.deliveryZone === "regions" ? text.regions : text.tashkent}</dd></div>
            )}
            <div><dt>{text.deliveryPrice}</dt><dd>{deliveryPrice === 0 ? text.free : formatPrice(deliveryPrice)}</dd></div>
            <div><dt>{text.payment}</dt><dd><CreditCard size={14} />{order.paymentMethod === "card" ? text.card : text.cash}</dd></div>
            <div><dt>{text.orderDate}</dt><dd>{formatDate(order.createdAt)}</dd></div>
          </dl>
        </section>
      </div>

      <section className="admin-panel-card admin-order-items-card">
        <div className="admin-card-heading">
          <Package size={19} />
          <h2>{text.products}</h2>
        </div>
        {order.items.length === 0 ? (
          <p className="admin-muted-text">{text.noItems}</p>
        ) : (
          <div className="admin-order-items-list">
            {order.items.map((item, index) => {
              const product = products[item.productId];
              const productName = product?.name[language] ?? text.unknownProduct;
              const lineTotal = product ? product.price * item.quantity : 0;
              const options = [item.selectedColor, item.selectedSize, item.bundleName]
                .filter(Boolean)
                .join(" • ");

              return (
                <div className="admin-order-item" key={item.lineId ?? `${item.productId}-${index}`}>
                  <div className="admin-order-item-image">
                    {product?.images?.[0] ? <img src={product.images[0]} alt={productName} /> : <Package size={20} />}
                  </div>
                  <div className="admin-order-item-main">
                    <strong>{productName}</strong>
                    <small>{text.product}: {item.productId}</small>
                    {options && <small>{text.options}: {options}</small>}
                  </div>
                  <div className="admin-order-item-quantity">{item.quantity} ×</div>
                  <strong className="admin-order-item-total">{lineTotal ? formatPrice(lineTotal) : "—"}</strong>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="admin-panel-card admin-order-total-card">
        <div><span>{text.subtotal}</span><strong>{subtotal !== undefined ? formatPrice(subtotal) : "—"}</strong></div>
        <div><span>{text.discount}</span><strong>{order.discountAmount ? `−${formatPrice(order.discountAmount)}` : text.free}</strong></div>
        <div><span>{text.delivery}</span><strong>{deliveryPrice === 0 ? text.free : formatPrice(deliveryPrice)}</strong></div>
        <div className="admin-order-total-row"><span>{text.total}</span><strong>{formatPrice(order.totalPrice)}</strong></div>
      </section>
    </div>
  );
}
