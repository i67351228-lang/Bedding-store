import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Check,
  Gift,
  Home as HomeIcon,
  PackageCheck,
  Search,
  Sparkles,
  Star,
  WandSparkles,
} from "lucide-react";

import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import CategoryCard from "../components/CategoryCard";
import { categories } from "../data/categories";
import { supabaseProductService } from "../services/supabaseProductService";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import type { Language, Product } from "../types";


const translations = {
  uz: {
    heroTitle: "Har kecha shirin orzu",
    heroText:
      "Yotoq uchun nafis, qulay va sifatli mahsulotlarni o‘zingizga moslab tanlang.",
    shopNow: "Kolleksiyani ko‘rish",
    discover: "O‘zingizga mosini toping",
    categories: "Kategoriyalar",
    featured: "Tanlangan mahsulotlar",
    newArrivals: "Yangi kolleksiya",
    viewAll: "Barchasini ko‘rish",
    specialTitle: "Sizga mos mahsulotni toping",
    specialText:
      "Bir nechta oddiy savolga javob bering va sizga mos yostiq yoki ko‘rpani toping.",
    startQuiz: "Testni boshlash",
    benefitsTitle: "Siz uchun o‘ylangan qulaylik",
    testimonialsTitle: "Mijozlarimiz fikri",
    newsletterTitle: "Yangiliklardan xabardor bo‘ling",
    newsletterText:
      "Yangi kolleksiyalar va maxsus takliflarni birinchilardan bo‘lib oling.",
    emailPlaceholder: "Elektron pochtangiz",
    subscribe: "Obuna bo‘lish",
    loading: "Mahsulotlar yuklanmoqda...",
    loadError: "Mahsulotlarni yuklashda xatolik yuz berdi.",
    features: [
      {
        title: "Uyqu testi",
        text: "Sizga mos mahsulotni bir necha savol orqali toping.",
        href: "/sleep-quiz",
      },
      {
        title: "Xonada ko‘rish",
        text: "Mahsulot yotoqxonangizda qanday ko‘rinishini tasavvur qiling.",
        href: "/catalog",
      },
      {
        title: "Rangni tanlash",
        text: "Turli ranglarni ko‘rib, o‘zingizga yoqqanini tanlang.",
        href: "/catalog",
      },
      {
        title: "Komplekt tuzish",
        text: "Yostiq, ko‘rpa va choyshabni o‘zingiz birlashtiring.",
        href: "/bundle-builder",
      },
      {
        title: "Uyqu tavsiyasi",
        text: "Mahsulotning yumshoqligi va faslga mosligini bilib oling.",
        href: "/sleep-quiz",
      },
      {
        title: "Sovg‘a rejimi",
        text: "Yaqinlaringiz uchun mos va chiroyli sovg‘ani toping.",
        href: "/gift-mode",
      },
      {
        title: "Solishtirish",
        text: "Bir nechta mahsulotni yonma-yon solishtiring.",
        href: "/compare",
      },
    ],
    benefits: [
      "Sifatli materiallar",
      "Nafis qadoqlash",
      "Tezkor yetkazib berish",
      "Sizga mos tanlov",
    ],
  },

  ru: {
    heroTitle: "Сладких снов каждую ночь",
    heroText:
      "Выбирайте красивые, удобные и качественные товары для вашей спальни.",
    shopNow: "Смотреть коллекцию",
    discover: "Найдите своё идеальное решение",
    categories: "Категории",
    featured: "Избранные товары",
    newArrivals: "Новая коллекция",
    viewAll: "Смотреть все",
    specialTitle: "Найдите товар для себя",
    specialText:
      "Ответьте на несколько вопросов и получите персональную рекомендацию.",
    startQuiz: "Начать тест",
    benefitsTitle: "Комфорт, созданный для вас",
    testimonialsTitle: "Отзывы клиентов",
    newsletterTitle: "Будьте в курсе новинок",
    newsletterText:
      "Получайте новости о коллекциях и специальные предложения.",
    emailPlaceholder: "Ваш email",
    subscribe: "Подписаться",
    loading: "Загрузка товаров...",
    loadError: "Не удалось загрузить товары.",
    features: [],
    benefits: [
      "Качественные материалы",
      "Элегантная упаковка",
      "Быстрая доставка",
      "Персональный выбор",
    ],
  },

  en: {
    heroTitle: "Sweet dreams every night",
    heroText:
      "Discover elegant, comfortable and quality products for your bedroom.",
    shopNow: "Explore collection",
    discover: "Find your perfect match",
    categories: "Categories",
    featured: "Featured products",
    newArrivals: "New collection",
    viewAll: "View all",
    specialTitle: "Find what suits you",
    specialText:
      "Answer a few simple questions and get a personalized recommendation.",
    startQuiz: "Start the quiz",
    benefitsTitle: "Comfort designed for you",
    testimonialsTitle: "What our customers say",
    newsletterTitle: "Stay in the know",
    newsletterText:
      "Be the first to discover new collections and special offers.",
    emailPlaceholder: "Your email address",
    subscribe: "Subscribe",
    loading: "Loading products...",
    loadError: "Failed to load products.",
    features: [],
    benefits: [
      "Quality materials",
      "Elegant packaging",
      "Fast delivery",
      "Personalized choice",
    ],
  },
};

const featureIcons = [
  Sparkles,
  HomeIcon,
  WandSparkles,
  PackageCheck,
  Star,
  Gift,
  Search,
];

export default function Home() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const [email, setEmail] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const cart = useCart();
  const favorites = useFavorites();

  const text = translations[language];

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        setLoadError("");

        const loadedProducts =
          await supabaseProductService.getAll();

        if (isMounted) {
          setProducts(loadedProducts);
        }
      } catch {
        if (isMounted) {
          setLoadError(translations[language].loadError);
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
  }, [language]);

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  function handleAddToCart(product: Product) {
    cart.addToCart(product);
  }

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim()) return;

    alert("Obuna bo‘lganingiz uchun rahmat!");
    setEmail("");
  }

  const featuredProducts = products.filter(
    (product) => product.isFeatured,
  );

  const newProducts = products.filter(
    (product) => product.isNew,
  );

  const featureItems =
    language === "uz"
      ? text.features
      : translations.uz.features;

  return (
    <div className="store-page">
      <Header
        language={language}
        cartCount={cart.itemCount}
        favoriteCount={favorites.favoriteIds.length}
        onLanguageChange={handleLanguageChange}
      />

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <span className="eyebrow">
              DOUCE NUIT • HOME TEXTILES
            </span>

            <h1>{text.heroTitle}</h1>

            <p>{text.heroText}</p>

            <div className="hero-actions">
              <a href="/catalog" className="primary-button">
                {text.shopNow}
                <ArrowRight size={17} />
              </a>

              <a href="/sleep-quiz" className="secondary-button">
                {text.discover}
              </a>
            </div>
          </div>

          <div className="hero-image-wrapper">
            <img
              src="https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1600&q=90"
              alt="Nafis yotoqxona interyeri"
              className="hero-image"
            />

            <div className="hero-note">
              <span>NEW</span>
              <strong>Soft living</strong>
              <small>Classic collection</small>
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">DISCOVER YOUR STYLE</span>
              <h2>{text.categories}</h2>
            </div>

            <a href="/catalog" className="text-link">
              {text.viewAll}
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="home-category-grid">
            {categories.slice(0, 4).map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                language={language}
              />
            ))}
          </div>
        </section>

        <section className="personal-choice-section">
          <div className="personal-choice-image">
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85"
              alt="Shinam yotoqxona"
            />
          </div>

          <div className="personal-choice-content">
            <span className="eyebrow">
              YOUR PERSONAL COMFORT
            </span>

            <h2>{text.specialTitle}</h2>

            <p>{text.specialText}</p>

            <a href="/sleep-quiz" className="primary-button">
              {text.startQuiz}
              <ArrowRight size={17} />
            </a>

            <div className="choice-points">
              <span>
                <Check size={16} />
                Yumshoqlik bo‘yicha
              </span>

              <span>
                <Check size={16} />
                Fasl bo‘yicha
              </span>

              <span>
                <Check size={16} />
                Byudjet bo‘yicha
              </span>
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CURATED FOR YOU</span>
              <h2>{text.featured}</h2>
            </div>

            <a href="/catalog" className="text-link">
              {text.viewAll}
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="product-grid">
            {isLoading ? (
              <p className="home-products-state">{text.loading}</p>
            ) : loadError ? (
              <p className="home-products-state home-products-error">
                {loadError}
              </p>
            ) : (
              featuredProducts.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                language={language}
                isFavorite={favorites.isFavorite(product.id)}
                onAddToCart={handleAddToCart}
                onToggleFavorite={favorites.toggleFavorite}
              />
              ))
            )}
          </div>
        </section>

        <section className="features-section">
          <div className="features-heading">
            <span className="eyebrow">MORE THAN A STORE</span>
            <h2>{text.benefitsTitle}</h2>
          </div>

          <div className="feature-grid">
            {featureItems.map((feature, index) => {
              const Icon = featureIcons[index];

              return (
                <a
                  href={feature.href}
                  className="feature-card"
                  key={feature.title}
                >
                  <span className="feature-icon">
                    <Icon size={21} strokeWidth={1.5} />
                  </span>

                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>

                  <span className="feature-arrow">
                    <ArrowRight size={16} />
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <section className="home-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">JUST ARRIVED</span>
              <h2>{text.newArrivals}</h2>
            </div>

            <a href="/catalog" className="text-link">
              {text.viewAll}
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="product-grid">
            {isLoading ? (
              <p className="home-products-state">{text.loading}</p>
            ) : loadError ? (
              <p className="home-products-state home-products-error">
                {loadError}
              </p>
            ) : (
              newProducts.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                language={language}
                isFavorite={favorites.isFavorite(product.id)}
                onAddToCart={handleAddToCart}
                onToggleFavorite={favorites.toggleFavorite}
              />
              ))
            )}
          </div>
        </section>

        <section className="benefits-section">
          <div className="benefits-intro">
            <span className="eyebrow">WHY DOUCE NUIT</span>
            <h2>{text.benefitsTitle}</h2>
          </div>

          <div className="benefits-list">
            {text.benefits.map((benefit, index) => (
              <div className="benefit-item" key={benefit}>
                <span>0{index + 1}</span>
                <p>{benefit}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="testimonials-section">
          <div className="section-heading centered-heading">
            <div>
              <span className="eyebrow">KIND WORDS</span>
              <h2>{text.testimonialsTitle}</h2>
            </div>
          </div>

          <div className="testimonial-grid">
            <article className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p>
                “Yostiq juda qulay va chiroyli qadoqlangan.”
              </p>
              <strong>— Madina, Toshkent</strong>
            </article>

            <article className="testimonial-card testimonial-highlight">
              <div className="stars">★★★★★</div>
              <p>
                “Komplekt tuzish funksiyasi juda yoqdi.”
              </p>
              <strong>— Nilufar, Samarqand</strong>
            </article>

            <article className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p>
                “Sovg‘a tanlash rejimi juda foydali ekan.”
              </p>
              <strong>— Aziza, Buxoro</strong>
            </article>
          </div>
        </section>

        <section className="newsletter-section">
          <div>
            <span className="eyebrow">STAY INSPIRED</span>
            <h2>{text.newsletterTitle}</h2>
            <p>{text.newsletterText}</p>
          </div>

          <form
            className="newsletter-form"
            onSubmit={handleSubscribe}
          >
            <input
              type="email"
              value={email}
              placeholder={text.emailPlaceholder}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />

            <button type="submit" className="primary-button">
              {text.subscribe}
              <ArrowRight size={17} />
            </button>
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <div>
          <a href="/" className="footer-logo">
            <span>☾</span> Douce Nuit
          </a>

          <p>Har kecha shirin orzu.</p>
        </div>

        <div className="footer-links">
          <a href="/catalog">Katalog</a>
          <a href="/about">Biz haqimizda</a>
          <a href="/delivery">Yetkazib berish</a>
          <a href="/contact">Aloqa</a>
        </div>

        <div className="footer-socials">
          <a href="#">Instagram</a>
          <a href="#">Telegram</a>
        </div>
      </footer>
    </div>
  );
}
