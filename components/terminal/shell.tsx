"use client";

import { usePathname } from "next/navigation";
import { type ReactNode } from "react";

import { CommandPrompt } from "@/components/terminal/command-prompt";
import { SiteFooter } from "@/components/terminal/site-footer";
import { SiteHeader } from "@/components/terminal/site-header";
import { SkipLink } from "@/components/terminal/skip-link";

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <SiteHeader />
      <main
        id="main"
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6"
      >
        {children}
      </main>
      {/* The landing page has its own terminal inside the profile card, so a
          second prompt there would only be a duplicate. */}
      {pathname !== "/" && <CommandPrompt />}
      <SiteFooter />
    </div>
  );
}
