import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { Experiences } from "@/config/experience";
import { routesConfig } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/terminal";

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
    ["/experience", "/work"],
    ["/experience/:id", "/work/:id"],
    ["/dashboard", "/github"],
    ["/contributions", "/github"],
    ["/skills", "/"],
  ])("redirects %s to %s permanently", async (source, destination) => {
    const redirects = await loadRedirects();
    const match = redirects.find((item) => item.source === source);

    expect(match).toBeDefined();
    expect(match?.destination).toBe(destination);
    expect(match?.permanent).toBe(true);
  });

  it("never redirects to a page that is itself redirected (no chains/loops)", async () => {
    const redirects = await loadRedirects();
    const sources = new Set(redirects.map((item) => item.source));

    for (const item of redirects) {
      expect(sources.has(item.destination)).toBe(false);
    }
  });

  it("every static redirect target is a real page", async () => {
    const redirects = await loadRedirects();
    const pages = new Set(Object.values(ROUTES));

    for (const item of redirects.filter((r) => !r.destination.includes(":"))) {
      expect(pages.has(item.destination)).toBe(true);
    }
  });
});

describe("navigation config", () => {
  it("only links to pages that exist", () => {
    const pages = new Set(Object.values(ROUTES));

    for (const item of routesConfig.mainNav) {
      expect(pages.has(item.href)).toBe(true);
    }
  });

  it("gives every nav item a unique command name", () => {
    const commands = routesConfig.mainNav.map((item) => item.cmd);

    expect(new Set(commands).size).toBe(commands.length);
  });
});

describe("sitemap", () => {
  const urls = sitemap().map((entry) => entry.url);
  const base = siteConfig.url;

  it("lists the current pages", () => {
    for (const path of [
      "",
      "/about",
      "/work",
      "/github",
      "/contact",
      "/resume",
    ]) {
      expect(urls).toContain(`${base}${path}`);
    }
  });

  it("does not list removed pages", () => {
    for (const path of [
      "/skills",
      "/dashboard",
      "/contributions",
      "/experience",
    ]) {
      expect(urls).not.toContain(`${base}${path}`);
    }
    expect(urls.some((url) => url.includes("/experience/"))).toBe(false);
  });

  it("lists one detail page per project under /work", () => {
    for (const exp of Experiences) {
      expect(urls).toContain(`${base}/work/${exp.id}`);
    }
  });

  it("has no duplicate URLs", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });
});
