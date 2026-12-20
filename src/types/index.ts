export type Language = "uz" | "ru" | "en";

export type ProductCategory =
  | "pillows"
  | "duvets"
  | "bed-linen"
  | "sets"
  | "blankets"
  | "kids"
  | "gifts";

export type Product = {
  id: number;
  slug: string;

  name: {
    uz: string;
    ru: string;
    en: string;
  };

  description: {
    uz: string;
    ru: string;
    en: string;
  };

  category: ProductCategory;
  price: number;
  oldPrice?: number;
  stock: number;

  images: string[];

  colors: string[];
  sizes: string[];

  material: {
    uz: string;
    ru: string;
    en: string;
  };

  softness: "soft" | "medium" | "firm";
  season: "summer" | "winter" | "all";

  rating: number;
  reviewCount: number;

  isFeatured: boolean;
  isNew: boolean;
  isSale: boolean;
  isActive: boolean;
};

export type Category = {
  id: number;
  slug: ProductCategory;

  name: {
    uz: string;
    ru: string;
    en: string;
  };

  description: {
    uz: string;
    ru: string;
    en: string;
  };

  image: string;
};

export type CartItem = {
  lineId?: string;
  productId: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;

  bundleId?: string;
  bundleName?: string;
};

export type FavoriteItem = {
  productId: number;
};

export type OrderStatus =
  | "new"
  | "confirmed"
  | "preparing"
  | "delivering"
  | "delivered"
  | "cancelled";

export type DeliveryMethod =
  | "courier"
  | "pickup";

export type DeliveryZone =
  | "tashkent"
  | "regions";

export type PaymentMethod =
  | "cash"
  | "card";

export type Order = {
  id: string;
  userId?: string;

  customerName: string;
  phone: string;
  email?: string;

  city?: string;
  address: string;
  comment?: string;

  deliveryMethod?: DeliveryMethod;
  deliveryZone?: DeliveryZone;
  deliveryPrice?: number;

  paymentMethod?: PaymentMethod;

  items: CartItem[];
  totalPrice: number;

  promoCode?: string;
  discountAmount?: number;

  status: OrderStatus;
  createdAt: string;

  courierAssignedAt?: string;
  deliveredAt?: string;
};

export type QuizAnswers = {
  sleepingTemperature: "cold" | "normal" | "hot";
  pillowSoftness: "soft" | "medium" | "firm";
  purpose: "daily" | "gift" | "kids";
  budget: "low" | "medium" | "premium";
};

export type PromoCodeType =
  | "percent"
  | "fixed";

export type PromoCode = {
  id: string;
  code: string;
  type: PromoCodeType;
  value: number;
  minOrder: number;
  expiresAt?: string;
  isActive: boolean;
};
