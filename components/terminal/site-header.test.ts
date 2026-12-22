import { describe, expect, it } from "vitest";

import { isTabActive } from "./site-header";

describe("isTabActive", () => {
  it("home is active only on the landing page", () => {
    expect(isTabActive("/", "/")).toBe(true);
    expect(isTabActive("/about", "/")).toBe(false);
    expect(isTabActive("/work/x", "/")).toBe(false);
  });

  it("a section is active on itself and its sub-pages", () => {
    expect(isTabActive("/work", "/work")).toBe(true);
    expect(isTabActive("/work/my-porofolio", "/work")).toBe(true);
  });

  it("a similar prefix does not count", () => {
    expect(isTabActive("/workshop", "/work")).toBe(false);
    expect(isTabActive("/about-me", "/about")).toBe(false);
  });

  it("other sections are inactive", () => {
    expect(isTabActive("/contact", "/work")).toBe(false);
    expect(isTabActive("/", "/github")).toBe(false);
  });
});
