import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Save } from "lucide-react";

import { supabaseAdminProductService } from "../../services/supabaseAdminProductService";
import type {
  Language,
  Product,
  ProductCategory,
} from "../../types";

type AdminProductFormProps = {
  language: Language;
  productId?: number;
};

type LocalizedText = {
  uz: string;
  ru: string;
  en: string;
};

type ProductFormState = {
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  category: ProductCategory;
  price: string;
  oldPrice: string;
  stock: string;
  images: string;
  colors: string;
  sizes: string;
  material: LocalizedText;
  softness: Product["softness"];
  season: Product["season"];
  rating: string;
  reviewCount: string;
  isFeatured: boolean;
  isNew: boolean;
  isSale: boolean;
  isActive: boolean;
};

const pageText = {
  uz: {
    back: "Mahsulotlarga qaytish",
    addTitle: "Yangi mahsulot qo‘shish",
    editTitle: "Mahsulotni tahrirlash",
    basic: "Asosiy ma’lumotlar",
    nameUz: "O‘zbekcha nom",
    nameRu: "Ruscha nom",
    nameEn: "Inglizcha nom",
    slug: "Slug",
    descriptionUz: "O‘zbekcha tavsif",
    descriptionRu: "Ruscha tavsif",
    descriptionEn: "Inglizcha tavsif",
    category: "Kategoriya",
    price: "Narx",
    oldPrice: "Eski narx",
    stock: "Qoldiq",
    images: "Rasm URL manzillari",
    imagesHint: "Bir nechta URL’ni vergul bilan ajrating",
    colors: "Ranglar",
    sizes: "O‘lchamlar",
    material: "Material",
    materialUz: "Material — o‘zbekcha",
    materialRu: "Material — ruscha",
    materialEn: "Material — inglizcha",
    options: "Mahsulot xususiyatlari",
    softness: "Yumshoqlik",
    season: "Fasl",
    rating: "Reyting",
    reviews: "Fikrlar soni",
    active: "Mahsulot aktiv",
    featured: "Tanlangan mahsulot",
    newProduct: "Yangi mahsulot",
    sale: "Chegirmadagi mahsulot",
    save: "Saqlash",
    required: "Majburiy maydon",
    saved: "Mahsulot saqlandi",
    categories: {
      pillows: "Yostiqlar",
      duvets: "Ko‘rpalar",
      "bed-linen": "Choyshablar",
      sets: "Komplektlar",
      blankets: "Adyollar",
      kids: "Bolalar uchun",
      gifts: "Sovg‘alar",
    },
    soft: "Yumshoq",
    medium: "O‘rtacha",
    firm: "Qattiq",
    summer: "Yozgi",
    winter: "Qishki",
    all: "Barcha fasllar",
  },
  ru: {
    back: "Вернуться к товарам",
    addTitle: "Добавить товар",
    editTitle: "Редактировать товар",
    basic: "Основная информация",
    nameUz: "Название на узбекском",
    nameRu: "Название на русском",
    nameEn: "Название на английском",
    slug: "Slug",
    descriptionUz: "Описание на узбекском",
    descriptionRu: "Описание на русском",
    descriptionEn: "Описание на английском",
    category: "Категория",
    price: "Цена",
    oldPrice: "Старая цена",
    stock: "Остаток",
    images: "URL изображений",
    imagesHint: "Разделяйте несколько URL запятыми",
    colors: "Цвета",
    sizes: "Размеры",
    material: "Материал",
    materialUz: "Материал — узбекский",
    materialRu: "Материал — русский",
    materialEn: "Материал — английский",
    options: "Характеристики товара",
    softness: "Мягкость",
    season: "Сезон",
    rating: "Рейтинг",
    reviews: "Количество отзывов",
    active: "Товар активен",
    featured: "Рекомендуемый товар",
    newProduct: "Новый товар",
    sale: "Товар со скидкой",
    save: "Сохранить",
    required: "Обязательное поле",
    saved: "Товар сохранён",
    categories: {
      pillows: "Подушки",
      duvets: "Одеяла",
      "bed-linen": "Постельное бельё",
      sets: "Комплекты",
      blankets: "Пледы",
      kids: "Детские товары",
      gifts: "Подарки",
    },
    soft: "Мягкий",
    medium: "Средний",
    firm: "Плотный",
    summer: "Летний",
    winter: "Зимний",
    all: "Все сезоны",
  },
  en: {
    back: "Back to products",
    addTitle: "Add new product",
    editTitle: "Edit product",
    basic: "Basic information",
    nameUz: "Uzbek name",
    nameRu: "Russian name",
    nameEn: "English name",
    slug: "Slug",
    descriptionUz: "Uzbek description",
    descriptionRu: "Russian description",
    descriptionEn: "English description",
    category: "Category",
    price: "Price",
    oldPrice: "Old price",
    stock: "Stock",
    images: "Image URLs",
    imagesHint: "Separate multiple URLs with commas",
    colors: "Colors",
    sizes: "Sizes",
    material: "Material",
    materialUz: "Material — Uzbek",
    materialRu: "Material — Russian",
    materialEn: "Material — English",
    options: "Product options",
    softness: "Softness",
    season: "Season",
    rating: "Rating",
    reviews: "Review count",
    active: "Product is active",
    featured: "Featured product",
    newProduct: "New product",
    sale: "Sale product",
    save: "Save",
    required: "Required field",
    saved: "Product saved",
    categories: {
      pillows: "Pillows",
      duvets: "Duvets",
      "bed-linen": "Bed linen",
      sets: "Sets",
      blankets: "Blankets",
      kids: "Kids",
      gifts: "Gifts",
    },
    soft: "Soft",
    medium: "Medium",
    firm: "Firm",
    summer: "Summer",
    winter: "Winter",
    all: "All seasons",
  },
};

const categories: ProductCategory[] = [
  "pillows",
  "duvets",
  "bed-linen",
  "sets",
  "blankets",
  "kids",
  "gifts",
];

function emptyForm(): ProductFormState {
  return {
    slug: "",
    name: { uz: "", ru: "", en: "" },
    description: { uz: "", ru: "", en: "" },
    category: "pillows",
    price: "",
    oldPrice: "",
    stock: "0",
    images: "",
    colors: "Oq",
    sizes: "Standart",
    material: { uz: "", ru: "", en: "" },
    softness: "medium",
    season: "all",
    rating: "5",
    reviewCount: "0",
    isFeatured: false,
    isNew: true,
    isSale: false,
    isActive: true,
  };
}

function productToForm(product: Product): ProductFormState {
  return {
    slug: product.slug,
    name: product.name,
    description: product.description,
    category: product.category,
    price: String(product.price),
    oldPrice: product.oldPrice ? String(product.oldPrice) : "",
    stock: String(product.stock),
    images: product.images.join(", "),
    colors: product.colors.join(", "),
    sizes: product.sizes.join(", "),
    material: product.material,
    softness: product.softness,
    season: product.season,
    rating: String(product.rating),
    reviewCount: String(product.reviewCount),
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isSale: product.isSale,
    isActive: product.isActive,
  };
}

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function AdminProductForm({
  language,
  productId,
}: AdminProductFormProps) {
  const labels = pageText[language];
  const [existingProduct, setExistingProduct] =
    useState<Product | undefined>();
  const [form, setForm] = useState<ProductFormState>(
    emptyForm,
  );
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(
    productId !== undefined,
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      if (productId === undefined) {
        setExistingProduct(undefined);
        setForm(emptyForm());
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const product =
          await supabaseAdminProductService.getById(productId);

        if (!isMounted) {
          return;
        }

        if (!product) {
          setError(labels.required);
          setExistingProduct(undefined);
          return;
        }

        setExistingProduct(product);
        setForm(productToForm(product));
      } catch {
        if (isMounted) {
          setError("Mahsulotni yuklashda xatolik yuz berdi.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  function updateField<K extends keyof ProductFormState>(
    field: K,
    value: ProductFormState[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateLocalized(
    group: "name" | "description" | "material",
    languageKey: Language,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [group]: {
        ...current[group],
        [languageKey]: value,
      },
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    if (
      !form.name.uz.trim() ||
      !form.name.ru.trim() ||
      !form.name.en.trim() ||
      !form.slug.trim() ||
      !form.price.trim() ||
      !form.images.trim()
    ) {
      setError(labels.required);
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      setError(labels.required);
      return;
    }

    const product: Product = {
      id: existingProduct?.id ?? 0,
      slug: form.slug.trim().toLowerCase(),
      name: {
        uz: form.name.uz.trim(),
        ru: form.name.ru.trim(),
        en: form.name.en.trim(),
      },
      description: {
        uz: form.description.uz.trim(),
        ru: form.description.ru.trim(),
        en: form.description.en.trim(),
      },
      category: form.category,
      price,
      oldPrice: form.oldPrice
        ? Number(form.oldPrice)
        : undefined,
      stock: Number(form.stock) || 0,
      images: splitList(form.images),
      colors: splitList(form.colors),
      sizes: splitList(form.sizes),
      material: {
        uz: form.material.uz.trim(),
        ru: form.material.ru.trim(),
        en: form.material.en.trim(),
      },
      softness: form.softness,
      season: form.season,
      rating: Number(form.rating) || 0,
      reviewCount: Number(form.reviewCount) || 0,
      isFeatured: form.isFeatured,
      isNew: form.isNew,
      isSale: form.isSale,
      isActive: form.isActive,
    };

    try {
      setIsSaving(true);

      if (existingProduct) {
        await supabaseAdminProductService.update(product);
      } else {
        await supabaseAdminProductService.create(product);
      }

      alert(labels.saved);
      window.location.href = "/admin/products";
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Mahsulotni saqlashda xatolik yuz berdi.";

      setError(message);
      console.error(
        "Mahsulotni saqlash xatosi:",
        caughtError,
      );
    } finally {

      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="admin-product-form-page">
        <p>{labels.basic}...</p>
      </div>
    );
  }

  return (
    <div className="admin-product-form-page">
      <a href="/admin/products" className="admin-back-link">
        <ArrowLeft size={16} />
        {labels.back}
      </a>

      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            DOUCE NUIT • PRODUCTS
          </span>
          <h1>
            {existingProduct
              ? labels.editTitle
              : labels.addTitle}
          </h1>
        </div>
      </div>

      <form
        className="admin-product-form"
        onSubmit={handleSubmit}
      >
        {error && (
          <div className="admin-form-error">{error}</div>
        )}

        <section className="admin-panel-card admin-form-section">
          <h2>{labels.basic}</h2>

          <div className="admin-form-grid">
            <label className="admin-form-field">
              <span>{labels.nameUz}</span>
              <input
                value={form.name.uz}
                onChange={(event) =>
                  updateLocalized("name", "uz", event.target.value)
                }
              />
            </label>

            <label className="admin-form-field">
              <span>{labels.nameRu}</span>
              <input
                value={form.name.ru}
                onChange={(event) =>
                  updateLocalized("name", "ru", event.target.value)
                }
              />
            </label>

            <label className="admin-form-field">
              <span>{labels.nameEn}</span>
              <input
                value={form.name.en}
                onChange={(event) =>
                  updateLocalized("name", "en", event.target.value)
                }
              />
            </label>

            <label className="admin-form-field">
              <span>{labels.slug}</span>
              <input
                value={form.slug}
                onChange={(event) =>
                  updateField("slug", event.target.value)
                }
                placeholder="klassik-yostigi"
              />
            </label>

            <label className="admin-form-field admin-form-field-full">
              <span>{labels.descriptionUz}</span>
              <textarea
                value={form.description.uz}
                onChange={(event) =>
                  updateLocalized("description", "uz", event.target.value)
                }
                rows={3}
              />
            </label>

            <label className="admin-form-field admin-form-field-full">
              <span>{labels.descriptionRu}</span>
              <textarea
                value={form.description.ru}
                onChange={(event) =>
                  updateLocalized("description", "ru", event.target.value)
                }
                rows={3}
              />
            </label>

            <label className="admin-form-field admin-form-field-full">
              <span>{labels.descriptionEn}</span>
              <textarea
                value={form.description.en}
                onChange={(event) =>
                  updateLocalized("description", "en", event.target.value)
                }
                rows={3}
              />
            </label>
          </div>
        </section>

        <section className="admin-panel-card admin-form-section">
          <h2>{labels.category}</h2>
          <div className="admin-form-grid">
            <label className="admin-form-field">
              <span>{labels.category}</span>
              <select
                value={form.category}
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target.value as ProductCategory,
                  )
                }
              >
                {categories.map((category) => (
                  <option value={category} key={category}>
                    {labels.categories[category]}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-form-field">
              <span>{labels.price}</span>
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(event) =>
                  updateField("price", event.target.value)
                }
              />
            </label>

            <label className="admin-form-field">
              <span>{labels.oldPrice}</span>
              <input
                type="number"
                min="0"
                value={form.oldPrice}
                onChange={(event) =>
                  updateField("oldPrice", event.target.value)
                }
              />
            </label>

            <label className="admin-form-field">
              <span>{labels.stock}</span>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(event) =>
                  updateField("stock", event.target.value)
                }
              />
            </label>

            <label className="admin-form-field admin-form-field-full">
              <span>{labels.images}</span>
              <input
                value={form.images}
                onChange={(event) =>
                  updateField("images", event.target.value)
                }
                placeholder="https://...jpg, https://...jpg"
              />
              <small>{labels.imagesHint}</small>
            </label>

            <label className="admin-form-field">
              <span>{labels.colors}</span>
              <input
                value={form.colors}
                onChange={(event) =>
                  updateField("colors", event.target.value)
                }
                placeholder="Oq, Bej, Krem"
              />
            </label>

            <label className="admin-form-field">
              <span>{labels.sizes}</span>
              <input
                value={form.sizes}
                onChange={(event) =>
                  updateField("sizes", event.target.value)
                }
                placeholder="Standart, 50x70"
              />
            </label>
          </div>
        </section>

        <section className="admin-panel-card admin-form-section">
          <h2>{labels.options}</h2>
          <div className="admin-form-grid">
            <label className="admin-form-field">
              <span>{labels.materialUz}</span>
              <input
                value={form.material.uz}
                onChange={(event) =>
                  updateLocalized("material", "uz", event.target.value)
                }
              />
            </label>
            <label className="admin-form-field">
              <span>{labels.materialRu}</span>
              <input
                value={form.material.ru}
                onChange={(event) =>
                  updateLocalized("material", "ru", event.target.value)
                }
              />
            </label>
            <label className="admin-form-field">
              <span>{labels.materialEn}</span>
              <input
                value={form.material.en}
                onChange={(event) =>
                  updateLocalized("material", "en", event.target.value)
                }
              />
            </label>
            <label className="admin-form-field">
              <span>{labels.softness}</span>
              <select
                value={form.softness}
                onChange={(event) =>
                  updateField(
                    "softness",
                    event.target.value as Product["softness"],
                  )
                }
              >
                <option value="soft">{labels.soft}</option>
                <option value="medium">{labels.medium}</option>
                <option value="firm">{labels.firm}</option>
              </select>
            </label>
            <label className="admin-form-field">
              <span>{labels.season}</span>
              <select
                value={form.season}
                onChange={(event) =>
                  updateField(
                    "season",
                    event.target.value as Product["season"],
                  )
                }
              >
                <option value="all">{labels.all}</option>
                <option value="summer">{labels.summer}</option>
                <option value="winter">{labels.winter}</option>
              </select>
            </label>
            <label className="admin-form-field">
              <span>{labels.rating}</span>
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={(event) =>
                  updateField("rating", event.target.value)
                }
              />
            </label>
            <label className="admin-form-field">
              <span>{labels.reviews}</span>
              <input
                type="number"
                min="0"
                value={form.reviewCount}
                onChange={(event) =>
                  updateField("reviewCount", event.target.value)
                }
              />
            </label>
          </div>

          <div className="admin-checkbox-grid">
            <label><input type="checkbox" checked={form.isActive} onChange={(event) => updateField("isActive", event.target.checked)} />{labels.active}</label>
            <label><input type="checkbox" checked={form.isFeatured} onChange={(event) => updateField("isFeatured", event.target.checked)} />{labels.featured}</label>
            <label><input type="checkbox" checked={form.isNew} onChange={(event) => updateField("isNew", event.target.checked)} />{labels.newProduct}</label>
            <label><input type="checkbox" checked={form.isSale} onChange={(event) => updateField("isSale", event.target.checked)} />{labels.sale}</label>
          </div>
        </section>

        <button
          type="submit"
          className="admin-submit-button"
          disabled={isSaving}
        >
          <Save size={16} />
          {isSaving ? `${labels.save}...` : labels.save}
        </button>
      </form>
    </div>
  );
}
