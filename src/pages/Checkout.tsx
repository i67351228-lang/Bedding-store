import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Check,
  CreditCard,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
} from "lucide-react";

import Header from "../components/Header";
import { supabaseProductService } from "../services/supabaseProductService";
import { createOrder } from "../services/ordersService";
import { supabaseOrdersService } from "../services/supabaseOrdersService";
import { validatePromoCode } from "../services/promoService";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import { formatPrice } from "../lib/formatPrice";
import type { Language, Order, Product, PromoCode } from "../types";

const checkoutText = {
  uz: {
    eyebrow: "DOUCE NUIT • BUYURTMA",
    title: "Buyurtmani rasmiylashtirish",
    customer: "Mijoz ma’lumotlari",
    fullName: "To‘liq ism",
    fullNamePlaceholder: "Ismingizni kiriting",
    phone: "Telefon raqami",
    phonePlaceholder: "+998 90 123 45 67",
    email: "Elektron pochta",
    emailPlaceholder: "example@mail.com",
    delivery: "Yetkazib berish manzili",
    city: "Shahar",
    cityPlaceholder: "Toshkent",
    address: "To‘liq manzil",
    addressPlaceholder: "Ko‘cha, uy va xonadon raqami",
    comment: "Izoh",
    commentPlaceholder: "Buyurtma bo‘yicha qo‘shimcha izoh",
    deliveryMethod: "Yetkazib berish usuli",
    courier: "Kuryer orqali yetkazib berish",
    courierText: "Toshkent shahri bo‘ylab 1–2 ish kuni",
    pickup: "Olib ketish",
    pickupText: "Do‘konimizdan olib ketish",
    payment: "To‘lov usuli",
    cash: "Yetkazib berishda naqd to‘lov",
    card: "Karta orqali to‘lov",
    demoPayment: "Demo rejim: haqiqiy to‘lov amalga oshirilmaydi",
    summary: "Buyurtma xulosasi",
    products: "Mahsulotlar",
    deliveryPrice: "Yetkazib berish",
    free: "Bepul",
    total: "Jami",
    promoCode: "Promo kod",
    promoPlaceholder: "Promo kodni kiriting",
    applyPromo: "Qo‘llash",
    discount: "Chegirma",
    promoApplied: "Promo kod qo‘llandi",
    promoError: "Promo kodni tekshiring",
    terms:
      "Buyurtma shartlari va ma’lumotlarimdan foydalanishga roziman",
    submit: "Buyurtmani tasdiqlash",
    emptyTitle: "Savat bo‘sh",
    emptyText:
      "Buyurtma berish uchun avval savatga mahsulot qo‘shing.",
    catalog: "Katalogga o‘tish",
    successTitle: "Buyurtmangiz qabul qilindi",
    successText:
      "Buyurtmangiz muvaffaqiyatli yaratildi. Tez orada siz bilan bog‘lanamiz.",
    orderNumber: "Buyurtma raqami",
    continue: "Xaridni davom ettirish",
    required: "Bu maydonni to‘ldiring",
    invalidPhone: "Telefon raqamini to‘g‘ri kiriting",
    invalidEmail: "Email manzilini to‘g‘ri kiriting",
    acceptTerms: "Shartlarga rozilik berishingiz kerak",
  },

  ru: {
    eyebrow: "DOUCE NUIT • ЗАКАЗ",
    title: "Оформление заказа",
    customer: "Данные клиента",
    fullName: "Полное имя",
    fullNamePlaceholder: "Введите ваше имя",
    phone: "Номер телефона",
    phonePlaceholder: "+998 90 123 45 67",
    email: "Электронная почта",
    emailPlaceholder: "example@mail.com",
    delivery: "Адрес доставки",
    city: "Город",
    cityPlaceholder: "Ташкент",
    address: "Полный адрес",
    addressPlaceholder: "Улица, дом и квартира",
    comment: "Комментарий",
    commentPlaceholder: "Дополнительный комментарий",
    deliveryMethod: "Способ доставки",
    courier: "Доставка курьером",
    courierText: "По Ташкенту в течение 1–2 рабочих дней",
    pickup: "Самовывоз",
    pickupText: "Забрать из нашего магазина",
    payment: "Способ оплаты",
    cash: "Наличными при получении",
    card: "Оплата картой",
    demoPayment: "Демо-режим: реальная оплата не производится",
    summary: "Итог заказа",
    products: "Товары",
    deliveryPrice: "Доставка",
    free: "Бесплатно",
    total: "Итого",
    promoCode: "Промокод",
    promoPlaceholder: "Введите промокод",
    applyPromo: "Применить",
    discount: "Скидка",
    promoApplied: "Промокод применён",
    promoError: "Проверьте промокод",
    terms: "Я согласен с условиями заказа",
    submit: "Подтвердить заказ",
    emptyTitle: "Корзина пуста",
    emptyText:
      "Сначала добавьте товары в корзину, чтобы оформить заказ.",
    catalog: "Перейти в каталог",
    successTitle: "Заказ принят",
    successText:
      "Ваш заказ успешно создан. Мы свяжемся с вами в ближайшее время.",
    orderNumber: "Номер заказа",
    continue: "Продолжить покупки",
    required: "Заполните это поле",
    invalidPhone: "Введите корректный номер телефона",
    invalidEmail: "Введите корректный email",
    acceptTerms: "Необходимо принять условия",
  },

  en: {
    eyebrow: "DOUCE NUIT • ORDER",
    title: "Complete your order",
    customer: "Customer information",
    fullName: "Full name",
    fullNamePlaceholder: "Enter your name",
    phone: "Phone number",
    phonePlaceholder: "+998 90 123 45 67",
    email: "Email address",
    emailPlaceholder: "example@mail.com",
    delivery: "Delivery address",
    city: "City",
    cityPlaceholder: "Tashkent",
    address: "Full address",
    addressPlaceholder: "Street, house and apartment",
    comment: "Comment",
    commentPlaceholder: "Additional order comment",
    deliveryMethod: "Delivery method",
    courier: "Courier delivery",
    courierText: "Across Tashkent within 1–2 business days",
    pickup: "Pick up",
    pickupText: "Pick up from our store",
    payment: "Payment method",
    cash: "Cash on delivery",
    card: "Pay by card",
    demoPayment: "Demo mode: no real payment will be processed",
    summary: "Order summary",
    products: "Products",
    deliveryPrice: "Delivery",
    free: "Free",
    total: "Total",
    promoCode: "Promo code",
    promoPlaceholder: "Enter promo code",
    applyPromo: "Apply",
    discount: "Discount",
    promoApplied: "Promo code applied",
    promoError: "Check the promo code",
    terms: "I agree to the order terms",
    submit: "Confirm order",
    emptyTitle: "Your cart is empty",
    emptyText:
      "Add products to your cart before completing the order.",
    catalog: "Go to catalog",
    successTitle: "Your order has been received",
    successText:
      "Your order was created successfully. We will contact you soon.",
    orderNumber: "Order number",
    continue: "Continue shopping",
    required: "Please fill out this field",
    invalidPhone: "Enter a valid phone number",
    invalidEmail: "Enter a valid email address",
    acceptTerms: "You must accept the terms",
  },
};

type FormData = {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  comment: string;
  deliveryMethod: "courier" | "pickup";
  paymentMethod: "cash" | "card";
  acceptedTerms: boolean;
};

const initialForm: FormData = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  comment: "",
  deliveryMethod: "courier",
  paymentMethod: "cash",
  acceptedTerms: false,
};

export default function Checkout() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormData, string>>
  >({});
  const [orderNumber, setOrderNumber] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | undefined>();
  const [discountAmount, setDiscountAmount] = useState(0);
  const [promoError, setPromoError] = useState("");
  const [storeProducts, setStoreProducts] = useState<Product[]>([]);
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [submitError, setSubmitError] = useState("");

  const cart = useCart();
  const favorites = useFavorites();
  const text = checkoutText[language];

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsProductsLoading(true);
        const products =
          await supabaseProductService.getAll();

        if (isMounted) {
          setStoreProducts(products);
        }
      } catch (caughtError) {
        if (isMounted) {
          setSubmitError(
            caughtError instanceof Error
              ? caughtError.message
              : "Mahsulotlarni yuklashda xatolik yuz berdi.",
          );
        }
      } finally {
        if (isMounted) {
          setIsProductsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const cartProducts = useMemo(() => {
    return cart.items
      .map((item) => {
        const product = storeProducts.find(
          (currentProduct) =>
            currentProduct.id === item.productId,
        );

        return product ? { item, product } : null;
      })
      .filter(
        (
          value,
        ): value is {
          item: (typeof cart.items)[number];
          product: Product;
        } => value !== null,
      );
  }, [cart.items, storeProducts]);

  const totalPrice = cartProducts.reduce(
    (total, { item, product }) =>
      total + product.price * item.quantity,
    0,
  );

  const finalTotal = Math.max(0, totalPrice - discountAmount);

  function handleApplyPromo() {
    const result = validatePromoCode(promoInput, totalPrice);
    setPromoError(
      result.valid ? "" : result.message || text.promoError,
    );

    if (!result.valid || !result.promo) {
      setAppliedPromo(undefined);
      setDiscountAmount(0);
      return;
    }

    setAppliedPromo(result.promo);
    setDiscountAmount(result.discount);
  }

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  function updateField<K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  }

  function validateForm() {
    const nextErrors: Partial<
      Record<keyof FormData, string>
    > = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = text.required;
    }

    if (!form.phone.trim()) {
      nextErrors.phone = text.required;
    } else if (form.phone.replace(/\D/g, "").length < 9) {
      nextErrors.phone = text.invalidPhone;
    }

    if (!form.email.trim()) {
      nextErrors.email = text.required;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      nextErrors.email = text.invalidEmail;
    }

    if (!form.city.trim()) {
      nextErrors.city = text.required;
    }

    if (!form.address.trim()) {
      nextErrors.address = text.required;
    }

    if (!form.acceptedTerms) {
      nextErrors.acceptedTerms = text.acceptTerms;
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    const newOrderNumber = `DN-${Date.now()
      .toString()
      .slice(-6)}`;

    const newOrder: Order = {
      id: newOrderNumber,
      customerName: form.fullName,
      phone: form.phone,
      address: `${form.city}, ${form.address}`,
      items: cart.items,
      totalPrice: finalTotal,
      discountAmount,
      promoCode: appliedPromo?.code,
      status: "new",
      createdAt: new Date().toISOString(),
      deliveryMethod: form.deliveryMethod,
      paymentMethod: form.paymentMethod,
      email: form.email,
      comment: form.comment,
    };

    try {
      await supabaseOrdersService.createOrder(newOrder);

      // Admin panel localStorage versiyasi bilan vaqtincha moslik.
      createOrder(newOrder);

      setOrderNumber(newOrderNumber);
      cart.clearCart();
    } catch (caughtError) {
      setSubmitError(
        caughtError instanceof Error
          ? caughtError.message
          : "Buyurtmani saqlashda xatolik yuz berdi.",
      );
    }

  }

  if (orderNumber) {
    return (
      <div className="store-page">
        <Header
          language={language}
          cartCount={cart.itemCount}
          favoriteCount={favorites.favoriteIds.length}
          onLanguageChange={handleLanguageChange}
        />

        <main className="checkout-success">
          <div className="success-icon">
            <Check size={32} />
          </div>

          <span className="eyebrow">DOUCE NUIT</span>

          <h1>{text.successTitle}</h1>

          <p>{text.successText}</p>

          <div className="success-order-number">
            <span>{text.orderNumber}</span>
            <strong>{orderNumber}</strong>
          </div>

          <a href="/catalog" className="primary-button">
            {text.continue}
          </a>
        </main>
      </div>
    );
  }

  if (isProductsLoading) {
    return (
      <div className="store-page">
        <Header
          language={language}
          cartCount={cart.itemCount}
          favoriteCount={favorites.favoriteIds.length}
          onLanguageChange={handleLanguageChange}
        />
        <main className="checkout-empty">
          <h1>Mahsulotlar yuklanmoqda...</h1>
        </main>
      </div>
    );
  }

  if (cartProducts.length === 0) {
    return (
      <div className="store-page">
        <Header
          language={language}
          cartCount={cart.itemCount}
          favoriteCount={favorites.favoriteIds.length}
          onLanguageChange={handleLanguageChange}
        />

        <main className="checkout-empty">
          <div className="empty-page-icon">
            <ShoppingBag size={25} />
          </div>

          <h1>{text.emptyTitle}</h1>

          <p>{text.emptyText}</p>

          <a href="/catalog" className="primary-button">
            {text.catalog}
          </a>
        </main>
      </div>
    );
  }

  return (
    <div className="store-page">
      <Header
        language={language}
        cartCount={cart.itemCount}
        favoriteCount={favorites.favoriteIds.length}
        onLanguageChange={handleLanguageChange}
      />

      <main>
        <section className="checkout-intro">
          <span className="eyebrow">{text.eyebrow}</span>
          <h1>{text.title}</h1>
        </section>

        <section className="checkout-layout">
          <form
            className="checkout-form"
            onSubmit={handleSubmit}
          >
            <div className="checkout-section">
              <h2>{text.customer}</h2>

              <div className="form-grid">
                <label className="form-field form-field-full">
                  <span>{text.fullName}</span>

                  <input
                    type="text"
                    value={form.fullName}
                    placeholder={text.fullNamePlaceholder}
                    onChange={(event) =>
                      updateField(
                        "fullName",
                        event.target.value,
                      )
                    }
                  />

                  {errors.fullName && (
                    <small>{errors.fullName}</small>
                  )}
                </label>

                <label className="form-field">
                  <span>
                    <Phone size={14} />
                    {text.phone}
                  </span>

                  <input
                    type="tel"
                    value={form.phone}
                    placeholder={text.phonePlaceholder}
                    onChange={(event) =>
                      updateField(
                        "phone",
                        event.target.value,
                      )
                    }
                  />

                  {errors.phone && (
                    <small>{errors.phone}</small>
                  )}
                </label>

                <label className="form-field">
                  <span>{text.email}</span>

                  <input
                    type="email"
                    value={form.email}
                    placeholder={text.emailPlaceholder}
                    onChange={(event) =>
                      updateField(
                        "email",
                        event.target.value,
                      )
                    }
                  />

                  {errors.email && (
                    <small>{errors.email}</small>
                  )}
                </label>
              </div>
            </div>

            <div className="checkout-section">
              <h2>{text.delivery}</h2>

              <div className="form-grid">
                <label className="form-field">
                  <span>
                    <MapPin size={14} />
                    {text.city}
                  </span>

                  <input
                    type="text"
                    value={form.city}
                    placeholder={text.cityPlaceholder}
                    onChange={(event) =>
                      updateField(
                        "city",
                        event.target.value,
                      )
                    }
                  />

                  {errors.city && (
                    <small>{errors.city}</small>
                  )}
                </label>

                <label className="form-field">
                  <span>{text.address}</span>

                  <input
                    type="text"
                    value={form.address}
                    placeholder={text.addressPlaceholder}
                    onChange={(event) =>
                      updateField(
                        "address",
                        event.target.value,
                      )
                    }
                  />

                  {errors.address && (
                    <small>{errors.address}</small>
                  )}
                </label>

                <label className="form-field form-field-full">
                  <span>{text.comment}</span>

                  <textarea
                    value={form.comment}
                    placeholder={text.commentPlaceholder}
                    onChange={(event) =>
                      updateField(
                        "comment",
                        event.target.value,
                      )
                    }
                    rows={4}
                  />
                </label>
              </div>

              <div className="choice-section">
                <h3>{text.deliveryMethod}</h3>

                <label className="choice-card">
                  <input
                    type="radio"
                    name="deliveryMethod"
                    checked={
                      form.deliveryMethod === "courier"
                    }
                    onChange={() =>
                      updateField(
                        "deliveryMethod",
                        "courier",
                      )
                    }
                  />

                  <Truck size={20} />

                  <span>
                    <strong>{text.courier}</strong>
                    <small>{text.courierText}</small>
                  </span>
                </label>

                <label className="choice-card">
                  <input
                    type="radio"
                    name="deliveryMethod"
                    checked={
                      form.deliveryMethod === "pickup"
                    }
                    onChange={() =>
                      updateField(
                        "deliveryMethod",
                        "pickup",
                      )
                    }
                  />

                  <MapPin size={20} />

                  <span>
                    <strong>{text.pickup}</strong>
                    <small>{text.pickupText}</small>
                  </span>
                </label>
              </div>
            </div>

            <div className="checkout-section">
              <h2>{text.payment}</h2>

              <label className="choice-card">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={form.paymentMethod === "cash"}
                  onChange={() =>
                    updateField("paymentMethod", "cash")
                  }
                />

                <ShoppingBag size={20} />

                <span>
                  <strong>{text.cash}</strong>
                </span>
              </label>

              <label className="choice-card">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={form.paymentMethod === "card"}
                  onChange={() =>
                    updateField("paymentMethod", "card")
                  }
                />

                <CreditCard size={20} />

                <span>
                  <strong>{text.card}</strong>
                </span>
              </label>

              <p className="demo-payment-note">
                {text.demoPayment}
              </p>
            </div>

            <label className="terms-field">
              <input
                type="checkbox"
                checked={form.acceptedTerms}
                onChange={(event) =>
                  updateField(
                    "acceptedTerms",
                    event.target.checked,
                  )
                }
              />

              <span>{text.terms}</span>
            </label>

            {errors.acceptedTerms && (
              <p className="form-error">
                {errors.acceptedTerms}
              </p>
            )}

            {submitError && (
              <p className="form-error">{submitError}</p>
            )}

            <button
              type="submit"
              className="primary-button submit-order-button"
            >
              {text.submit}
            </button>
          </form>

          <aside className="checkout-summary">
            <h2>{text.summary}</h2>

            <div className="checkout-promo-box">
              <label htmlFor="promo-code">{text.promoCode}</label>
              <div className="checkout-promo-row">
                <input
                  id="promo-code"
                  value={promoInput}
                  placeholder={text.promoPlaceholder}
                  onChange={(event) => {
                    setPromoInput(event.target.value.toUpperCase());
                    setPromoError("");
                  }}
                />
                <button type="button" onClick={handleApplyPromo}>
                  {text.applyPromo}
                </button>
              </div>
              {promoError && <small className="checkout-promo-error">{promoError}</small>}
              {appliedPromo && !promoError && (
                <small className="checkout-promo-success">{text.promoApplied}: {appliedPromo.code}</small>
              )}
            </div>

            <div className="checkout-summary-products">
              {cartProducts.map(({ item, product }) => (
                <div
                  className="checkout-product"
                  key={`${product.id}-${item.selectedColor}-${item.selectedSize}`}
                >
                  <img
                    src={product.images[0]}
                    alt={product.name[language]}
                  />

                  <div>
                    <strong>{product.name[language]}</strong>
                    <span>
                      {item.quantity} ×{" "}
                      {formatPrice(product.price)}
                    </span>
                  </div>

                  <b>
                    {formatPrice(
                      product.price * item.quantity,
                    )}
                  </b>
                </div>
              ))}
            </div>

            <div className="checkout-summary-row">
              <span>{text.products}</span>
              <strong>{formatPrice(totalPrice)}</strong>
            </div>

            <div className="checkout-summary-row">
              <span>{text.deliveryPrice}</span>
              <strong>{text.free}</strong>
            </div>

            {discountAmount > 0 && (
              <div className="checkout-summary-row checkout-discount-row">
                <span>{text.discount}</span>
                <strong>-{formatPrice(discountAmount)}</strong>
              </div>
            )}

            <div className="checkout-summary-total">
              <span>{text.total}</span>
              <strong>{formatPrice(finalTotal)}</strong>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
