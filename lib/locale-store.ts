"use client";

export type Language = "en" | "ur";

let language: Language = "en";
let initialized = false;
const listeners = new Set<() => void>();

function applyDocumentLanguage() {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
}

function initializeLanguage() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  language = window.localStorage.getItem("zenvora-language") === "ur" ? "ur" : "en";
  applyDocumentLanguage();
}

export function subscribeLanguage(listener: () => void) {
  listeners.add(listener);
  initializeLanguage();
  return () => listeners.delete(listener);
}

export function getLanguageSnapshot(): Language {
  return language;
}

export function getServerLanguageSnapshot(): Language {
  return "en";
}

export function setLanguage(next: Language) {
  language = next;
  initialized = true;
  if (typeof window !== "undefined") window.localStorage.setItem("zenvora-language", next);
  applyDocumentLanguage();
  for (const listener of listeners) listener();
}
