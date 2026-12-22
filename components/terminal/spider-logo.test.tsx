import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SPIDER_PATH, SPIDER_SIZE } from "@/lib/avatar";

import { SpiderLogo } from "./spider-logo";

describe("SpiderLogo", () => {
  const renderLogo = (className?: string) =>
    render(<SpiderLogo className={className} />).container.querySelector(
      "svg",
    ) as SVGSVGElement;

  it("is a decorative SVG hidden from assistive technology", () => {
    const svg = renderLogo();

    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg.querySelector("title")).toBeNull();
  });

  it("keeps pixels sharp with a square viewBox and crisp edges", () => {
    const svg = renderLogo();

    expect(svg).toHaveAttribute("viewBox", `0 0 ${SPIDER_SIZE} ${SPIDER_SIZE}`);
    expect(svg).toHaveAttribute("shape-rendering", "crispEdges");
  });

  it("draws one path with the generated pixel data", () => {
    const paths = renderLogo().querySelectorAll("path");

    expect(paths).toHaveLength(1);
    expect(paths[0].getAttribute("d")).toBe(SPIDER_PATH);
  });

  it("takes its colour from the theme text colour", () => {
    const svg = renderLogo();

    expect(svg.getAttribute("class")).toContain("fill-current");
    expect(svg.getAttribute("class")).toContain("text-foreground");
  });

  it("accepts sizing classes without losing the base ones", () => {
    const svg = renderLogo("h-[66px] w-[66px]");

    expect(svg.getAttribute("class")).toContain("h-[66px]");
    expect(svg.getAttribute("class")).toContain("fill-current");
  });

  it("is made of vectors only: no raster image or text", () => {
    const { container } = render(<SpiderLogo />);

    expect(container.querySelector("img, image, text")).toBeNull();
  });
});
