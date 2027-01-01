import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { Experiences } from "@/config/experience";
import { routesConfig } from "@/config/routes";
import { siteConfig } from "@/config/site";

interface Redirect {
  source: string;
  destination: string;
  permanent: boolean;
}

async function loadRedirects(): Promise<Redirect[]> {
  const mod = (await import("../next.config.js")) as unknown as {
    default?: { redirects: () => Promise<Redirect[]> };
    redirects?: () => Promise<Redirect[]>;
  };
  const config = mod.default ?? mod;
  return (config.redirects as () => Promise<Redirect[]>)();
}

describe("old URLs keep working", () => {
  it.each([
    ["/about", "/#experience"],
    ["/work", "/#projects"],
    ["/contact", "/#contact"],
    ["/github", "/"],
    ["/experience", "/#projects"],
    ["/experience/:id", "/work/:id"],
    ["/dashboard", "/"],
    ["/contributions", "/"],
    ["/skills", "/"],
  ])("redirects %s to %s permanently", async (source, destination) => {
    const redirects = await loadRedirects();
    const match = redirects.find((item) => item.source === source);

    expect(match).toEqual({ source, destination, permanent: true });
  });

  it("never redirects to a page that is itself redirected", async () => {
    const redirects = await loadRedirects();
    const sources = new Set(redirects.map((item) => item.source));

    for (const item of redirects) {
      expect(sources.has(item.destination.split("#")[0])).toBe(false);
    }
  });
});

describe("navigation config", () => {
  it("only links to sections of the landing page", () => {
    expect(routesConfig.mainNav.map((item) => item.href)).toEqual([
      "/#projects",
      "/#experience",
      "/#contact",
    ]);
  });
});

describe("sitemap", () => {
  const urls = sitemap().map((entry) => entry.url);
  const base = siteConfig.url;

  it("lists only the home, resume and project pages", () => {
    expect(urls).toEqual([
      base,
      `${base}/resume`,
      ...Experiences.map((exp) => `${base}/work/${exp.id}`),
    ]);
  });
});
