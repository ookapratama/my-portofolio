"use client";

import Link from "next/link";

import { useLanguageStore } from "@/app/store/use-language";
import { translations } from "@/config/translations";

interface ErrorViewProps {
  kind: "notFound" | "error";
  onRetry?: () => void;
}

export function ErrorView({ kind, onRetry }: ErrorViewProps) {
  const { language } = useLanguageStore();
  const t = translations[language].errors;
  const isNotFound = kind === "notFound";

  return (
    <div role={isNotFound ? undefined : "alert"} className="space-y-4">
      <h1 className="font-pixel text-2xl">
        {isNotFound ? t.notFoundTitle : t.errorTitle}
      </h1>
      <p className="max-w-prose text-muted-foreground">
        {isNotFound ? t.notFoundDesc : t.errorDesc}
      </p>
      <p className="flex flex-wrap gap-4">
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn">
            {t.retry}
          </button>
        )}
        <Link href="/" className="btn">
          {t.home}
        </Link>
      </p>
    </div>
  );
}
