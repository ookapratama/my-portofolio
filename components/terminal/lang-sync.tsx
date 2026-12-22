"use client";

import { useEffect } from "react";

import { useLanguageStore } from "@/app/store/use-language";

// Keeps <html lang> in step with the language the visitor picked, so screen
// readers use the right pronunciation after `lang id` or the header toggle.
export function LangSync() {
  const { language } = useLanguageStore();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return null;
}
