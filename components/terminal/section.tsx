"use client";

import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

// The heading id is generated, so the same section can be printed more than
// once on a page (e.g. running a terminal command twice) without duplicate ids.
export function Section({ title, children, className }: SectionProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={cn("mt-10", className)}>
      <h2 id={headingId} className="mb-3 font-medium">
        <span aria-hidden="true" className="mr-2 select-none text-primary">
          ##
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
