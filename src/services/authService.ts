import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";

import { supabase } from "../lib/supabase";

export type AuthResult<T> = {
  data: T | null;
  error: string | null;
};

function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return "Autentifikatsiyada xatolik yuz berdi.";
  }

  const message = error.message.toLowerCase();

  if (
    message.includes("email rate limit exceeded") ||
    message.includes("rate limit exceeded")
  ) {
    return "Email yuborishda vaqtinchalik xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko‘ring.";
  }

  if (message.includes("user already registered")) {
    return "Bu email bilan akkaunt allaqachon ro‘yxatdan o‘tgan. Login qiling.";
  }

  if (message.includes("invalid login credentials")) {
    return "Email yoki parol noto‘g‘ri. Agar akkauntingiz bo‘lmasa, avval ro‘yxatdan o‘ting.";
  }

  if (message.includes("email not confirmed")) {
    return "Avval emailingizni tasdiqlang.";
  }

  if (message.includes("password should be at least")) {
    return "Parol kamida 6 ta belgidan iborat bo‘lishi kerak.";
  }

  if (message.includes("unable to validate email address")) {
    return "Email manzilini to‘g‘ri kiriting.";
  }

  return error.message;
}

function validatePassword(password: string): string | null {
  if (password.length < 6) {
    return "Parol kamida 6 ta belgidan iborat bo‘lishi kerak.";
  }

  return null;
}

export const authService = {
  async signUp(
    email: string,
    password: string,
    fullName?: string,
    phone?: string,
  ): Promise<AuthResult<{ user: User | null; session: Session | null }>> {
    const passwordError = validatePassword(password);

    if (passwordError) {
      return { data: null, error: passwordError };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data:
            fullName?.trim() || phone?.trim()
              ? {
                  ...(fullName?.trim()
                    ? { full_name: fullName.trim() }
                    : {}),
                  ...(phone?.trim() ? { phone: phone.trim() } : {}),
                }
              : undefined,
        },
      });

      if (error) {
        return { data: null, error: getAuthErrorMessage(error) };
      }

      if (data.session) {
        await supabase.auth.signOut();
      }

      return {
        data: {
          user: data.user,
          session: null,
        },
        error: null,
      };
    } catch (error) {
      return { data: null, error: getAuthErrorMessage(error) };
    }
  },

  async signIn(
    email: string,
    password: string,
  ): Promise<AuthResult<{ user: User; session: Session }>> {
    if (!email.trim()) {
      return { data: null, error: "Emailni kiriting." };
    }

    if (!password) {
      return { data: null, error: "Parolni kiriting." };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error || !data.user || !data.session) {
        return {
          data: null,
          error: getAuthErrorMessage(error ?? new Error("Login amalga oshmadi.")),
        };
      }

      return {
        data: {
          user: data.user,
          session: data.session,
        },
        error: null,
      };
    } catch (error) {
      return { data: null, error: getAuthErrorMessage(error) };
    }
  },

  async signOut(): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.signOut();
      return { error: error ? getAuthErrorMessage(error) : null };
    } catch (error) {
      return { error: getAuthErrorMessage(error) };
    }
  },

  async getSession(): Promise<AuthResult<Session | null>> {
    try {
      const { data, error } = await supabase.auth.getSession();
      return {
        data: data.session,
        error: error ? getAuthErrorMessage(error) : null,
      };
    } catch (error) {
      return { data: null, error: getAuthErrorMessage(error) };
    }
  },

  async getUser(): Promise<AuthResult<User | null>> {
    try {
      const { data, error } = await supabase.auth.getUser();
      return {
        data: data.user,
        error: error ? getAuthErrorMessage(error) : null,
      };
    } catch (error) {
      return { data: null, error: getAuthErrorMessage(error) };
    }
  },

  onAuthStateChange(
    callback: (event: AuthChangeEvent, session: Session | null) => void,
  ) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session);
    });
  },
};
