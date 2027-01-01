"use client";

import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionProps {
  title: string;
  children: ReactNode;
  id?: string;
  className?: string;
}

export function Section({ title, children, id, className }: SectionProps) {
  const headingId = useId();

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("mt-16 scroll-mt-4", className)}
    >
      <h2 id={headingId} className="mb-6 font-pixel text-2xl">
        <span aria-hidden="true" className="mr-2 select-none">
          {">"}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
