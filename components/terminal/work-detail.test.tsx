import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";
import { Experiences } from "@/config/experience";

import { WorkDetail } from "./work-detail";

const src = (image: (typeof Experiences)[number]["companyLogoImg"]) =>
  typeof image === "string" ? image : image.src;

const project = Experiences.find(
  (item) => item.id === "laptop-price-prediction-v1",
)!;

beforeEach(() => {
  useLanguageStore.setState({ language: "en" });
});

describe("WorkDetail images", () => {
  it.each(Experiences.map((exp) => [exp.id, exp] as const))(
    "should link the cover and every page image to its full-size file when showing %s",
    (id, exp) => {
      const { container } = render(<WorkDetail id={id} />);
      const links = Array.from(container.querySelectorAll("a"))
        .filter((link) => link.querySelector("img"))
        .map((link) => [link.getAttribute("href"), link.target]);

      expect(links).toEqual(
        [
          src(exp.companyLogoImg),
          ...exp.pagesInfoArr.flatMap((page) => page.imgArr),
        ].map((href) => [href, "_blank"]),
      );
    },
  );

  it("should load only the cover eagerly when the page has screenshots", () => {
    const { container } = render(<WorkDetail id={project.id} />);
    const loading = Array.from(container.querySelectorAll("img")).map((img) =>
      img.getAttribute("loading"),
    );

    expect(loading.length).toBeGreaterThan(1);
    expect(loading[0]).toBe("eager");
    expect(loading.slice(1).every((value) => value === "lazy")).toBe(true);
  });

  it.each([
    ["en", "Cover image of", "Screenshot of"],
    ["id", "Gambar sampul", "Tangkapan layar"],
  ] as const)(
    "should name the image links in %s",
    (language, cover, screenshot) => {
      useLanguageStore.setState({ language });
      render(<WorkDetail id={project.id} />);
      const page = project.pagesInfoArr.find((item) => item.imgArr.length > 0)!;

      expect(
        screen.getByRole("link", {
          name: new RegExp(`^${cover} ${project.companyName}`),
        }),
      ).toBeInTheDocument();
      expect(
        screen.getAllByRole("link", {
          name: new RegExp(`^${screenshot} `),
        }),
      ).toHaveLength(
        project.pagesInfoArr.flatMap((item) => item.imgArr).length,
      );
      expect(page.imgArr.length).toBeGreaterThan(0);
    },
  );
});
