import type { Category } from "../types";

const pillowImage =
  "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=900&q=85";

const beddingImage =
  "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85";

const bedroomImage =
  "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=85";

const cozyBedroomImage =
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85";

export const categories: Category[] = [
  {
    id: 1,
    slug: "pillows",
    name: {
      uz: "Yostiqlar",
      ru: "Подушки",
      en: "Pillows",
    },
    description: {
      uz: "Har xil yumshoqlikdagi qulay yostiqlar",
      ru: "Удобные подушки разной мягкости",
      en: "Comfortable pillows with different softness levels",
    },
    image: pillowImage,
  },
  {
    id: 2,
    slug: "duvets",
    name: {
      uz: "Ko‘rpalar",
      ru: "Одеяла",
      en: "Duvets",
    },
    description: {
      uz: "Yozgi va qishki ko‘rpalar",
      ru: "Летние и зимние одеяла",
      en: "Summer and winter duvets",
    },
    image: beddingImage,
  },
  {
    id: 3,
    slug: "bed-linen",
    name: {
      uz: "Choyshablar",
      ru: "Постельное бельё",
      en: "Bed linen",
    },
    description: {
      uz: "Sifatli va nafis choyshablar",
      ru: "Качественное и элегантное постельное бельё",
      en: "Quality and elegant bed linen",
    },
    image: bedroomImage,
  },
  {
    id: 4,
    slug: "sets",
    name: {
      uz: "Yotoq komplektlari",
      ru: "Комплекты постельного белья",
      en: "Bedding sets",
    },
    description: {
      uz: "Bir-biriga mos tayyor to‘plamlar",
      ru: "Готовые гармоничные комплекты",
      en: "Ready-made matching sets",
    },
    image: cozyBedroomImage,
  },
  {
    id: 5,
    slug: "blankets",
    name: {
      uz: "Pledlar",
      ru: "Пледы",
      en: "Blankets",
    },
    description: {
      uz: "Yumshoq va issiq pledlar",
      ru: "Мягкие и тёплые пледы",
      en: "Soft and warm blankets",
    },
    image: beddingImage,
  },
  {
    id: 6,
    slug: "kids",
    name: {
      uz: "Bolalar uchun",
      ru: "Для детей",
      en: "For kids",
    },
    description: {
      uz: "Bolalar uchun xavfsiz va qulay mahsulotlar",
      ru: "Безопасные и удобные товары для детей",
      en: "Safe and comfortable products for kids",
    },
    image: pillowImage,
  },
  {
    id: 7,
    slug: "gifts",
    name: {
      uz: "Sovg‘a to‘plamlari",
      ru: "Подарочные наборы",
      en: "Gift sets",
    },
    description: {
      uz: "Yaqinlaringiz uchun nafis sovg‘alar",
      ru: "Элегантные подарки для близких",
      en: "Elegant gifts for your loved ones",
    },
    image: cozyBedroomImage,
  },
];
