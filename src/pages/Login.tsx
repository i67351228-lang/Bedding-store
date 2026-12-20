import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { useAuth } from "../contexts/AuthContext";
import type { Language } from "../types";

type LoginProps = {
  language?: Language;
  onLanguageChange?: (language: Language) => void;
};

const copy = {
  uz: {
    brand: "Pastel Optom",
    eyebrow: "SOKIN UYQU • SHAXSIY AKKAUNT",
    loginTitle: "Akkauntga kirish",
    signupTitle: "Akkaunt yaratish",
    loginSubtitle: "Buyurtmalaringiz va sevimli mahsulotlaringiz bir joyda.",
    signupSubtitle: "Shaxsiy akkaunt yaratib, buyurtmalaringizni qulay boshqaring.",
    fullName: "Ism va familiya",
    phone: "Telefon raqami (ixtiyoriy)",
    phonePlaceholder: "+998 90 123 45 67",
    email: "Email manzil",
    password: "Parol",
    login: "Kirish",
    signup: "Ro‘yxatdan o‘tish",
    switchToSignup: "Akkauntingiz yo‘qmi? Ro‘yxatdan o‘ting",
    switchToLogin: "Akkauntingiz bormi? Kirish",
    requiredName: "Ismni kiriting.",
    requiredEmail: "Emailni kiriting.",
    invalidEmail: "Email manzilini to‘g‘ri kiriting.",
    requiredPassword: "Parolni kiriting.",
    shortPassword: "Parol kamida 6 ta belgidan iborat bo‘lishi kerak.",
    createAfterError: "Akkauntingiz yo‘qmi? Ro‘yxatdan o‘ting",
    signupSuccess: "Akkaunt yaratildi. Emailingizni tasdiqlash kerak bo‘lishi mumkin.",
    account: "/account",
    language: "Til",
  },
  ru: {
    brand: "Pastel Optom",
    eyebrow: "СПОКОЙНЫЙ СОН • ЛИЧНЫЙ АККАУНТ",
    loginTitle: "Войти в аккаунт",
    signupTitle: "Создать аккаунт",
    loginSubtitle: "Заказы и избранные товары в одном месте.",
    signupSubtitle: "Создайте аккаунт и управляйте заказами удобнее.",
    fullName: "Имя и фамилия",
    phone: "Номер телефона (необязательно)",
    phonePlaceholder: "+998 90 123 45 67",
    email: "Email",
    password: "Пароль",
    login: "Войти",
    signup: "Регистрация",
    switchToSignup: "Нет аккаунта? Зарегистрироваться",
    switchToLogin: "Уже есть аккаунт? Войти",
    requiredName: "Введите имя.",
    requiredEmail: "Введите email.",
    invalidEmail: "Введите корректный email.",
    requiredPassword: "Введите пароль.",
    shortPassword: "Пароль должен содержать минимум 6 символов.",
    createAfterError: "Нет аккаунта? Зарегистрируйтесь",
    signupSuccess: "Аккаунт создан. Возможно, нужно подтвердить email.",
    account: "/account",
    language: "Язык",
  },
  en: {
    brand: "Pastel Optom",
    eyebrow: "PEACEFUL SLEEP • PERSONAL ACCOUNT",
    loginTitle: "Sign in",
    signupTitle: "Create an account",
    loginSubtitle: "Keep your orders and favorite products in one place.",
    signupSubtitle: "Create an account and manage your orders easily.",
    fullName: "Full name",
    phone: "Phone number (optional)",
    phonePlaceholder: "+998 90 123 45 67",
    email: "Email address",
    password: "Password",
    login: "Sign in",
    signup: "Create account",
    switchToSignup: "No account? Create one",
    switchToLogin: "Already have an account? Sign in",
    requiredName: "Enter your name.",
    requiredEmail: "Enter your email.",
    invalidEmail: "Enter a valid email address.",
    requiredPassword: "Enter your password.",
    shortPassword: "Password must contain at least 6 characters.",
    createAfterError: "No account? Create one",
    signupSuccess: "Account created. Email confirmation may be required.",
    account: "/account",
    language: "Language",
  },
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function formatUzPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  const localDigits = digits.startsWith("998")
    ? digits.slice(3, 12)
    : digits.slice(0, 9);

  if (!localDigits) return "+998 ";

  const parts = [
    localDigits.slice(0, 2),
    localDigits.slice(2, 5),
    localDigits.slice(5, 7),
    localDigits.slice(7, 9),
  ].filter(Boolean);

  return `+998 ${parts.join(" ")}`;
}

function normalizePhone(value: string): string | undefined {
  const digits = value.replace(/\D/g, "");
  return digits.length > 3 ? `+${digits}` : undefined;
}

export default function Login({
  language = "uz",
  onLanguageChange,
}: LoginProps) {
  const text = copy[language];
  const { user, isLoading, authError, signIn, signUp, clearAuthError } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      window.location.href = "/account";
    }
  }, [isLoading, user]);

  function toggleMode() {
    setIsSignup((current) => {
      const nextMode = !current;
      setPhone(nextMode ? "+998 " : "");
      return nextMode;
    });
    setFormError("");
    setSuccessMessage("");
    clearAuthError();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");
    clearAuthError();

    if (isSignup && !fullName.trim()) {
      setFormError(text.requiredName);
      return;
    }

    if (!email.trim()) {
      setFormError(text.requiredEmail);
      return;
    }

    if (!isValidEmail(email)) {
      setFormError(text.invalidEmail);
      return;
    }

    if (!password) {
      setFormError(text.requiredPassword);
      return;
    }

    if (password.length < 6) {
      setFormError(text.shortPassword);
      return;
    }

    setIsSubmitting(true);

    const result = isSignup
      ? await signUp(email, password, fullName, normalizePhone(phone))
      : await signIn(email, password);

    setIsSubmitting(false);

    if (!result.success) return;

    if (isSignup) {
      setSuccessMessage(text.signupSuccess);
      setPassword("");
      return;
    }

    window.location.href = "/account";
  }

  const displayedError = formError || authError;

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <a className="auth-brand" href="/">
          <span className="auth-brand-symbol">☾</span>
          <span>{text.brand}</span>
        </a>

        <span className="auth-eyebrow">{text.eyebrow}</span>
        <h1 id="auth-title">{isSignup ? text.signupTitle : text.loginTitle}</h1>
        <p className="auth-subtitle">
          {isSignup ? text.signupSubtitle : text.loginSubtitle}
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <>
              <label>
                <span>{text.fullName}</span>
                <input
                  type="text"
                  value={fullName}
                  autoComplete="name"
                  onChange={(event) => setFullName(event.target.value)}
                />
              </label>

              <label>
                <span>{text.phone}</span>
                <input
                  type="tel"
                  value={phone}
                  autoComplete="tel"
                  placeholder={text.phonePlaceholder}
                  onFocus={() => {
                    if (!phone) setPhone("+998 ");
                  }}
                  onChange={(event) => setPhone(formatUzPhone(event.target.value))}
                />
              </label>
            </>
          )}

          <label>
            <span>{text.email}</span>
            <input
              type="email"
              value={email}
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label>
            <span>{text.password}</span>
            <input
              type="password"
              value={password}
              autoComplete={isSignup ? "new-password" : "current-password"}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {displayedError && <p className="auth-message auth-message-error">{displayedError}</p>}
          {displayedError && !isSignup && (
            <button
              className="auth-switch-button auth-error-switch"
              type="button"
              onClick={() => {
                setIsSignup(true);
                setPhone("+998 ");
                setFormError("");
                clearAuthError();
              }}
            >
              {text.createAfterError}
            </button>
          )}
          {successMessage && <p className="auth-message auth-message-success">{successMessage}</p>}

          <button className="auth-submit-button" type="submit" disabled={isSubmitting || isLoading}>
            {isSubmitting ? "..." : isSignup ? text.signup : text.login}
          </button>
        </form>

        {(!displayedError || isSignup) && (
          <button className="auth-switch-button" type="button" onClick={toggleMode}>
            {isSignup ? text.switchToLogin : text.switchToSignup}
          </button>
        )}

        {onLanguageChange && (
          <label className="auth-language-control">
            <span>{text.language}</span>
            <select
              value={language}
              onChange={(event) => onLanguageChange(event.target.value as Language)}
            >
              <option value="uz">UZ</option>
              <option value="ru">RU</option>
              <option value="en">EN</option>
            </select>
          </label>
        )}
      </section>
    </main>
  );
}
