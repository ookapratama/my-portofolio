import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

type Hsl = { h: number; s: number; l: number };

const css = readFileSync(path.join(__dirname, "globals.css"), "utf8");

function tokens(selector: string): Record<string, Hsl> {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(start, css.indexOf("}", start));
  const result: Record<string, Hsl> = {};

  for (const match of body.matchAll(
    /--([a-z-]+):\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%;/g,
  )) {
    result[match[1]] = {
      h: Number(match[2]),
      s: Number(match[3]),
      l: Number(match[4]),
    };
  }
  return result;
}

function luminance({ h, s, l }: Hsl): number {
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = light - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return value <= 0.03928
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
}

function contrast(a: Hsl, b: Hsl): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const THEMES = [
  ["light", ":root"],
  ["dark", ".dark"],
] as const;

describe.each(THEMES)("%s theme palette", (_name, selector) => {
  const t = tokens(selector);

  it("defines every token the UI relies on", () => {
    for (const key of [
      "background",
      "foreground",
      "muted",
      "muted-foreground",
      "primary",
      "primary-foreground",
      "destructive",
      "destructive-foreground",
      "border",
      "input",
      "ring",
    ]) {
      expect(t[key], key).toBeDefined();
    }
  });

  it("is pure black, white and grey: no token has any colour", () => {
    for (const [key, color] of Object.entries(t)) {
      expect(color.s, `${key} must have 0% saturation`).toBe(0);
    }
  });

  it("body text is readable (WCAG AA 4.5:1; AAA 7:1 for main text)", () => {
    expect(contrast(t.foreground, t.background)).toBeGreaterThanOrEqual(7);
    expect(
      contrast(t["muted-foreground"], t.background),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("text stays readable on the muted background too", () => {
    expect(contrast(t["muted-foreground"], t.muted)).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(contrast(t.foreground, t.muted)).toBeGreaterThanOrEqual(4.5);
  });

  it("inverted blocks (active tab, buttons) are readable", () => {
    expect(contrast(t["primary-foreground"], t.primary)).toBeGreaterThanOrEqual(
      7,
    );
    expect(
      contrast(t["destructive-foreground"], t.destructive),
    ).toBeGreaterThanOrEqual(7);
  });

  it("the focus ring is clearly visible (3:1 minimum)", () => {
    expect(contrast(t.ring, t.background)).toBeGreaterThanOrEqual(3);
  });

  it("form field borders reach 3:1 so inputs are visible", () => {
    expect(contrast(t.input, t.background)).toBeGreaterThanOrEqual(3);
  });

  it("emphasis tiers are distinguishable: strong text vs secondary text", () => {
    expect(
      contrast(t.foreground, t.background) /
        contrast(t["muted-foreground"], t.background),
    ).toBeGreaterThan(1.3);
  });

  it("decorative borders stay subtler than input borders", () => {
    expect(contrast(t.border, t.background)).toBeLessThan(
      contrast(t.input, t.background),
    );
  });
});

describe("theme overall", () => {
  const light = tokens(":root");
  const dark = tokens(".dark");

  it("has no colour left from the old green or red palettes", () => {
    expect(css).not.toMatch(/--[a-z-]+:\s*(142|0|28|38)\s+(?!0%)\d+%/);
  });

  it("dark is dark and light is light", () => {
    expect(dark.background.l).toBeLessThan(20);
    expect(light.background.l).toBeGreaterThan(90);
    expect(dark.foreground.l).toBeGreaterThan(80);
    expect(light.foreground.l).toBeLessThan(20);
  });

  it("the accent inverts between themes instead of adding a colour", () => {
    expect(light.primary.l).toBe(light.foreground.l);
    expect(dark.primary.l).toBe(dark.foreground.l);
    expect(light.primary.l).toBeLessThan(dark.primary.l);
  });
});
