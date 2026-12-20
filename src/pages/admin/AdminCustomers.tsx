import {
  Mail,
  Phone,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";

import { formatPrice } from "../../lib/formatPrice";
import {
  getCustomers,
  type Customer,
} from "../../services/customersService";
import type { Language } from "../../types";

type AdminCustomersProps = {
  language: Language;
};

const text = {
  uz: {
    eyebrow: "DOUCE NUIT • MIJOZLAR",
    title: "Mijozlar",
    subtitle: "Buyurtma bergan mijozlar ro‘yxati",
    search: "Mijozni qidirish...",
    customer: "Mijoz",
    phone: "Telefon",
    city: "Shahar",
    orders: "Buyurtmalar",
    total: "Jami xarid",
    lastOrder: "Oxirgi buyurtma",
    noCustomers: "Hozircha mijozlar mavjud emas",
    noResults: "Qidiruv bo‘yicha mijoz topilmadi",
    customersCount: "mijoz",
    orderCount: "buyurtma",
    noEmail: "Email ko‘rsatilmagan",
  },
  ru: {
    eyebrow: "DOUCE NUIT • КЛИЕНТЫ",
    title: "Клиенты",
    subtitle: "Список клиентов, оформивших заказ",
    search: "Поиск клиента...",
    customer: "Клиент",
    phone: "Телефон",
    city: "Город",
    orders: "Заказы",
    total: "Всего покупок",
    lastOrder: "Последний заказ",
    noCustomers: "Клиентов пока нет",
    noResults: "Клиент не найден",
    customersCount: "клиентов",
    orderCount: "заказов",
    noEmail: "Email не указан",
  },
  en: {
    eyebrow: "DOUCE NUIT • CUSTOMERS",
    title: "Customers",
    subtitle: "Customers who have placed orders",
    search: "Search customer...",
    customer: "Customer",
    phone: "Phone",
    city: "City",
    orders: "Orders",
    total: "Total spent",
    lastOrder: "Last order",
    noCustomers: "No customers yet",
    noResults: "No customer found",
    customersCount: "customers",
    orderCount: "orders",
    noEmail: "Email not provided",
  },
};

function formatDate(value: string, language: Language) {
  return new Date(value).toLocaleDateString(
    language === "uz" ? "uz-UZ" : language === "ru" ? "ru-RU" : "en-US",
    { year: "numeric", month: "short", day: "numeric" },
  );
}

export default function AdminCustomers({
  language,
}: AdminCustomersProps) {
  const labels = text[language];
  const [query, setQuery] = useState("");
  const customers = useMemo(() => getCustomers(), []);

  const filteredCustomers = customers.filter((customer) => {
    const value = [
      customer.customerName,
      customer.phone,
      customer.email || "",
      customer.city,
      customer.address,
    ].join(" ").toLowerCase();

    return value.includes(query.toLowerCase().trim());
  });

  return (
    <div className="admin-customers-page">
      <div className="admin-page-heading admin-customers-heading">
        <div>
          <span className="admin-eyebrow">{labels.eyebrow}</span>
          <h1>{labels.title}</h1>
          <p>{labels.subtitle}</p>
        </div>
        <div className="admin-customers-count">
          <Users size={17} />
          {customers.length} {labels.customersCount}
        </div>
      </div>

      <div className="admin-customers-toolbar">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={labels.search}
          aria-label={labels.search}
        />
      </div>

      {customers.length === 0 ? (
        <div className="admin-empty-orders">
          <Users size={30} />
          <h2>{labels.noCustomers}</h2>
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="admin-empty-orders">
          <h2>{labels.noResults}</h2>
        </div>
      ) : (
        <section className="admin-panel-card">
          <div className="admin-table-wrapper">
            <table className="admin-table admin-customers-table">
              <thead>
                <tr>
                  <th>{labels.customer}</th>
                  <th>{labels.phone}</th>
                  <th>{labels.city}</th>
                  <th>{labels.orders}</th>
                  <th>{labels.total}</th>
                  <th>{labels.lastOrder}</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer: Customer) => (
                  <tr key={customer.key}>
                    <td>
                      <div className="admin-customer-name-cell">
                        <span className="admin-customer-avatar">
                          {customer.customerName.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <strong>{customer.customerName}</strong>
                          <small>{customer.email || labels.noEmail}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <a className="admin-contact-link" href={`tel:${customer.phone}`}>
                        <Phone size={14} /> {customer.phone}
                      </a>
                    </td>
                    <td>
                      <span className="admin-customer-city">{customer.city}</span>
                    </td>
                    <td>
                      <span className="admin-order-count">
                        <ShoppingBag size={14} />
                        {customer.orderCount} {labels.orderCount}
                      </span>
                    </td>
                    <td><strong>{formatPrice(customer.totalSpent)}</strong></td>
                    <td>{formatDate(customer.lastOrderAt, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {filteredCustomers.length > 0 && (
        <div className="admin-customers-summary">
          <Mail size={15} />
          {filteredCustomers.length} {labels.customersCount}
        </div>
      )}
    </div>
  );
}
