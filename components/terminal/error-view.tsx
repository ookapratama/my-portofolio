"use client";

import Link from "next/link";

import { useLanguageStore } from "@/app/store/use-language";
import { Prompt } from "@/components/terminal/prompt";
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
    <div role={isNotFound ? undefined : "alert"}>
      <Prompt as="h1">{isNotFound ? "cd /missing" : "run"}</Prompt>
      <p className="mt-3 font-medium text-destructive">
        {isNotFound ? t.notFoundTitle : t.errorTitle}
      </p>
      <p className="max-w-prose text-muted-foreground">
        {isNotFound ? t.notFoundDesc : t.errorDesc}
      </p>
      <p className="mt-4 flex gap-5">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="hover:text-primary"
          >
            [{t.retry}]
          </button>
        )}
        <Link href="/">[{t.home}]</Link>
      </p>
    </div>
  );
}
