"use client";

import Link from "next/link";

import { useLanguageStore } from "@/app/store/use-language";
import { siteConfig } from "@/config/site";
import { translations } from "@/config/translations";

const ART = String.raw`  ___   ___  _  __    _
 / _ \ / _ \| |/ /   /_\
| (_) | (_) | ' <   / _ \
 \___/ \___/|_|\_\ /_/ \_\
`.trimEnd();

export function Hero() {
  const { language } = useLanguageStore();
  const t = translations[language].hero;

  return (
    <div className="space-y-4 pt-4">
      <h1 className="sr-only">Judhistira {siteConfig.authorName}</h1>
      <div className="flex items-end gap-[0.3em] text-[min(5vw,20px)] sm:text-3xl">
        <pre aria-hidden="true" className="art-reveal leading-tight">
          {ART}
        </pre>
        <span
          aria-hidden="true"
          className="cursor-blink mb-[0.15em] inline-block h-[1em] w-[0.6em] bg-foreground"
        />
      </div>
      <p className="font-pixel text-base">{t.role}</p>
      <p className="max-w-prose text-muted-foreground">{t.intro}</p>
      <div className="flex flex-wrap gap-4 pt-2">
        <Link href="/#contact" className="btn btn-primary">
          {t.contact}
        </Link>
        <Link href="/resume" prefetch={false} className="btn">
          {t.resume}
        </Link>
      </div>
    </div>
  );
}
