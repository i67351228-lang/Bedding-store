import {
  BarChart3,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Package,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import { useMemo } from "react";

import { formatPrice } from "../../lib/formatPrice";
import { getOrders } from "../../services/ordersService";
import type {
  Language,
  Order,
} from "../../types";

type AdminAnalyticsProps = {
  language: Language;
};

const analyticsText = {
  uz: {
    eyebrow: "DOUCE NUIT • ANALITIKA",
    title: "Statistika va analitika",
    subtitle:
      "Do‘kon faoliyati va buyurtmalar holatini kuzating",

    totalOrders: "Jami buyurtmalar",
    newOrders: "Yangi buyurtmalar",
    confirmedOrders: "Tasdiqlanganlar",
    deliveredOrders: "Yetkazilganlar",
    totalRevenue: "Umumiy savdo",
    averageOrder: "O‘rtacha buyurtma",

    lastSevenDays: "Oxirgi 7 kun",
    orderStatistics: "Buyurtmalar statistikasi",
    orderStatus: "Buyurtmalar holati",

    new: "Yangi",
    confirmed: "Qabul qilindi",
    preparing: "Tayyorlanmoqda",
    delivering: "Yetkazilmoqda",
    delivered: "Yetkazildi",
    cancelled: "Bekor qilingan",

    noData: "Hozircha statistika mavjud emas",
    orders: "buyurtma",
  },

  ru: {
    eyebrow: "DOUCE NUIT • АНАЛИТИКА",
    title: "Статистика и аналитика",
    subtitle:
      "Следите за активностью магазина и заказами",

    totalOrders: "Всего заказов",
    newOrders: "Новые заказы",
    confirmedOrders: "Подтверждённые",
    deliveredOrders: "Доставленные",
    totalRevenue: "Общая выручка",
    averageOrder: "Средний заказ",

    lastSevenDays: "Последние 7 дней",
    orderStatistics: "Статистика заказов",
    orderStatus: "Статус заказов",

    new: "Новый",
    confirmed: "Принят",
    preparing: "Готовится",
    delivering: "Доставляется",
    delivered: "Доставлен",
    cancelled: "Отменён",

    noData: "Статистика пока отсутствует",
    orders: "заказов",
  },

  en: {
    eyebrow: "DOUCE NUIT • ANALYTICS",
    title: "Statistics and analytics",
    subtitle:
      "Track store activity and order performance",

    totalOrders: "Total orders",
    newOrders: "New orders",
    confirmedOrders: "Confirmed",
    deliveredOrders: "Delivered",
    totalRevenue: "Total revenue",
    averageOrder: "Average order",

    lastSevenDays: "Last 7 days",
    orderStatistics: "Order statistics",
    orderStatus: "Order status",

    new: "New",
    confirmed: "Confirmed",
    preparing: "Preparing",
    delivering: "Delivering",
    delivered: "Delivered",
    cancelled: "Cancelled",

    noData: "No analytics data yet",
    orders: "orders",
  },
};

type StatusKey =
  | "new"
  | "confirmed"
  | "preparing"
  | "delivering"
  | "delivered"
  | "cancelled";

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");
  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getLastSevenDays() {
  const dates: Date[] = [];

  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date();

    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - index);

    dates.push(date);
  }

  return dates;
}

function getDayLabel(
  date: Date,
  language: Language,
) {
  return date.toLocaleDateString(
    language === "uz"
      ? "uz-UZ"
      : language === "ru"
        ? "ru-RU"
        : "en-US",
    {
      weekday: "short",
    },
  );
}

function getStatusLabel(
  status: StatusKey,
  language: Language,
) {
  return analyticsText[language][status];
}

export default function AdminAnalytics({
  language,
}: AdminAnalyticsProps) {
  const text = analyticsText[language];

  const orders = useMemo<Order[]>(
    () => getOrders(),
    [],
  );

  const analytics = useMemo(() => {
    const activeOrders = orders.filter(
      (order) => order.status !== "cancelled",
    );

    const totalRevenue = activeOrders.reduce(
      (total, order) =>
        total + order.totalPrice,
      0,
    );

    const statusCounts: Record<
      StatusKey,
      number
    > = {
      new: 0,
      confirmed: 0,
      preparing: 0,
      delivering: 0,
      delivered: 0,
      cancelled: 0,
    };

    orders.forEach((order) => {
      statusCounts[order.status] += 1;
    });

    const lastSevenDays = getLastSevenDays();

    const dailyOrders = lastSevenDays.map(
      (date) => {
        const dateKey = getDateKey(date);

        const count = orders.filter((order) => {
          const orderDate = new Date(
            order.createdAt,
          );

          return getDateKey(orderDate) === dateKey;
        }).length;

        return {
          date,
          count,
        };
      },
    );

    return {
      totalOrders: orders.length,
      newOrders: statusCounts.new,
      confirmedOrders: statusCounts.confirmed,
      deliveredOrders: statusCounts.delivered,
      totalRevenue,
      averageOrder:
        activeOrders.length > 0
          ? totalRevenue / activeOrders.length
          : 0,
      statusCounts,
      dailyOrders,
      maxDailyOrders: Math.max(
        ...dailyOrders.map((item) => item.count),
        1,
      ),
    };
  }, [orders]);

  const statusItems: Array<{
    key: StatusKey;
    className: string;
  }> = [
    {
      key: "new",
      className: "analytics-status-new",
    },
    {
      key: "confirmed",
      className: "analytics-status-confirmed",
    },
    {
      key: "preparing",
      className: "analytics-status-preparing",
    },
    {
      key: "delivering",
      className: "analytics-status-delivering",
    },
    {
      key: "delivered",
      className: "analytics-status-delivered",
    },
    {
      key: "cancelled",
      className: "analytics-status-cancelled",
    },
  ];

  return (
    <div className="admin-analytics-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            {text.eyebrow}
          </span>

          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="admin-empty-orders">
          <BarChart3 size={30} />
          <h2>{text.noData}</h2>
        </div>
      ) : (
        <>
          <section className="analytics-stats-grid">
            <article className="analytics-stat-card">
              <span className="analytics-stat-icon">
                <ShoppingBag size={19} />
              </span>

              <div>
                <p>{text.totalOrders}</p>
                <strong>
                  {analytics.totalOrders}
                </strong>
              </div>
            </article>

            <article className="analytics-stat-card">
              <span className="analytics-stat-icon analytics-icon-gold">
                <Clock3 size={19} />
              </span>

              <div>
                <p>{text.newOrders}</p>
                <strong>
                  {analytics.newOrders}
                </strong>
              </div>
            </article>

            <article className="analytics-stat-card">
              <span className="analytics-stat-icon analytics-icon-green">
                <CheckCircle2 size={19} />
              </span>

              <div>
                <p>{text.confirmedOrders}</p>
                <strong>
                  {analytics.confirmedOrders}
                </strong>
              </div>
            </article>

            <article className="analytics-stat-card">
              <span className="analytics-stat-icon analytics-icon-blue">
                <Truck size={19} />
              </span>

              <div>
                <p>{text.deliveredOrders}</p>
                <strong>
                  {analytics.deliveredOrders}
                </strong>
              </div>
            </article>

            <article className="analytics-stat-card analytics-revenue-card">
              <span className="analytics-stat-icon analytics-icon-purple">
                <CircleDollarSign size={19} />
              </span>

              <div>
                <p>{text.totalRevenue}</p>
                <strong>
                  {formatPrice(
                    analytics.totalRevenue,
                  )}
                </strong>
              </div>
            </article>

            <article className="analytics-stat-card">
              <span className="analytics-stat-icon analytics-icon-brown">
                <Users size={19} />
              </span>

              <div>
                <p>{text.averageOrder}</p>
                <strong>
                  {formatPrice(
                    analytics.averageOrder,
                  )}
                </strong>
              </div>
            </article>
          </section>

          <section className="analytics-main-grid">
            <article className="admin-panel-card analytics-chart-card">
              <div className="analytics-card-heading">
                <div>
                  <span className="admin-eyebrow">
                    {text.orderStatistics}
                  </span>

                  <h2>{text.lastSevenDays}</h2>
                </div>

                <BarChart3 size={22} />
              </div>

              <div className="analytics-chart">
                {analytics.dailyOrders.map(
                  (item) => {
                    const height =
                      item.count === 0
                        ? 4
                        : Math.max(
                            14,
                            (item.count /
                              analytics.maxDailyOrders) *
                              100,
                          );

                    return (
                      <div
                        className="analytics-chart-column"
                        key={getDateKey(item.date)}
                      >
                        <span className="analytics-chart-value">
                          {item.count}
                        </span>

                        <div className="analytics-chart-bar-area">
                          <div
                            className="analytics-chart-bar"
                            style={{
                              height: `${height}%`,
                            }}
                          />
                        </div>

                        <span className="analytics-chart-label">
                          {getDayLabel(
                            item.date,
                            language,
                          )}
                        </span>
                      </div>
                    );
                  },
                )}
              </div>
            </article>

            <article className="admin-panel-card analytics-status-card">
              <div className="analytics-card-heading">
                <div>
                  <span className="admin-eyebrow">
                    {text.orderStatus}
                  </span>

                  <h2>{text.totalOrders}</h2>
                </div>

                <Package size={22} />
              </div>

              <div className="analytics-status-list">
                {statusItems.map((item) => {
                  const count =
                    analytics.statusCounts[item.key];

                  const percentage =
                    analytics.totalOrders > 0
                      ? Math.round(
                          (count /
                            analytics.totalOrders) *
                            100,
                        )
                      : 0;

                  return (
                    <div
                      className="analytics-status-row"
                      key={item.key}
                    >
                      <div className="analytics-status-row-top">
                        <span>
                          {getStatusLabel(
                            item.key,
                            language,
                          )}
                        </span>

                        <strong>
                          {count} {text.orders}
                        </strong>
                      </div>

                      <div className="analytics-progress-track">
                        <div
                          className={`analytics-progress-bar ${item.className}`}
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
