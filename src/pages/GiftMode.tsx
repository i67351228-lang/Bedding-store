import { useMemo, useState } from "react";
import {
  ArrowRight,
  Gift,
  Heart,
  Sparkles,
} from "lucide-react";

import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import type { Language, Product } from "../types";

const giftText = {
  uz: {
    eyebrow: "DOUCE NUIT • SOVG‘A TANLASH",
    title: "Yaqin insoningiz uchun sovg‘a toping",
    description:
      "Bir nechta savolga javob bering. Biz sizga mos va nafis sovg‘alarni tavsiya qilamiz.",
    recipient: "Sovg‘a kim uchun?",
    woman: "Ayol kishi uchun",
    man: "Erkak kishi uchun",
    couple: "Juftlik uchun",
    family: "Oila uchun",
    occasion: "Qaysi vaziyat uchun?",
    wedding: "To‘y yoki yangi uy",
    birthday: "Tug‘ilgan kun",
    holiday: "Bayram uchun",
    justBecause: "Shunchaki sovg‘a",
    budget: "Byudjetingiz",
    affordable: "Tejamkor",
    medium: "O‘rtacha",
    premium: "Premium",
    show: "Sovg‘alarni ko‘rsatish",
    results: "Siz uchun tanlangan sovg‘alar",
    resultText:
      "Tanlovingiz asosida quyidagi sovg‘alarni tavsiya qilamiz.",
    restart: "Qaytadan tanlash",
    noResults: "Mos sovg‘a topilmadi",
    catalog: "Katalogga o‘tish",
    added: "Savatga qo‘shildi",
  },

  ru: {
    eyebrow: "DOUCE NUIT • ВЫБОР ПОДАРКА",
    title: "Найдите подарок для близкого человека",
    description:
      "Ответьте на несколько вопросов, и мы подберём элегантные подарки.",
    recipient: "Для кого подарок?",
    woman: "Для женщины",
    man: "Для мужчины",
    couple: "Для пары",
    family: "Для семьи",
    occasion: "По какому случаю?",
    wedding: "Свадьба или новый дом",
    birthday: "День рождения",
    holiday: "Праздник",
    justBecause: "Просто подарок",
    budget: "Ваш бюджет",
    affordable: "Экономичный",
    medium: "Средний",
    premium: "Премиальный",
    show: "Показать подарки",
    results: "Подарки для вас",
    resultText:
      "На основе вашего выбора мы рекомендуем следующие подарки.",
    restart: "Выбрать заново",
    noResults: "Подходящий подарок не найден",
    catalog: "Перейти в каталог",
    added: "Добавлено в корзину",
  },

  en: {
    eyebrow: "DOUCE NUIT • GIFT MODE",
    title: "Find a gift for someone special",
    description:
      "Answer a few questions and we will recommend elegant gifts for you.",
    recipient: "Who is the gift for?",
    woman: "For a woman",
    man: "For a man",
    couple: "For a couple",
    family: "For a family",
    occasion: "What is the occasion?",
    wedding: "Wedding or new home",
    birthday: "Birthday",
    holiday: "Holiday",
    justBecause: "Just because",
    budget: "Your budget",
    affordable: "Affordable",
    medium: "Medium",
    premium: "Premium",
    show: "Show gifts",
    results: "Gifts selected for you",
    resultText:
      "Based on your choices, we recommend these gifts.",
    restart: "Choose again",
    noResults: "No suitable gift found",
    catalog: "Go to catalog",
    added: "Added to cart",
  },
};

type Recipient = "woman" | "man" | "couple" | "family";
type Occasion =
  | "wedding"
  | "birthday"
  | "holiday"
  | "justBecause";
type Budget = "affordable" | "medium" | "premium";

export default function GiftMode() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const [recipient, setRecipient] =
    useState<Recipient | "">("");
  const [occasion, setOccasion] =
    useState<Occasion | "">("");
  const [budget, setBudget] =
    useState<Budget | "">("");
  const [showResults, setShowResults] = useState(false);
  const [toast, setToast] = useState("");

  const cart = useCart();
  const favorites = useFavorites();
  const text = giftText[language];

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  function showToast(message: string) {
    setToast(message);

    window.setTimeout(() => {
      setToast("");
    }, 2200);
  }

  function calculateScore(product: Product) {
    let score = 0;

    if (product.category === "gifts") {
      score += 8;
    }

    if (product.category === "sets") {
      score += 5;
    }

    if (product.category === "blankets") {
      score += 3;
    }

    if (recipient === "couple" && product.category === "sets") {
      score += 5;
    }

    if (recipient === "family" && product.category === "sets") {
      score += 4;
    }

    if (occasion === "wedding" && product.category === "sets") {
      score += 5;
    }

    if (occasion === "birthday" && product.isNew) {
      score += 2;
    }

    if (occasion === "holiday" && product.isSale) {
      score += 2;
    }

    if (budget === "affordable" && product.price <= 300000) {
      score += 5;
    }

    if (
      budget === "medium" &&
      product.price > 300000 &&
      product.price <= 600000
    ) {
      score += 5;
    }

    if (budget === "premium" && product.price > 600000) {
      score += 5;
    }

    return score;
  }

  const recommendations = useMemo(() => {
    if (!showResults) {
      return [];
    }

    return products
      .filter((product) => product.isActive)
      .map((product) => ({
        product,
        score: calculateScore(product),
      }))
      .sort((a, b) => b.score - a.score)
      .filter((item) => item.score > 0)
      .slice(0, 4)
      .map((item) => item.product);
  }, [showResults, recipient, occasion, budget]);

  function handleShowResults() {
    if (!recipient || !occasion || !budget) {
      return;
    }

    setShowResults(true);
  }

  function restart() {
    setRecipient("");
    setOccasion("");
    setBudget("");
    setShowResults(false);
  }

  function addToCart(product: Product) {
    cart.addToCart(product);
    showToast(text.added);
  }

  function OptionButton({
    selected,
    label,
    onClick,
  }: {
    selected: boolean;
    label: string;
    onClick: () => void;
  }) {
    return (
      <button
        type="button"
        className={`gift-option ${
          selected ? "gift-option-active" : ""
        }`}
        onClick={onClick}
      >
        <span className="gift-option-circle">
          {selected && <Sparkles size={14} />}
        </span>

        <span>{label}</span>
      </button>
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
        <section className="gift-intro">
          <div className="gift-intro-icon">
            <Gift size={27} />
          </div>

          <span className="eyebrow">{text.eyebrow}</span>

          <h1>{text.title}</h1>

          <p>{text.description}</p>
        </section>

        {!showResults ? (
          <section className="gift-form">
            <div className="gift-question">
              <h2>{text.recipient}</h2>

              <div className="gift-options-grid">
                <OptionButton
                  label={text.woman}
                  selected={recipient === "woman"}
                  onClick={() => setRecipient("woman")}
                />

                <OptionButton
                  label={text.man}
                  selected={recipient === "man"}
                  onClick={() => setRecipient("man")}
                />

                <OptionButton
                  label={text.couple}
                  selected={recipient === "couple"}
                  onClick={() => setRecipient("couple")}
                />

                <OptionButton
                  label={text.family}
                  selected={recipient === "family"}
                  onClick={() => setRecipient("family")}
                />
              </div>
            </div>

            <div className="gift-question">
              <h2>{text.occasion}</h2>

              <div className="gift-options-grid">
                <OptionButton
                  label={text.wedding}
                  selected={occasion === "wedding"}
                  onClick={() => setOccasion("wedding")}
                />

                <OptionButton
                  label={text.birthday}
                  selected={occasion === "birthday"}
                  onClick={() => setOccasion("birthday")}
                />

                <OptionButton
                  label={text.holiday}
                  selected={occasion === "holiday"}
                  onClick={() => setOccasion("holiday")}
                />

                <OptionButton
                  label={text.justBecause}
                  selected={occasion === "justBecause"}
                  onClick={() => setOccasion("justBecause")}
                />
              </div>
            </div>

            <div className="gift-question">
              <h2>{text.budget}</h2>

              <div className="gift-options-grid gift-budget-grid">
                <OptionButton
                  label={text.affordable}
                  selected={budget === "affordable"}
                  onClick={() => setBudget("affordable")}
                />

                <OptionButton
                  label={text.medium}
                  selected={budget === "medium"}
                  onClick={() => setBudget("medium")}
                />

                <OptionButton
                  label={text.premium}
                  selected={budget === "premium"}
                  onClick={() => setBudget("premium")}
                />
              </div>
            </div>

            <button
              type="button"
              className="primary-button gift-submit-button"
              disabled={!recipient || !occasion || !budget}
              onClick={handleShowResults}
            >
              {text.show}
              <ArrowRight size={17} />
            </button>
          </section>
        ) : (
          <section className="gift-results">
            <div className="gift-results-heading">
              <div>
                <span className="eyebrow">{text.eyebrow}</span>
                <h2>{text.results}</h2>
                <p>{text.resultText}</p>
              </div>

              <button
                type="button"
                className="gift-restart-button"
                onClick={restart}
              >
                {text.restart}
              </button>
            </div>

            {recommendations.length > 0 ? (
              <div className="product-grid">
                {recommendations.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    language={language}
                    isFavorite={favorites.isFavorite(
                      product.id,
                    )}
                    onAddToCart={() => addToCart(product)}
                    onToggleFavorite={
                      favorites.toggleFavorite
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="gift-empty">
                <h2>{text.noResults}</h2>

                <a href="/catalog" className="primary-button">
                  {text.catalog}
                </a>
              </div>
            )}
          </section>
        )}
      </main>

      {toast && <div className="product-toast">{toast}</div>}
    </div>
  );
}
