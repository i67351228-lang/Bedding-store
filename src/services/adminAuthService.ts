export const ADMIN_SESSION_KEY = "douce-nuit-admin";
export const ADMIN_SESSION_DURATION = 8 * 60 * 60 * 1000;

type StoredAdminSession = {
  email: string;
  role: "admin";
  loggedInAt: string;
  expiresAt: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export function createAdminSession(email: string): void {
  if (!canUseStorage()) {
    return;
  }

  const now = Date.now();
  const session: StoredAdminSession = {
    email,
    role: "admin",
    loggedInAt: new Date(now).toISOString(),
    expiresAt: new Date(
      now + ADMIN_SESSION_DURATION,
    ).toISOString(),
  };

  localStorage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify(session),
  );
}

export function getAdminSession(): StoredAdminSession | null {
  if (!canUseStorage()) {
    return null;
  }

  try {
    const savedSession = localStorage.getItem(
      ADMIN_SESSION_KEY,
    );

    if (!savedSession) {
      return null;
    }

    const session = JSON.parse(
      savedSession,
    ) as Partial<StoredAdminSession>;

    if (
      session.role !== "admin" ||
      typeof session.email !== "string" ||
      typeof session.expiresAt !== "string"
    ) {
      clearAdminSession();
      return null;
    }

    if (
      new Date(session.expiresAt).getTime() <= Date.now()
    ) {
      clearAdminSession();
      return null;
    }

    return session as StoredAdminSession;
  } catch {
    clearAdminSession();
    return null;
  }
}

export function hasValidAdminSession(): boolean {
  return getAdminSession() !== null;
}

export function clearAdminSession(): void {
  if (!canUseStorage()) {
    return;
  }

  localStorage.removeItem(ADMIN_SESSION_KEY);
}
