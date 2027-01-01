"use client";

import { ExternalLink } from "@/components/terminal/external-link";
import { SocialLinks } from "@/config/socials";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[960px] px-4 pb-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t-2 border-border pt-4 text-sm text-muted-foreground">
        <span>© {new Date().getFullYear()} Ooka</span>
        <ul className="flex flex-wrap gap-x-4">
          {SocialLinks.filter((item) => !item.link.startsWith("mailto:")).map(
            (item) => (
              <li key={item.name}>
                <ExternalLink href={item.link} className="tap">
                  {item.name}
                </ExternalLink>
              </li>
            ),
          )}
        </ul>
      </div>
    </footer>
  );
}
