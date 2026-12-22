"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

import { useLanguageStore } from "@/app/store/use-language";
import { StatusClock } from "@/components/terminal/status-clock";
import { routesConfig } from "@/config/routes";
import { translations } from "@/config/translations";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", cmd: "home" },
  ...routesConfig.mainNav.map((item) => ({ href: item.href, cmd: item.cmd })),
];

// "/" only matches itself; other tabs also stay active on their sub-pages.
export function isTabActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { language, toggleLanguage } = useLanguageStore();
  const { resolvedTheme, setTheme } = useTheme();
  const isHydrated = useIsHydrated();
  const t = translations[language].shell;

  return (
    <header className="mx-auto w-full max-w-5xl px-4 pt-6 sm:px-6">
      <div className="border border-border">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border px-4 py-2">
          <Link
            href="/"
            className="font-pixel text-sm uppercase tracking-wider no-underline"
          >
            <span className="font-bold">Ooka</span>{" "}
            <span className="text-muted-foreground">{"//"} Portfolio</span>
          </Link>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
            <StatusClock />
            {isHydrated ? (
              <>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  aria-label={t.switchLanguage}
                  className="hover:text-primary"
                >
                  [{language}]
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setTheme(resolvedTheme === "dark" ? "light" : "dark")
                  }
                  aria-label={t.switchTheme}
                  className="hover:text-primary"
                >
                  [{resolvedTheme === "dark" ? "dark" : "light"}]
                </button>
              </>
            ) : (
              <span aria-hidden="true" className="inline-block w-[10ch]" />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
          <span
            aria-hidden="true"
            className="font-pixel text-xs uppercase text-muted-foreground"
          >
            Status: <span className="text-primary">Online</span>
          </span>
          <span aria-hidden="true" className="text-border">
            |
          </span>
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-2">
              {TABS.map((tab, index) => {
                const active = isTabActive(pathname, tab.href);
                return (
                  <li key={tab.href}>
                    <Link
                      href={tab.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-block border px-3 py-1 font-pixel text-xs uppercase no-underline",
                        active
                          ? "border-primary bg-primary text-primary-foreground hover:text-primary-foreground"
                          : "border-border text-muted-foreground hover:border-primary",
                      )}
                    >
                      [{String(index + 1).padStart(2, "0")}] {tab.cmd}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
