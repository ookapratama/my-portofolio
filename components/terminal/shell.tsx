import { type ReactNode } from "react";

import { SiteFooter } from "@/components/terminal/site-footer";
import { SiteHeader } from "@/components/terminal/site-header";
import { SkipLink } from "@/components/terminal/skip-link";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <SiteHeader />
      <main
        id="main"
        className="mx-auto w-full max-w-[960px] flex-1 px-4 py-8 sm:px-6"
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
