import { LockKeyhole } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import {
  createAdminSession,
} from "../../services/adminAuthService";
import type { Language } from "../../types";

const loginText = {
  uz: {
    title: "Admin panelga kirish",
    subtitle: "Do‘koningizni boshqarishni boshlang",
    email: "Email",
    password: "Parol",
    login: "Kirish",
    invalid: "Email yoki parol noto‘g‘ri",
    demo: "Demo login",
    back: "Do‘konga qaytish",
  },
  ru: {
    title: "Вход в панель администратора",
    subtitle: "Начните управлять своим магазином",
    email: "Email",
    password: "Пароль",
    login: "Войти",
    invalid: "Неверный email или пароль",
    demo: "Демо-доступ",
    back: "Вернуться в магазин",
  },
  en: {
    title: "Admin panel login",
    subtitle: "Start managing your store",
    email: "Email",
    password: "Password",
    login: "Login",
    invalid: "Invalid email or password",
    demo: "Demo access",
    back: "Back to store",
  },
};

export default function AdminLogin() {
  const [language, setLanguage] = useState<Language>("uz");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const text = loginText[language];

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): void {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail !== "admin@example.com" ||
      password !== "admin123"
    ) {
      setError(text.invalid);
      return;
    }

    createAdminSession(normalizedEmail);
    window.location.href = "/admin";
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">☾</div>

        <div className="admin-language">
          <select
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as Language)
            }
            aria-label="Tilni tanlash"
          >
            <option value="uz">UZ</option>
            <option value="ru">RU</option>
            <option value="en">EN</option>
          </select>
        </div>

        <span className="eyebrow">DOUCE NUIT</span>
        <h1>{text.title}</h1>
        <p>{text.subtitle}</p>

        <form
          className="admin-login-form"
          onSubmit={handleSubmit}
        >
          <label>
            <span>{text.email}</span>
            <input
              type="email"
              value={email}
              placeholder="admin@example.com"
              autoComplete="username"
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />
          </label>

          <label>
            <span>{text.password}</span>
            <input
              type="password"
              value={password}
              placeholder="admin123"
              autoComplete="current-password"
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />
          </label>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="primary-button admin-login-button"
          >
            <LockKeyhole size={17} />
            {text.login}
          </button>
        </form>

        <div className="admin-demo-note">
          <strong>{text.demo}</strong>
          <span>admin@example.com</span>
          <span>admin123</span>
        </div>

        <a href="/" className="admin-back-link">
          {text.back}
        </a>
      </div>
    </main>
  );
}
