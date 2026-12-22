import { createElement, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PromptProps {
  children: ReactNode;
  as?: "h1" | "h2" | "p" | "div";
  className?: string;
  // Meaningful page title for assistive tech. The visible text stays a shell
  // command, but a heading that reads "cat about.md" says nothing as a title.
  srLabel?: string;
}

export function Prompt({
  children,
  as = "p",
  className,
  srLabel,
}: PromptProps) {
  return createElement(
    as,
    { className: cn("font-medium", className) },
    srLabel ? <span className="sr-only">{srLabel}</span> : null,
    <span aria-hidden={srLabel ? "true" : undefined}>
      <span aria-hidden="true" className="mr-2 select-none text-primary">
        $
      </span>
      {children}
    </span>,
  );
}
