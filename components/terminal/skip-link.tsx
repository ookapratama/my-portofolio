"use client";

import { useLanguageStore } from "@/app/store/use-language";
import { translations } from "@/config/translations";

export function SkipLink() {
  const { language } = useLanguageStore();

  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:px-3 focus:py-1"
    >
      {translations[language].shell.skip}
    </a>
  );
}
