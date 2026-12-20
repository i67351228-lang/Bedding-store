import type { PromoCode } from "../types";

const PROMO_CODES_KEY =
  "douce-nuit-promo-codes";

const defaultPromoCodes: PromoCode[] = [
  {
    id: "welcome-10",
    code: "WELCOME10",
    type: "percent",
    value: 10,
    minOrder: 200000,
    isActive: true,
  },
  {
    id: "douce-15",
    code: "DOUCE15",
    type: "percent",
    value: 15,
    minOrder: 500000,
    isActive: true,
  },
  {
    id: "sleep-50000",
    code: "SLEEP50000",
    type: "fixed",
    value: 50000,
    minOrder: 300000,
    isActive: true,
  },
];

export type PromoValidation = {
  valid: boolean;
  message?: string;
  promo?: PromoCode;
  discount: number;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function getStoredPromoCodes(): PromoCode[] {
  if (!canUseStorage()) {
    return defaultPromoCodes;
  }

  try {
    const saved = localStorage.getItem(
      PROMO_CODES_KEY,
    );

    if (!saved) {
      return defaultPromoCodes;
    }

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed)
      ? (parsed as PromoCode[])
      : defaultPromoCodes;
  } catch {
    return defaultPromoCodes;
  }
}

export function getPromoCodes(): PromoCode[] {
  return getStoredPromoCodes();
}

export function savePromoCodes(
  promoCodes: PromoCode[],
): void {
  if (!canUseStorage()) {
    return;
  }

  localStorage.setItem(
    PROMO_CODES_KEY,
    JSON.stringify(promoCodes),
  );
}

export function createPromoCode(
  promo: PromoCode,
): PromoCode[] {
  const currentPromoCodes =
    getPromoCodes();

  const nextPromoCodes = [
    promo,
    ...currentPromoCodes,
  ];

  savePromoCodes(nextPromoCodes);

  return nextPromoCodes;
}

export function updatePromoCode(
  promoId: string,
  changes: Partial<PromoCode>,
): PromoCode[] {
  const currentPromoCodes =
    getPromoCodes();

  const nextPromoCodes = currentPromoCodes.map(
    (promo) =>
      promo.id === promoId
        ? {
            ...promo,
            ...changes,
          }
        : promo,
  );

  savePromoCodes(nextPromoCodes);

  return nextPromoCodes;
}

export function deletePromoCode(
  promoId: string,
): PromoCode[] {
  const currentPromoCodes =
    getPromoCodes();

  const nextPromoCodes =
    currentPromoCodes.filter(
      (promo) => promo.id !== promoId,
    );

  savePromoCodes(nextPromoCodes);

  return nextPromoCodes;
}

export function togglePromoCode(
  promoId: string,
): PromoCode[] {
  const currentPromoCodes =
    getPromoCodes();

  const nextPromoCodes = currentPromoCodes.map(
    (promo) =>
      promo.id === promoId
        ? {
            ...promo,
            isActive: !promo.isActive,
          }
        : promo,
  );

  savePromoCodes(nextPromoCodes);

  return nextPromoCodes;
}

export function calculateDiscount(
  promo: PromoCode,
  subtotal: number,
): number {
  const discount =
    promo.type === "percent"
      ? (subtotal * promo.value) / 100
      : promo.value;

  return Math.min(
    Math.max(discount, 0),
    subtotal,
  );
}

export function validatePromoCode(
  rawCode: string,
  subtotal: number,
): PromoValidation {
  const code = rawCode
    .trim()
    .toUpperCase();

  if (!code) {
    return {
      valid: false,
      discount: 0,
      message: "Promo kodni kiriting",
    };
  }

  const promo = getPromoCodes().find(
    (item) =>
      item.code.toUpperCase() === code &&
      item.isActive,
  );

  if (!promo) {
    return {
      valid: false,
      discount: 0,
      message:
        "Promo kod noto‘g‘ri yoki faol emas",
    };
  }

  if (
    promo.expiresAt &&
    new Date(promo.expiresAt).getTime() <
      Date.now()
  ) {
    return {
      valid: false,
      discount: 0,
      message:
        "Promo kodning amal qilish muddati tugagan",
    };
  }

  if (subtotal < promo.minOrder) {
    return {
      valid: false,
      discount: 0,
      message: `Minimal buyurtma summasi ${promo.minOrder} so‘m`,
    };
  }

  return {
    valid: true,
    promo,
    discount: calculateDiscount(
      promo,
      subtotal,
    ),
  };
}
