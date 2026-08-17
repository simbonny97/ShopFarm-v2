export type Locale = "en" | "ha" | "ig" | "yo";

export interface LocaleTagline {
  locale: Locale;
  label: string;
  tagline: string;
}

export const BRAND = {
  name: "ShopFarm",
  shortName: "SF",
  tagline: "Farm to Table",
} as const;

export const TAGLINES: LocaleTagline[] = [
  {
    locale: "en",
    label: "English",
    tagline: "Farm to Table",
  },
  {
    locale: "ha",
    label: "Hausa",
    tagline: "Daga Gona Zuwa Tebur",
  },
  {
    locale: "ig",
    label: "Igbo",
    tagline: "Site n'Ugbo ruo na Tebụl",
  },
  {
    locale: "yo",
    label: "Yoruba",
    tagline: "Lati Oko de Tabili",
  },
] as const;
