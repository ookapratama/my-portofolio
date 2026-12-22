import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { HomeTerminal } from "./home-terminal";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
}));
vi.mock("next-themes", () => ({
  useTheme: () => ({ setTheme: vi.fn() }),
}));

// The HTML a crawler or a visitor without JavaScript receives for the landing.
const html = renderToStaticMarkup(<HomeTerminal repos={[]} />);

describe("landing card server HTML", () => {
  it("has exactly one h1 that names the site", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Ooka Pratama — terminal portfolio");
  });

  it("shows who this is up front: name, role and profile facts", () => {
    for (const fact of [
      "Ooka Pratama",
      "Developer",
      "Judhistira Ooka Pratama",
      "Makassar, Indonesia",
      "Python",
    ]) {
      expect(html).toContain(fact);
    }
  });

  it("draws the spider logo as a sharp inline SVG, not an image file", () => {
    expect(html).toContain("<svg");
    expect(html).toContain('shape-rendering="crispEdges"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("<img");
  });

  it("keeps the other sections hidden until a command runs", () => {
    for (const hidden of [
      "Career Journey",
      "Laptop Price Prediction",
      "Hello! My name is",
      "bit.ly/ooka-cv",
    ]) {
      expect(html).not.toContain(hidden);
    }
  });

  it("tells visitors they can use the tabs or type", () => {
    expect(html).toContain("use the tabs above");
    expect(html).toContain("try &#x27;help&#x27;");
  });

  it("has two labelled regions and a single prompt input", () => {
    expect(html).toContain('aria-label="Profile"');
    expect(html).toContain('aria-label="Terminal"');
    expect(html.match(/<input/g)).toHaveLength(1);
    expect(html).toContain("Command prompt");
  });
});
