import { describe, expect, it } from "vitest";

import { careerExperiences } from "@/config/career";
import { Experiences } from "@/config/experience";
import { currentlyLearning } from "@/config/learning";
import { getProfileRows } from "@/config/profile";
import { siteConfig } from "@/config/site";
import { SocialLinks } from "@/config/socials";
import { translations } from "@/config/translations";
import { ROUTES } from "@/lib/terminal";

describe("projects data", () => {
  it("uses unique, URL-safe ids", () => {
    const ids = Experiences.map((exp) => exp.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("has valid start dates and a sane date order", () => {
    for (const exp of Experiences) {
      expect(Number.isNaN(exp.startDate.getTime())).toBe(false);
      const ongoing = Number.isNaN(exp.endDate.getTime());
      if (!ongoing) {
        expect(exp.endDate.getTime()).toBeGreaterThanOrEqual(
          exp.startDate.getTime(),
        );
      }
    }
  });

  it("has a description and a tech stack for every project", () => {
    for (const exp of Experiences) {
      expect(exp.companyName.length).toBeGreaterThan(0);
      expect(exp.shortDescription.length).toBeGreaterThan(0);
      expect(exp.techStack.length).toBeGreaterThan(0);
    }
  });

  it("only uses https links", () => {
    for (const exp of Experiences) {
      for (const link of [exp.githubLink, exp.websiteLink]) {
        if (link) expect(link).toMatch(/^https:\/\//);
      }
    }
  });
});

describe("links", () => {
  it("social links are absolute and unique", () => {
    const links = SocialLinks.map((item) => item.link);

    expect(new Set(links).size).toBe(links.length);
    for (const link of links) {
      expect(link).toMatch(/^(https:\/\/|mailto:)/);
    }
  });

  it("the resume link is an absolute https URL", () => {
    expect(siteConfig.resumeUrl).toMatch(/^https:\/\//);
  });

  it("internal career links point at real pages", () => {
    const pages = new Set(Object.values(ROUTES));

    for (const item of careerExperiences) {
      if (item.companyUrl?.startsWith("/")) {
        expect(pages.has(item.companyUrl)).toBe(true);
      }
    }
  });
});

describe("profile panel", () => {
  it("lists the facts a visitor needs and no uptime counter", () => {
    const keys = getProfileRows().map((row) => row.key);

    expect(keys).toEqual([
      "Name",
      "Role",
      "Focus",
      "Stack",
      "Learning",
      "Location",
    ]);
    expect(keys).not.toContain("Uptime");
  });

  it("shows the learning list from config", () => {
    const rows = getProfileRows();

    expect(rows.find((row) => row.key === "Learning")?.value).toBe(
      currentlyLearning.join(" · "),
    );
  });

  it("has a non-empty value for every row", () => {
    for (const row of getProfileRows()) {
      expect(row.value.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("translations", () => {
  const keysOf = (value: unknown, prefix = ""): string[] =>
    typeof value === "object" && value !== null
      ? Object.entries(value).flatMap(([key, child]) =>
          keysOf(child, `${prefix}${key}.`),
        )
      : [prefix.slice(0, -1)];

  it("english and indonesian have the same keys", () => {
    expect(keysOf(translations.id).sort()).toEqual(
      keysOf(translations.en).sort(),
    );
  });

  it("has no empty strings", () => {
    for (const language of ["en", "id"] as const) {
      const walk = (node: unknown): void => {
        if (typeof node === "string") {
          expect(node.trim().length).toBeGreaterThan(0);
        } else if (typeof node === "object" && node !== null) {
          Object.values(node).forEach(walk);
        }
      };
      walk(translations[language]);
    }
  });
});
