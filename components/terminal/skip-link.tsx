"use client";

import { useLanguageStore } from "@/app/store/use-language";
import { translations } from "@/config/translations";

export function SkipLink() {
  const { language } = useLanguageStore();

  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:flex focus:min-h-[44px] focus:items-center focus:bg-background focus:px-4"
    >
      {translations[language].shell.skip}
    </a>
  );
}
