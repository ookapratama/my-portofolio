"use client";

import { useLanguageStore } from "@/app/store/use-language";
import { SocialLinks } from "@/config/socials";
import { translations } from "@/config/translations";

export function SiteFooter() {
  const { language } = useLanguageStore();
  const t = translations[language].shell;

  return (
    <footer className="mx-auto w-full max-w-5xl px-4 pb-6 pt-2 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border border-border px-4 py-2 text-muted-foreground">
        <span
          aria-hidden="true"
          className="font-pixel text-xs uppercase tracking-wider"
        >
          Connected to ooka portfolio
        </span>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {SocialLinks.map((item) => (
            <li key={item.name}>
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item.name} ${t.newTab}`}
              >
                {item.name.toLowerCase()}
              </a>
            </li>
          ))}
        </ul>
        <span aria-hidden="true" className="font-pixel text-xs uppercase">
          © {new Date().getFullYear()} Ooka
        </span>
      </div>
    </footer>
  );
}
