import { History, Package, RotateCcw, ShoppingCart, UserRound } from "lucide-react";
import { useMemo, useState } from "react";

import {
  getStockHistory,
  type StockHistoryEntry,
  type StockHistoryReason,
} from "../../services/stockHistoryService";
import type { Language } from "../../types";

type AdminStockHistoryProps = {
  language: Language;
};

type HistoryFilter = "all" | StockHistoryReason;

const pageText = {
  uz: {
    eyebrow: "DOUCE NUIT • OMBOR",
    title: "Ombor o‘zgarishlari tarixi",
    subtitle: "Mahsulot qoldig‘idagi barcha o‘zgarishlarni kuzating",
    all: "Barchasi",
    orderCreated: "Buyurtma berildi",
    orderCancelled: "Buyurtma bekor qilindi",
    orderRestored: "Buyurtma qayta tiklandi",
    adminUpdate: "Admin o‘zgartirdi",
    product: "Mahsulot",
    change: "O‘zgarish",
    reason: "Sabab",
    order: "Buyurtma",
    date: "Sana",
    empty: "Ombor tarixi hozircha bo‘sh",
    before: "oldin",
    after: "keyin",
    orderPrefix: "Buyurtma",
  },
  ru: {
    eyebrow: "DOUCE NUIT • СКЛАД",
    title: "История изменений склада",
    subtitle: "Отслеживайте все изменения остатков товаров",
    all: "Все",
    orderCreated: "Заказ создан",
    orderCancelled: "Заказ отменён",
    orderRestored: "Заказ восстановлен",
    adminUpdate: "Изменение администратором",
    product: "Товар",
    change: "Изменение",
    reason: "Причина",
    order: "Заказ",
    date: "Дата",
    empty: "История склада пока пуста",
    before: "до",
    after: "после",
    orderPrefix: "Заказ",
  },
  en: {
    eyebrow: "DOUCE NUIT • STOCK",
    title: "Stock change history",
    subtitle: "Track all product inventory changes",
    all: "All",
    orderCreated: "Order created",
    orderCancelled: "Order cancelled",
    orderRestored: "Order restored",
    adminUpdate: "Admin update",
    product: "Product",
    change: "Change",
    reason: "Reason",
    order: "Order",
    date: "Date",
    empty: "Stock history is empty",
    before: "before",
    after: "after",
    orderPrefix: "Order",
  },
};

function getReasonLabel(
  reason: StockHistoryReason,
  labels: (typeof pageText)[Language],
): string {
  const labelsByReason: Record<StockHistoryReason, string> = {
    "order-created": labels.orderCreated,
    "order-cancelled": labels.orderCancelled,
    "order-restored": labels.orderRestored,
    "admin-update": labels.adminUpdate,
  };

  return labelsByReason[reason];
}

function formatDate(value: string, language: Language): string {
  return new Date(value).toLocaleString(
    language === "uz" ? "uz-UZ" : language === "ru" ? "ru-RU" : "en-US",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
}

function getReasonIcon(reason: StockHistoryReason) {
  if (reason === "order-created") return ShoppingCart;
  if (reason === "order-cancelled") return RotateCcw;
  if (reason === "order-restored") return History;
  return UserRound;
}

export default function AdminStockHistory({
  language,
}: AdminStockHistoryProps) {
  const labels = pageText[language];
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [history] = useState<StockHistoryEntry[]>(getStockHistory);

  const filteredHistory = useMemo(
    () =>
      filter === "all"
        ? history
        : history.filter((entry) => entry.reason === filter),
    [filter, history],
  );

  const filters: Array<{ value: HistoryFilter; label: string }> = [
    { value: "all", label: labels.all },
    { value: "order-created", label: labels.orderCreated },
    { value: "order-cancelled", label: labels.orderCancelled },
    { value: "order-restored", label: labels.orderRestored },
    { value: "admin-update", label: labels.adminUpdate },
  ];

  return (
    <div className="admin-stock-history-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">{labels.eyebrow}</span>
          <h1>{labels.title}</h1>
          <p>{labels.subtitle}</p>
        </div>
      </div>

      <div className="admin-stock-history-filters" role="group">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            className={filter === item.value ? "active" : ""}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section className="admin-panel-card">
        {filteredHistory.length === 0 ? (
          <div className="admin-empty admin-stock-history-empty">
            <Package size={28} />
            <span>{labels.empty}</span>
          </div>
        ) : (
          <div className="admin-stock-history-list">
            {filteredHistory.map((entry) => {
              const Icon = getReasonIcon(entry.reason);
              const isIncrease = entry.difference > 0;

              return (
                <article className="admin-stock-history-row" key={entry.id}>
                  <div className="admin-stock-history-icon">
                    <Icon size={17} />
                  </div>

                  <div className="admin-stock-history-main">
                    <strong>{entry.productName}</strong>
                    <span>
                      {entry.previousStock} {labels.before} → {entry.newStock} {labels.after}
                    </span>
                  </div>

                  <div className={`admin-stock-history-difference ${isIncrease ? "increase" : "decrease"}`}>
                    {isIncrease ? "+" : ""}{entry.difference}
                  </div>

                  <div className="admin-stock-history-reason">
                    <strong>{getReasonLabel(entry.reason, labels)}</strong>
                    {entry.orderId && (
                      <span>{labels.orderPrefix}: {entry.orderId}</span>
                    )}
                  </div>

                  <time dateTime={entry.createdAt}>
                    {formatDate(entry.createdAt, language)}
                  </time>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
