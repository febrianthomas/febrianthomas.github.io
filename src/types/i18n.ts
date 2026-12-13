import type en from "@/content/en.json";

export type Language = "en" | "id";

export type SiteText = typeof en;

export type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  text: SiteText;
};
