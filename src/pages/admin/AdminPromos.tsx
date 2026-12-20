import {
  Check,
  Edit3,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  createPromoCode,
  deletePromoCode,
  getPromoCodes,
  togglePromoCode,
  updatePromoCode,
} from "../../services/promoService";

import type {
  Language,
  PromoCode,
  PromoCodeType,
} from "../../types";

type AdminPromosProps = {
  language: Language;
};

type PromoFormData = {
  code: string;
  type: PromoCodeType;
  value: string;
  minOrder: string;
  expiresAt: string;
  isActive: boolean;
};

const text = {
  uz: {
    eyebrow: "DOUCE NUIT • PROMO KODLAR",
    title: "Promo kodlar",
    subtitle: "Chegirma kodlarini boshqaring",
    add: "Promo kod qo‘shish",
    edit: "Promo kodni tahrirlash",
    code: "Promo kod",
    type: "Chegirma turi",
    percent: "Foizli chegirma",
    fixed: "Belgilangan summa",
    value: "Qiymat",
    minOrder: "Minimal buyurtma",
    expiresAt: "Amal qilish muddati",
    active: "Faol",
    inactive: "Faol emas",
    status: "Holat",
    actions: "Amallar",
    save: "Saqlash",
    cancel: "Bekor qilish",
    editAction: "Tahrirlash",
    deleteAction: "O‘chirish",
    activate: "Faollashtirish",
    deactivate: "O‘chirish",
    empty: "Promo kodlar mavjud emas",
    required: "Promo kod nomi va qiymatini kiriting",
    duplicate: "Bu promo kod allaqachon mavjud",
    invalidValue: "Qiymat 0 dan katta bo‘lishi kerak",
    invalidPercent: "Foiz 100 dan katta bo‘lishi mumkin emas",
    deleteConfirm: "Bu promo kodni o‘chirmoqchimisiz?",
    noDate: "Muddatsiz",
    percentShort: "%",
    sumShort: "so‘m",
  },
  ru: {
    eyebrow: "DOUCE NUIT • ПРОМОКОДЫ",
    title: "Промокоды",
    subtitle: "Управление скидочными кодами",
    add: "Добавить промокод",
    edit: "Редактировать промокод",
    code: "Промокод",
    type: "Тип скидки",
    percent: "Процентная скидка",
    fixed: "Фиксированная сумма",
    value: "Значение",
    minOrder: "Минимальный заказ",
    expiresAt: "Срок действия",
    active: "Активен",
    inactive: "Неактивен",
    status: "Статус",
    actions: "Действия",
    save: "Сохранить",
    cancel: "Отмена",
    editAction: "Изменить",
    deleteAction: "Удалить",
    activate: "Активировать",
    deactivate: "Отключить",
    empty: "Промокодов пока нет",
    required: "Введите код и значение скидки",
    duplicate: "Такой промокод уже существует",
    invalidValue: "Значение должно быть больше 0",
    invalidPercent: "Процент не может быть больше 100",
    deleteConfirm: "Удалить этот промокод?",
    noDate: "Без срока",
    percentShort: "%",
    sumShort: "сум",
  },
  en: {
    eyebrow: "DOUCE NUIT • PROMO CODES",
    title: "Promo codes",
    subtitle: "Manage discount codes",
    add: "Add promo code",
    edit: "Edit promo code",
    code: "Promo code",
    type: "Discount type",
    percent: "Percentage discount",
    fixed: "Fixed amount",
    value: "Value",
    minOrder: "Minimum order",
    expiresAt: "Expiration date",
    active: "Active",
    inactive: "Inactive",
    status: "Status",
    actions: "Actions",
    save: "Save",
    cancel: "Cancel",
    editAction: "Edit",
    deleteAction: "Delete",
    activate: "Activate",
    deactivate: "Deactivate",
    empty: "No promo codes yet",
    required: "Enter a code and discount value",
    duplicate: "This promo code already exists",
    invalidValue: "Value must be greater than 0",
    invalidPercent: "Percentage cannot exceed 100",
    deleteConfirm: "Delete this promo code?",
    noDate: "No expiration",
    percentShort: "%",
    sumShort: "UZS",
  },
};

const emptyForm: PromoFormData = {
  code: "",
  type: "percent",
  value: "",
  minOrder: "0",
  expiresAt: "",
  isActive: true,
};

function formatMoney(value: number): string {
  return `${value.toLocaleString("uz-UZ")} so‘m`;
}

function createPromoId(code: string): string {
  return `${code.toLowerCase()}-${Date.now()}`;
}

export default function AdminPromos({
  language,
}: AdminPromosProps) {
  const labels = text[language];

  const [promos, setPromos] = useState<PromoCode[]>(
    getPromoCodes,
  );

  const [isFormOpen, setIsFormOpen] =
    useState(false);

  const [editingPromoId, setEditingPromoId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<PromoFormData>(emptyForm);

  const [error, setError] = useState("");

  const editingPromo = useMemo(
    () =>
      promos.find(
        (promo) => promo.id === editingPromoId,
      ),
    [promos, editingPromoId],
  );

  function openCreateForm() {
    setEditingPromoId(null);
    setForm(emptyForm);
    setError("");
    setIsFormOpen(true);
  }

  function openEditForm(promo: PromoCode) {
    setEditingPromoId(promo.id);
    setForm({
      code: promo.code,
      type: promo.type,
      value: String(promo.value),
      minOrder: String(promo.minOrder),
      expiresAt: promo.expiresAt
        ? promo.expiresAt.slice(0, 10)
        : "",
      isActive: promo.isActive,
    });
    setError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingPromoId(null);
    setForm(emptyForm);
    setError("");
  }

  function updateForm(
    field: keyof PromoFormData,
    value: string | boolean,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function submitForm(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const normalizedCode = form.code
      .trim()
      .toUpperCase();

    const numericValue = Number(form.value);
    const numericMinOrder = Number(form.minOrder);

    if (
      !normalizedCode ||
      !form.value ||
      Number.isNaN(numericValue)
    ) {
      setError(labels.required);
      return;
    }

    if (numericValue <= 0) {
      setError(labels.invalidValue);
      return;
    }

    if (
      form.type === "percent" &&
      numericValue > 100
    ) {
      setError(labels.invalidPercent);
      return;
    }

    const duplicate = promos.some(
      (promo) =>
        promo.id !== editingPromoId &&
        promo.code.toUpperCase() === normalizedCode,
    );

    if (duplicate) {
      setError(labels.duplicate);
      return;
    }

    const preparedPromo: PromoCode = {
      id:
        editingPromoId ||
        createPromoId(normalizedCode),
      code: normalizedCode,
      type: form.type,
      value: numericValue,
      minOrder:
        Number.isNaN(numericMinOrder)
          ? 0
          : Math.max(numericMinOrder, 0),
      expiresAt: form.expiresAt
        ? new Date(
            `${form.expiresAt}T23:59:59`,
          ).toISOString()
        : undefined,
      isActive: form.isActive,
    };

    const nextPromos = editingPromo
      ? updatePromoCode(
          editingPromo.id,
          preparedPromo,
        )
      : createPromoCode(preparedPromo);

    setPromos(nextPromos);
    closeForm();
  }

  function handleToggle(promoId: string) {
    setPromos(togglePromoCode(promoId));
  }

  function handleDelete(promoId: string) {
    if (!window.confirm(labels.deleteConfirm)) {
      return;
    }

    setPromos(deletePromoCode(promoId));

    if (editingPromoId === promoId) {
      closeForm();
    }
  }

  return (
    <div className="admin-promos-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            {labels.eyebrow}
          </span>

          <h1>{labels.title}</h1>
          <p>{labels.subtitle}</p>
        </div>

        <button
          type="button"
          className="admin-primary-button"
          onClick={openCreateForm}
        >
          <Plus size={16} />
          {labels.add}
        </button>
      </div>

      {isFormOpen && (
        <section className="admin-panel-card admin-promo-form-card">
          <div className="admin-promo-form-heading">
            <h2>
              {editingPromo
                ? labels.edit
                : labels.add}
            </h2>

            <button
              type="button"
              className="admin-icon-button"
              onClick={closeForm}
              aria-label={labels.cancel}
            >
              <X size={18} />
            </button>
          </div>

          <form
            className="admin-promo-form"
            onSubmit={submitForm}
          >
            <label>
              <span>{labels.code}</span>
              <input
                value={form.code}
                onChange={(event) =>
                  updateForm(
                    "code",
                    event.target.value.toUpperCase(),
                  )
                }
                placeholder="WELCOME10"
                maxLength={30}
              />
            </label>

            <label>
              <span>{labels.type}</span>
              <select
                value={form.type}
                onChange={(event) =>
                  updateForm(
                    "type",
                    event.target.value as PromoCodeType,
                  )
                }
              >
                <option value="percent">
                  {labels.percent}
                </option>
                <option value="fixed">
                  {labels.fixed}
                </option>
              </select>
            </label>

            <label>
              <span>{labels.value}</span>
              <input
                type="number"
                min="1"
                max={
                  form.type === "percent"
                    ? "100"
                    : undefined
                }
                value={form.value}
                onChange={(event) =>
                  updateForm(
                    "value",
                    event.target.value,
                  )
                }
              />
            </label>

            <label>
              <span>{labels.minOrder}</span>
              <input
                type="number"
                min="0"
                value={form.minOrder}
                onChange={(event) =>
                  updateForm(
                    "minOrder",
                    event.target.value,
                  )
                }
              />
            </label>

            <label>
              <span>{labels.expiresAt}</span>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(event) =>
                  updateForm(
                    "expiresAt",
                    event.target.value,
                  )
                }
              />
            </label>

            <label className="admin-promo-checkbox">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  updateForm(
                    "isActive",
                    event.target.checked,
                  )
                }
              />
              <span>{labels.active}</span>
            </label>

            {error && (
              <p className="admin-form-error">
                {error}
              </p>
            )}

            <div className="admin-promo-form-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={closeForm}
              >
                {labels.cancel}
              </button>

              <button
                type="submit"
                className="admin-primary-button"
              >
                <Check size={16} />
                {labels.save}
              </button>
            </div>
          </form>
        </section>
      )}

      {promos.length === 0 ? (
        <div className="admin-empty-orders">
          <h2>{labels.empty}</h2>
        </div>
      ) : (
        <section className="admin-panel-card">
          <div className="admin-table-wrapper">
            <table className="admin-table admin-promos-table">
              <thead>
                <tr>
                  <th>{labels.code}</th>
                  <th>{labels.type}</th>
                  <th>{labels.value}</th>
                  <th>{labels.minOrder}</th>
                  <th>{labels.expiresAt}</th>
                  <th>{labels.status}</th>
                  <th>{labels.actions}</th>
                </tr>
              </thead>

              <tbody>
                {promos.map((promo) => (
                  <tr key={promo.id}>
                    <td>
                      <strong className="admin-promo-code">
                        {promo.code}
                      </strong>
                    </td>

                    <td>
                      {promo.type === "percent"
                        ? labels.percent
                        : labels.fixed}
                    </td>

                    <td>
                      <strong>
                        {promo.type === "percent"
                          ? `${promo.value}${labels.percentShort}`
                          : formatMoney(promo.value)}
                      </strong>
                    </td>

                    <td>
                      {formatMoney(promo.minOrder)}
                    </td>

                    <td>
                      {promo.expiresAt
                        ? new Date(
                            promo.expiresAt,
                          ).toLocaleDateString(
                            "uz-UZ",
                          )
                        : labels.noDate}
                    </td>

                    <td>
                      <button
                        type="button"
                        className={
                          promo.isActive
                            ? "admin-promo-status is-active"
                            : "admin-promo-status"
                        }
                        onClick={() =>
                          handleToggle(promo.id)
                        }
                      >
                        {promo.isActive
                          ? labels.active
                          : labels.inactive}
                      </button>
                    </td>

                    <td>
                      <div className="admin-promo-actions">
                        <button
                          type="button"
                          className="admin-icon-button"
                          onClick={() =>
                            openEditForm(promo)
                          }
                          aria-label={labels.editAction}
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          type="button"
                          className="admin-icon-button admin-danger-icon"
                          onClick={() =>
                            handleDelete(promo.id)
                          }
                          aria-label={labels.deleteAction}
                        >
                          <Trash2 size={15} />
                        </button>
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
