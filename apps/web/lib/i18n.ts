"use client";

import { useState, useEffect } from "react";
import enTranslations from "../i18n/en.json";
import nlTranslations from "../i18n/nl.json";

export type Language = "en" | "nl";
export type TranslationKey = keyof typeof enTranslations;

const translations = {
  en: enTranslations,
  nl: nlTranslations,
};

export function useI18n() {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("sadaqah-language") as Language;
    if (saved && (saved === "en" || saved === "nl")) {
      setLanguage(saved);
    }
  }, []);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("sadaqah-language", lang);
  };

  const t = (key: TranslationKey): string => {
    return translations[language][key] || key;
  };

  return {
    language,
    changeLanguage,
    t,
  };
}