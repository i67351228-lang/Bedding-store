import {
  Check,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { supabaseAdminProductService } from "../../services/supabaseAdminProductService";
import type { Language, Product } from "../../types";
import { formatPrice } from "../../lib/formatPrice";

const productText = {
  uz: {
    title: "Mahsulotlar",
    subtitle: "Mahsulot katalogini boshqaring",
    search: "Mahsulot qidirish...",
    add: "Mahsulot qo‘shish",
    name: "Nomi",
    category: "Kategoriya",
    price: "Narx",
    stock: "Qoldiq",
    status: "Holat",
    active: "Aktiv",
    inactive: "Noaktiv",
    empty: "Mahsulot topilmadi",
    edit: "Tahrirlash",
    remove: "O‘chirish",
    confirm: "Mahsulotni o‘chirmoqchimisiz?",
    allStock: "Barcha qoldiq",
    availableStock: "Mavjud",
    lowStock: "Kam qolgan",
    outOfStock: "Tugagan",
    available: "Bor",
    low: "Kam qoldi",
    out: "Tugagan",
    pieces: "dona",
    action: "Amal",
  },
  ru: {
    title: "Товары",
    subtitle: "Управляйте каталогом товаров",
    search: "Поиск товара...",
    add: "Добавить товар",
    name: "Название",
    category: "Категория",
    price: "Цена",
    stock: "Остаток",
    status: "Статус",
    active: "Активен",
    inactive: "Неактивен",
    empty: "Товары не найдены",
    edit: "Редактировать",
    remove: "Удалить",
    confirm: "Удалить этот товар?",
    allStock: "Все товары",
    availableStock: "В наличии",
    lowStock: "Мало осталось",
    outOfStock: "Закончились",
    available: "В наличии",
    low: "Мало осталось",
    out: "Нет в наличии",
    pieces: "шт.",
    action: "Действие",
  },
  en: {
    title: "Products",
    subtitle: "Manage your product catalog",
    search: "Search products...",
    add: "Add product",
    name: "Name",
    category: "Category",
    price: "Price",
    stock: "Stock",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    empty: "No products found",
    edit: "Edit",
    remove: "Delete",
    confirm: "Delete this product?",
    allStock: "All stock",
    availableStock: "In stock",
    lowStock: "Low stock",
    outOfStock: "Out of stock",
    available: "Available",
    low: "Low stock",
    out: "Out of stock",
    pieces: "pcs.",
    action: "Action",
  },
};

type StockFilter = "all" | "available" | "low" | "out";

type AdminProductsProps = {
  language: Language;
};

function getStockFilter(product: Product): Exclude<StockFilter, "all"> {
  if (product.stock <= 0) {
    return "out";
  }

  if (product.stock <= 10) {
    return "low";
  }

  return "available";
}

export default function AdminProducts({
  language,
}: AdminProductsProps) {
  const [productList, setProductList] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const text = productText[language];

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        setError("");

        const products =
          await supabaseAdminProductService.getAll();

        if (isMounted) {
          setProductList(products);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Mahsulotlarni yuklashda xatolik yuz berdi.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.toLowerCase().trim();

    return productList.filter((product) => {
      const searchableText = [
        product.name.uz,
        product.name.ru,
        product.name.en,
        product.category,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesStock =
        stockFilter === "all" ||
        getStockFilter(product) === stockFilter;

      return matchesSearch && matchesStock;
    });
  }, [productList, search, stockFilter]);

  async function removeProduct(productId: number) {
    const shouldRemove = window.confirm(text.confirm);

    if (!shouldRemove) {
      return;
    }

    try {
      await supabaseAdminProductService.delete(productId);
      setProductList((current) =>
        current.filter((product) => product.id !== productId),
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Mahsulotni o‘chirishda xatolik yuz berdi.",
      );
    }
  }

  return (
    <div className="admin-products-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            DOUCE NUIT • CATALOG
          </span>

          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>

        <a
          href="/admin/products/new"
          className="primary-button admin-action-button"
        >
          <Plus size={17} />
          {text.add}
        </a>
      </div>

      <div className="admin-products-toolbar">
        <div className="admin-search-box">
          <Search size={18} />

          <input
            type="search"
            value={search}
            placeholder={text.search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <div className="admin-stock-filters" role="group">
          <button
            type="button"
            className={stockFilter === "all" ? "active" : ""}
            onClick={() => setStockFilter("all")}
          >
            {text.allStock}
          </button>

          <button
            type="button"
            className={stockFilter === "available" ? "active" : ""}
            onClick={() => setStockFilter("available")}
          >
            {text.availableStock}
          </button>

          <button
            type="button"
            className={stockFilter === "low" ? "active" : ""}
            onClick={() => setStockFilter("low")}
          >
            {text.lowStock}
          </button>

          <button
            type="button"
            className={stockFilter === "out" ? "active" : ""}
            onClick={() => setStockFilter("out")}
          >
            {text.outOfStock}
          </button>
        </div>
      </div>

      <section className="admin-panel-card">
        <div className="admin-table-wrapper">
          {error ? (
            <div className="admin-empty admin-form-error">
              {error}
            </div>
          ) : isLoading ? (
            <div className="admin-empty">Yuklanmoqda...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="admin-empty">
              {text.empty}
            </div>
          ) : (
            <table className="admin-table admin-products-table">
              <thead>
                <tr>
                  <th>{text.name}</th>
                  <th>{text.category}</th>
                  <th>{text.price}</th>
                  <th>{text.stock}</th>
                  <th>{text.status}</th>
                  <th>{text.action}</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const stockType = getStockFilter(product);
                  const stockLabel =
                    stockType === "available"
                      ? text.available
                      : stockType === "low"
                        ? text.low
                        : text.out;

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="admin-product-name">
                          <img
                            src={product.images[0]}
                            alt={product.name[language]}
                          />

                          <span>
                            {product.name[language]}
                          </span>
                        </div>
                      </td>

                      <td>{product.category}</td>
                      <td>{formatPrice(product.price)}</td>

                      <td>
                        <div className={`admin-stock-cell admin-stock-${stockType}`}>
                          <strong>{product.stock}</strong>
                          <small>{text.pieces}</small>
                        </div>
                        <span className={`admin-stock-label admin-stock-label-${stockType}`}>
                          {stockLabel}
                        </span>
                      </td>

                      <td>
                        {product.isActive ? (
                          <span className="admin-status-toggle admin-status-active">
                            <Check size={13} />
                            {text.active}
                          </span>
                        ) : (
                          <span className="admin-status-toggle admin-status-inactive">
                            <X size={13} />
                            {text.inactive}
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="admin-row-actions">
                          <a
                            href={`/admin/products/edit/${product.id}`}
                            className="admin-edit-button"
                            title={text.edit}
                          >
                            <Edit3 size={16} />
                          </a>

                          <button
                            type="button"
                            className="admin-delete-button"
                            title={text.remove}
                            onClick={() =>
                              removeProduct(product.id)
                            }
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
