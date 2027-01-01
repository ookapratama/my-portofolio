"use client";

import { type ReactNode } from "react";

import { useLanguageStore } from "@/app/store/use-language";
import { translations } from "@/config/translations";

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

export function ExternalLink({ href, children, className }: ExternalLinkProps) {
  const { language } = useLanguageStore();
  const t = translations[language].shell;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
      <span className="sr-only"> {t.newTab}</span>
    </a>
  );
}
