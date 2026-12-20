import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";

import { authService } from "../services/authService";

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authError: string | null;
  signUp: (
    email: string,
    password: string,
    fullName?: string,
    phone?: string,
  ) => Promise<{ success: boolean; error: string | null }>;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error: string | null }>;
  signOut: () => Promise<{ success: boolean; error: string | null }>;
  clearAuthError: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const result = await authService.getSession();

      if (!isMounted) return;

      if (result.error) {
        setAuthError(result.error);
      } else {
        setSession(result.data);
        setUser(result.data?.user ?? null);
      }

      setIsLoading(false);
    }

    restoreSession();

    const { data } = authService.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      fullName?: string,
      phone?: string,
    ) => {
      setAuthError(null);
      const result = await authService.signUp(
        email,
        password,
        fullName,
        phone,
      );

      if (result.error || !result.data) {
        setAuthError(result.error);
        return { success: false, error: result.error };
      }

      setSession(result.data.session);
      setUser(result.data.session?.user ?? null);
      return { success: true, error: null };
    },
    [],
  );

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    const result = await authService.signIn(email, password);

    if (result.error || !result.data) {
      setAuthError(result.error);
      return { success: false, error: result.error };
    }

    setSession(result.data.session);
    setUser(result.data.user);
    return { success: true, error: null };
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    const result = await authService.signOut();

    if (result.error) {
      setAuthError(result.error);
      return { success: false, error: result.error };
    }

    setSession(null);
    setUser(null);
    return { success: true, error: null };
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isLoading,
      isAuthenticated: Boolean(user),
      authError,
      signUp,
      signIn,
      signOut,
      clearAuthError,
    }),
    [
      user,
      session,
      isLoading,
      authError,
      signUp,
      signIn,
      signOut,
      clearAuthError,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth AuthProvider ichida ishlatilishi kerak.");
  }

  return context;
}
