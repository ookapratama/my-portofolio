"use client";

import Link from "next/link";
import { useTheme } from "next-themes";

import { useLanguageStore } from "@/app/store/use-language";
import { SpiderLogo } from "@/components/terminal/spider-logo";
import { routesConfig } from "@/config/routes";
import { translations } from "@/config/translations";
import { useIsHydrated } from "@/hooks/use-is-hydrated";

function Toggles() {
  const { language, toggleLanguage } = useLanguageStore();
  const { resolvedTheme, setTheme } = useTheme();
  const isHydrated = useIsHydrated();
  const t = translations[language].shell;
  const isDark = resolvedTheme === "dark";

  if (!isHydrated) {
    return <span aria-hidden="true" className="inline-block h-[44px] w-32" />;
  }

  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={toggleLanguage}
        aria-label={t.switchLanguage}
        className="btn"
      >
        {language}
      </button>
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? t.switchToLight : t.switchToDark}
        className="btn"
      >
        {isDark ? "dark" : "light"}
      </button>
    </div>
  );
}

export function SiteHeader() {
  const { language } = useLanguageStore();
  const t = translations[language].nav;

  return (
    <header className="mx-auto w-full max-w-[960px] px-4 pt-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-2 border-border pb-4">
        <Link
          href="/"
          className="tap gap-2 font-pixel text-base font-bold no-underline"
        >
          <SpiderLogo className="h-[33px] w-[33px]" />
          OOKA
        </Link>
        <nav aria-label={t.label} className="order-last w-full sm:order-none sm:w-auto">
          <ul className="flex flex-wrap gap-x-4">
            {routesConfig.mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="tap font-pixel text-sm">
                  {t[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Toggles />
      </div>
    </header>
  );
}
