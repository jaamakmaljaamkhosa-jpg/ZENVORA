"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { getLanguageSnapshot, getServerLanguageSnapshot, setLanguage, subscribeLanguage, type Language } from "@/lib/locale-store";
import { translate, type MessageKey } from "@/lib/i18n";

type LocaleContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: MessageKey) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribeLanguage, getLanguageSnapshot, getServerLanguageSnapshot);
  const value = useMemo<LocaleContextValue>(() => ({
    language,
    setLanguage,
    t: (key) => translate(language, key),
  }), [language]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used inside LocaleProvider");
  return context;
}

export function LocalizedText({ en, ur }: { en: string; ur: string }) {
  const { language } = useLocale();
  return language === "ur" ? ur : en;
}
