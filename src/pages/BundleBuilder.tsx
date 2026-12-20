import { useMemo, useState } from "react";
import {
    Check,
    PackageCheck,
    ShoppingBag,
    Trash2,
} from "lucide-react";

import Header from "../components/Header";
import { products } from "../data/products";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
    getSavedLanguage,
    saveLanguage,
} from "../services/storageService";
import { formatPrice } from "../lib/formatPrice";
import type {
    Language,
    Product,
    ProductCategory,
} from "../types";

const builderText = {
    uz: {
        eyebrow: "DOUCE NUIT • KOMPLEKT TUZISH",
        title: "O‘zingizga mos komplekt tuzing",
        description:
            "Yotoq uchun kerakli mahsulotlarni tanlang va shaxsiy komplektingizni yarating.",
        pillow: "Yostiq",
        duvet: "Ko‘rpa",
        bedding: "Choyshab yoki komplekt",
        blanket: "Pled",
        optional: "Ixtiyoriy",
        choose: "Tanlash",
        selected: "Tanlangan",
        remove: "Olib tashlash",
        total: "Umumiy narx",
        addBundle: "Komplektni savatga qo‘shish",
        added: "Komplekt savatga qo‘shildi",
        empty: "Mahsulot tanlanmagan",
        success: "Komplekt savatga qo‘shildi",
        startAgain: "Qaytadan boshlash",
        material: "Material",
        allProducts: "Barcha mahsulotlar",
    },

    ru: {
        eyebrow: "DOUCE NUIT • СОБЕРИТЕ КОМПЛЕКТ",
        title: "Соберите свой комплект",
        description:
            "Выберите необходимые товары для спальни и создайте персональный комплект.",
        pillow: "Подушка",
        duvet: "Одеяло",
        bedding: "Постельное бельё или комплект",
        blanket: "Плед",
        optional: "Необязательно",
        choose: "Выбрать",
        selected: "Выбрано",
        remove: "Удалить",
        total: "Общая стоимость",
        addBundle: "Добавить комплект в корзину",
        added: "Комплект добавлен в корзину",
        empty: "Товар не выбран",
        success: "Комплект добавлен в корзину",
        startAgain: "Начать заново",
        material: "Материал",
        allProducts: "Все товары",
    },

    en: {
        eyebrow: "DOUCE NUIT • BUILD A SET",
        title: "Build your own bedding set",
        description:
            "Choose the products you need and create your personal bedroom set.",
        pillow: "Pillow",
        duvet: "Duvet",
        bedding: "Bed linen or set",
        blanket: "Blanket",
        optional: "Optional",
        choose: "Choose",
        selected: "Selected",
        remove: "Remove",
        total: "Total price",
        addBundle: "Add set to cart",
        added: "Set added to cart",
        empty: "No product selected",
        success: "Set added to cart",
        startAgain: "Start again",
        material: "Material",
        allProducts: "All products",
    },
};

type BundleSlot = {
    key: "pillow" | "duvet" | "bedding" | "blanket";
    title: string;
    categories: ProductCategory[];
    optional?: boolean;
};

export default function BundleBuilder() {
    const [language, setLanguage] =
        useState<Language>(getSavedLanguage);

    const [selectedProducts, setSelectedProducts] =
        useState<Record<string, Product | undefined>>({});

    const [openSlot, setOpenSlot] = useState<
        BundleSlot["key"] | null
    >(null);

    const [toast, setToast] = useState("");

    const cart = useCart();
    const favorites = useFavorites();
    const text = builderText[language];

    const slots: BundleSlot[] = [
        {
            key: "pillow",
            title: text.pillow,
            categories: ["pillows"],
        },
        {
            key: "duvet",
            title: text.duvet,
            categories: ["duvets"],
        },
        {
            key: "bedding",
            title: text.bedding,
            categories: ["bed-linen", "sets"],
        },
        {
            key: "blanket",
            title: text.blanket,
            categories: ["blankets"],
            optional: true,
        },
    ];

    const selectedList = Object.values(selectedProducts).filter(
        (product): product is Product => Boolean(product),
    );

    const totalPrice = useMemo(
        () =>
            selectedList.reduce(
                (total, product) => total + product.price,
                0,
            ),
        [selectedList],
    );

    function handleLanguageChange(nextLanguage: Language) {
        setLanguage(nextLanguage);
        saveLanguage(nextLanguage);
    }

    function selectProduct(
        slotKey: BundleSlot["key"],
        product: Product,
    ) {
        setSelectedProducts((current) => ({
            ...current,
            [slotKey]: product,
        }));

        setOpenSlot(null);
    }

    function removeProduct(slotKey: BundleSlot["key"]) {
        setSelectedProducts((current) => ({
            ...current,
            [slotKey]: undefined,
        }));
    }

    function showToast(message: string) {
        setToast(message);

        window.setTimeout(() => {
            setToast("");
        }, 2300);
    }

    function addBundleToCart() {
        if (selectedList.length === 0) {
            return;
        }

        const bundleId = `bundle-${Date.now()}`;

        const bundleItems = selectedList.map((product) => ({
            lineId: `${bundleId}-${product.id}`,
            productId: product.id,
            quantity: 1,
            selectedColor: product.colors[0],
            selectedSize: product.sizes[0],
            bundleId,
            bundleName: text.title,
        }));

        cart.addItemsToCart(bundleItems);

        showToast(text.success);
    }


    function resetBuilder() {
        setSelectedProducts({});
        setOpenSlot(null);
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
                <section className="bundle-intro">
                    <span className="eyebrow">{text.eyebrow}</span>

                    <h1>{text.title}</h1>

                    <p>{text.description}</p>
                </section>

                <section className="bundle-layout">
                    <div className="bundle-slots">
                        {slots.map((slot, index) => {
                            const selectedProduct =
                                selectedProducts[slot.key];

                            const availableProducts = products.filter(
                                (product) =>
                                    product.isActive &&
                                    slot.categories.includes(product.category),
                            );

                            const isOpen = openSlot === slot.key;

                            return (
                                <div className="bundle-slot" key={slot.key}>
                                    <div className="bundle-slot-number">
                                        0{index + 1}
                                    </div>

                                    <div className="bundle-slot-main">
                                        <div className="bundle-slot-header">
                                            <div>
                                                <h2>{slot.title}</h2>

                                                {slot.optional && (
                                                    <span className="bundle-optional">
                                                        {text.optional}
                                                    </span>
                                                )}
                                            </div>

                                            {selectedProduct && (
                                                <button
                                                    type="button"
                                                    className="bundle-remove-button"
                                                    onClick={() =>
                                                        removeProduct(slot.key)
                                                    }
                                                >
                                                    <Trash2 size={15} />
                                                    {text.remove}
                                                </button>
                                            )}
                                        </div>

                                        {selectedProduct ? (
                                            <div className="bundle-selected-product">
                                                <img
                                                    src={selectedProduct.images[0]}
                                                    alt={selectedProduct.name[language]}
                                                />

                                                <div>
                                                    <strong>
                                                        {selectedProduct.name[language]}
                                                    </strong>

                                                    <span>
                                                        {formatPrice(selectedProduct.price)}
                                                    </span>

                                                    <small>
                                                        {text.material}:{" "}
                                                        {selectedProduct.material[language]}
                                                    </small>
                                                </div>

                                                <Check
                                                    className="bundle-selected-check"
                                                    size={20}
                                                />
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                className="bundle-choose-button"
                                                onClick={() =>
                                                    setOpenSlot(isOpen ? null : slot.key)
                                                }
                                            >
                                                <span>{text.choose}</span>
                                                <span>+</span>
                                            </button>
                                        )}

                                        {isOpen && (
                                            <div className="bundle-product-options">
                                                {availableProducts.length === 0 ? (
                                                    <p>{text.empty}</p>
                                                ) : (
                                                    availableProducts.map((product) => (
                                                        <button
                                                            type="button"
                                                            className="bundle-product-option"
                                                            key={product.id}
                                                            onClick={() =>
                                                                selectProduct(
                                                                    slot.key,
                                                                    product,
                                                                )
                                                            }
                                                        >
                                                            <img
                                                                src={product.images[0]}
                                                                alt={product.name[language]}
                                                            />

                                                            <span>
                                                                <strong>
                                                                    {product.name[language]}
                                                                </strong>

                                                                <small>
                                                                    {formatPrice(product.price)}
                                                                </small>
                                                            </span>

                                                            <Check size={17} />
                                                        </button>
                                                    ))
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        <button
                            type="button"
                            className="bundle-reset-button"
                            onClick={resetBuilder}
                        >
                            <Trash2 size={15} />
                            {text.startAgain}
                        </button>
                    </div>

                    <aside className="bundle-summary">
                        <div className="bundle-summary-icon">
                            <PackageCheck size={25} />
                        </div>

                        <h2>{text.selected}</h2>

                        {selectedList.length === 0 ? (
                            <p className="bundle-summary-empty">
                                {text.empty}
                            </p>
                        ) : (
                            <div className="bundle-summary-list">
                                {selectedList.map((product) => (
                                    <div
                                        className="bundle-summary-item"
                                        key={product.id}
                                    >
                                        <span>{product.name[language]}</span>
                                        <strong>
                                            {formatPrice(product.price)}
                                        </strong>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="bundle-total">
                            <span>{text.total}</span>
                            <strong>{formatPrice(totalPrice)}</strong>
                        </div>

                        <button
                            type="button"
                            className="primary-button bundle-add-button"
                            disabled={selectedList.length === 0}
                            onClick={addBundleToCart}
                        >
                            <ShoppingBag size={17} />
                            {text.addBundle}
                        </button>
                    </aside>
                </section>
            </main>

            {toast && <div className="product-toast">{toast}</div>}
        </div>
    );
}

