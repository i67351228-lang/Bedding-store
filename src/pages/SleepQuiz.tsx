import { useMemo, useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";

import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";
import { useCart } from "../hooks/useCart";
import { useFavorites } from "../hooks/useFavorites";
import {
  getSavedLanguage,
  saveLanguage,
} from "../services/storageService";
import type {
  Language,
  Product,
  QuizAnswers,
} from "../types";

const quizText = {
  uz: {
    eyebrow: "DOUCE NUIT • SHAXSIY TANLOV",
    title: "Sizga mosini toping",
    intro:
      "Bir nechta savolga javob bering. Biz sizga mos mahsulotlarni tavsiya qilamiz.",
    next: "Keyingi savol",
    back: "Orqaga",
    result: "Siz uchun tavsiyalar",
    resultText:
      "Javoblaringiz asosida sizga eng mos mahsulotlarni tanladik.",
    restart: "Testni qayta boshlash",
    addToCart: "Savatga qo‘shish",
    question: "Savol",
    of: "dan",
    temperatureQuestion: "Uxlaganda o‘zingizni qanday his qilasiz?",
    cold: "Tez sovqotaman",
    normal: "Odatda normal",
    hot: "Tez isib ketaman",
    softnessQuestion: "Qanday yostiqni yoqtirasiz?",
    soft: "Juda yumshoq",
    medium: "O‘rtacha yumshoq",
    firm: "Qattiqroq",
    purposeQuestion: "Mahsulot kim uchun?",
    daily: "O‘zim uchun",
    gift: "Sovg‘a uchun",
    kids: "Bola uchun",
    budgetQuestion: "Byudjetingiz qanday?",
    low: "Tejamkor",
    mediumBudget: "O‘rtacha",
    premium: "Premium",
    noResults: "Mos mahsulot topilmadi",
    catalog: "Katalogga o‘tish",
    added: "Savatga qo‘shildi",
  },

  ru: {
    eyebrow: "DOUCE NUIT • ПОДБОР",
    title: "Найдите своё идеальное решение",
    intro:
      "Ответьте на несколько вопросов, и мы подберём подходящие товары.",
    next: "Следующий вопрос",
    back: "Назад",
    result: "Рекомендации для вас",
    resultText:
      "На основе ваших ответов мы подобрали подходящие товары.",
    restart: "Пройти заново",
    addToCart: "Добавить в корзину",
    question: "Вопрос",
    of: "из",
    temperatureQuestion: "Как вы чувствуете себя во время сна?",
    cold: "Мне часто холодно",
    normal: "Обычно комфортно",
    hot: "Мне часто жарко",
    softnessQuestion: "Какую подушку вы предпочитаете?",
    soft: "Очень мягкую",
    medium: "Средней мягкости",
    firm: "Плотную",
    purposeQuestion: "Для кого выбираете товар?",
    daily: "Для себя",
    gift: "В подарок",
    kids: "Для ребёнка",
    budgetQuestion: "Какой у вас бюджет?",
    low: "Экономичный",
    mediumBudget: "Средний",
    premium: "Премиальный",
    noResults: "Подходящих товаров не найдено",
    catalog: "Перейти в каталог",
    added: "Добавлено в корзину",
  },

  en: {
    eyebrow: "DOUCE NUIT • PERSONAL PICK",
    title: "Find your perfect match",
    intro:
      "Answer a few questions and we will recommend products for you.",
    next: "Next question",
    back: "Back",
    result: "Recommendations for you",
    resultText:
      "Based on your answers, we selected the most suitable products.",
    restart: "Start again",
    addToCart: "Add to cart",
    question: "Question",
    of: "of",
    temperatureQuestion: "How do you feel while sleeping?",
    cold: "I often feel cold",
    normal: "Usually comfortable",
    hot: "I often feel hot",
    softnessQuestion: "What kind of pillow do you prefer?",
    soft: "Very soft",
    medium: "Medium softness",
    firm: "Firm",
    purposeQuestion: "Who is the product for?",
    daily: "For myself",
    gift: "As a gift",
    kids: "For a child",
    budgetQuestion: "What is your budget?",
    low: "Affordable",
    mediumBudget: "Medium",
    premium: "Premium",
    noResults: "No matching products found",
    catalog: "Go to catalog",
    added: "Added to cart",
  },
};

type QuizStep = "temperature" | "softness" | "purpose" | "budget";

const steps: QuizStep[] = [
  "temperature",
  "softness",
  "purpose",
  "budget",
];

const defaultAnswers: Partial<QuizAnswers> = {};

export default function SleepQuiz() {
  const [language, setLanguage] =
    useState<Language>(getSavedLanguage);

  const [step, setStep] = useState(0);
  const [answers, setAnswers] =
    useState<Partial<QuizAnswers>>(defaultAnswers);
  const [isFinished, setIsFinished] = useState(false);
  const [toast, setToast] = useState("");

  const cart = useCart();
  const favorites = useFavorites();
  const text = quizText[language];

  function handleLanguageChange(nextLanguage: Language) {
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }

  function selectAnswer(
    field: keyof QuizAnswers,
    value: QuizAnswers[typeof field],
  ) {
    setAnswers((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function nextStep() {
    if (step < steps.length - 1) {
      setStep((current) => current + 1);
    } else {
      setIsFinished(true);
    }
  }

  function previousStep() {
    setStep((current) => Math.max(current - 1, 0));
  }

  function restartQuiz() {
    setStep(0);
    setAnswers({});
    setIsFinished(false);
  }

  function showToast(message: string) {
    setToast(message);

    window.setTimeout(() => {
      setToast("");
    }, 2200);
  }

  function addProduct(product: Product) {
    cart.addToCart(product);
    showToast(text.added);
  }

  const recommendations = useMemo(() => {
    if (!isFinished) {
      return [];
    }

    const scoredProducts = products
      .filter((product) => product.isActive)
      .map((product) => {
        let score = 0;

        if (
          answers.pillowSoftness &&
          product.softness === answers.pillowSoftness
        ) {
          score += 4;
        }

        if (
          answers.sleepingTemperature === "hot" &&
          product.season === "summer"
        ) {
          score += 3;
        }

        if (
          answers.sleepingTemperature === "cold" &&
          product.season === "winter"
        ) {
          score += 3;
        }

        if (
          answers.sleepingTemperature === "normal" &&
          product.season === "all"
        ) {
          score += 2;
        }

        if (
          answers.purpose === "kids" &&
          product.category === "kids"
        ) {
          score += 7;
        }

        if (
          answers.purpose === "gift" &&
          product.category === "gifts"
        ) {
          score += 7;
        }

        if (
          answers.purpose === "daily" &&
          ["pillows", "duvets", "bed-linen", "sets"].includes(
            product.category,
          )
        ) {
          score += 2;
        }

        if (
          answers.budget === "low" &&
          product.price <= 250000
        ) {
          score += 4;
        }

        if (
          answers.budget === "medium" &&
          product.price > 250000 &&
          product.price <= 550000
        ) {
          score += 4;
        }

        if (
          answers.budget === "premium" &&
          product.price > 550000
        ) {
          score += 4;
        }

        return {
          product,
          score,
        };
      })
      .sort((a, b) => b.score - a.score);

    return scoredProducts
      .filter((item) => item.score > 0)
      .slice(0, 4)
      .map((item) => item.product);
  }, [answers, isFinished]);

  function getCurrentQuestion() {
    if (steps[step] === "temperature") {
      return {
        title: text.temperatureQuestion,
        field: "sleepingTemperature" as const,
        options: [
          {
            value: "cold" as const,
            label: text.cold,
          },
          {
            value: "normal" as const,
            label: text.normal,
          },
          {
            value: "hot" as const,
            label: text.hot,
          },
        ],
      };
    }

    if (steps[step] === "softness") {
      return {
        title: text.softnessQuestion,
        field: "pillowSoftness" as const,
        options: [
          {
            value: "soft" as const,
            label: text.soft,
          },
          {
            value: "medium" as const,
            label: text.medium,
          },
          {
            value: "firm" as const,
            label: text.firm,
          },
        ],
      };
    }

    if (steps[step] === "purpose") {
      return {
        title: text.purposeQuestion,
        field: "purpose" as const,
        options: [
          {
            value: "daily" as const,
            label: text.daily,
          },
          {
            value: "gift" as const,
            label: text.gift,
          },
          {
            value: "kids" as const,
            label: text.kids,
          },
        ],
      };
    }

    return {
      title: text.budgetQuestion,
      field: "budget" as const,
      options: [
        {
          value: "low" as const,
          label: text.low,
        },
        {
          value: "medium" as const,
          label: text.mediumBudget,
        },
        {
          value: "premium" as const,
          label: text.premium,
        },
      ],
    };
  }

  if (isFinished) {
    return (
      <div className="store-page">
        <Header
          language={language}
          cartCount={cart.itemCount}
          favoriteCount={favorites.favoriteIds.length}
          onLanguageChange={handleLanguageChange}
        />

        <main className="quiz-result-page">
          <span className="eyebrow">{text.eyebrow}</span>

          <h1>{text.result}</h1>

          <p>{text.resultText}</p>

          {recommendations.length > 0 ? (
            <div className="quiz-result-grid">
              {recommendations.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  language={language}
                  isFavorite={favorites.isFavorite(product.id)}
                  onAddToCart={() => addProduct(product)}
                  onToggleFavorite={favorites.toggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="quiz-no-results">
              <h2>{text.noResults}</h2>

              <a href="/catalog" className="primary-button">
                {text.catalog}
              </a>
            </div>
          )}

          <button
            type="button"
            className="quiz-restart-button"
            onClick={restartQuiz}
          >
            <RotateCcw size={16} />
            {text.restart}
          </button>
        </main>

        {toast && <div className="product-toast">{toast}</div>}
      </div>
    );
  }

  const question = getCurrentQuestion();
  const currentValue = answers[question.field];

  return (
    <div className="store-page">
      <Header
        language={language}
        cartCount={cart.itemCount}
        favoriteCount={favorites.favoriteIds.length}
        onLanguageChange={handleLanguageChange}
      />

      <main className="quiz-page">
        <div className="quiz-heading">
          <span className="eyebrow">{text.eyebrow}</span>
          <h1>{text.title}</h1>
          <p>{text.intro}</p>
        </div>

        <section className="quiz-card">
          <div className="quiz-progress">
            <span>
              {text.question} {step + 1} {text.of}{" "}
              {steps.length}
            </span>

            <div className="quiz-progress-track">
              <div
                className="quiz-progress-value"
                style={{
                  width: `${((step + 1) / steps.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <h2>{question.title}</h2>

          <div className="quiz-options">
            {question.options.map((option) => {
              const isSelected = currentValue === option.value;

              return (
                <button
                  type="button"
                  className={`quiz-option ${
                    isSelected ? "quiz-option-active" : ""
                  }`}
                  key={option.value}
                  onClick={() =>
                    selectAnswer(
                      question.field,
                      option.value,
                    )
                  }
                >
                  <span className="quiz-option-radio">
                    {isSelected && <Check size={16} />}
                  </span>

                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          <div className="quiz-actions">
            <button
              type="button"
              className="quiz-back-button"
              onClick={previousStep}
              disabled={step === 0}
            >
              {text.back}
            </button>

            <button
              type="button"
              className="primary-button"
              onClick={nextStep}
              disabled={!currentValue}
            >
              {step === steps.length - 1
                ? text.result
                : text.next}
              <ArrowRight size={17} />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
