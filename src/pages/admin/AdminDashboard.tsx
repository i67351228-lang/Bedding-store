import {
  ArrowDownRight,
  ArrowUpRight,
  Box,
  ShoppingCart,
  Users,
} from "lucide-react";
import type { Language } from "../../types";

const dashboardText = {
  uz: {
    title: "Dashboard",
    subtitle: "Do‘koningizning umumiy holati",
    revenue: "Umumiy savdo",
    orders: "Buyurtmalar",
    products: "Mahsulotlar",
    customers: "Mijozlar",
    recent: "So‘nggi buyurtmalar",
    order: "Buyurtma",
    customer: "Mijoz",
    total: "Summa",
    status: "Holat",
    new: "Yangi",
    confirmed: "Tasdiqlangan",
    delivering: "Yetkazilmoqda",
  },
  ru: {
    title: "Дашборд",
    subtitle: "Общее состояние вашего магазина",
    revenue: "Общие продажи",
    orders: "Заказы",
    products: "Товары",
    customers: "Клиенты",
    recent: "Последние заказы",
    order: "Заказ",
    customer: "Клиент",
    total: "Сумма",
    status: "Статус",
    new: "Новый",
    confirmed: "Подтверждён",
    delivering: "Доставляется",
  },
  en: {
    title: "Dashboard",
    subtitle: "Overview of your store",
    revenue: "Total revenue",
    orders: "Orders",
    products: "Products",
    customers: "Customers",
    recent: "Recent orders",
    order: "Order",
    customer: "Customer",
    total: "Total",
    status: "Status",
    new: "New",
    confirmed: "Confirmed",
    delivering: "Delivering",
  },
};

type AdminDashboardProps = {
  language: Language;
};

export default function AdminDashboard({
  language,
}: AdminDashboardProps) {
  const text = dashboardText[language];

  const stats = [
    {
      title: text.revenue,
      value: "12 480 000 so‘m",
      change: "+18.4%",
      icon: ArrowUpRight,
      positive: true,
    },
    {
      title: text.orders,
      value: "128",
      change: "+12.2%",
      icon: ShoppingCart,
      positive: true,
    },
    {
      title: text.products,
      value: "24",
      change: "+4.8%",
      icon: Box,
      positive: true,
    },
    {
      title: text.customers,
      value: "356",
      change: "-2.1%",
      icon: Users,
      positive: false,
    },
  ];

  const recentOrders = [
    {
      id: "DN-441037",
      customer: "Madina Karimova",
      total: "620 000 so‘m",
      status: text.new,
    },
    {
      id: "DN-441036",
      customer: "Nilufar Aliyeva",
      total: "390 000 so‘m",
      status: text.confirmed,
    },
    {
      id: "DN-441035",
      customer: "Aziza Rahimova",
      total: "540 000 so‘m",
      status: text.delivering,
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            DOUCE NUIT • ADMIN
          </span>
          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>
      </div>

      <div className="admin-stat-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="admin-stat-card" key={stat.title}>
              <div className="admin-stat-top">
                <span>{stat.title}</span>
                <Icon size={19} />
              </div>

              <strong>{stat.value}</strong>

              <small
                className={
                  stat.positive
                    ? "admin-positive"
                    : "admin-negative"
                }
              >
                {stat.change} compared to last month
              </small>
            </article>
          );
        })}
      </div>

      <section className="admin-panel-card">
        <div className="admin-panel-heading">
          <h2>{text.recent}</h2>
          <a href="/admin/orders">Barchasi</a>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{text.order}</th>
                <th>{text.customer}</th>
                <th>{text.total}</th>
                <th>{text.status}</th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{order.total}</td>
                  <td>
                    <span className="admin-status">
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
