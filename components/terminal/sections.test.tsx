import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";
import { Experiences } from "@/config/experience";

import { ContactSection } from "./contact-section";
import { ErrorView } from "./error-view";
import { ExperienceSection } from "./experience-section";
import { Hero } from "./hero";
import { ProjectsSection } from "./projects-section";
import { WorkDetail } from "./work-detail";

const projectLinks = () =>
  within(screen.getByRole("region", { name: "Projects" })).getAllByRole("link");

beforeEach(() => {
  useLanguageStore.setState({ language: "en" });
});

describe("Hero", () => {
  it("has one h1 with the name and hides the ASCII art", () => {
    const { container } = render(<Hero />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Judhistira Ooka Pratama",
    );
    expect(container.querySelector("pre")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("links to the contact section and the resume", () => {
    render(<Hero />);

    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      "/#contact",
    );
    expect(screen.getByRole("link", { name: "Resume" })).toHaveAttribute(
      "href",
      "/resume",
    );
  });
});

describe("ProjectsSection", () => {
  it("starts with the three featured projects", () => {
    render(<ProjectsSection />);

    expect(projectLinks().map((link) => link.getAttribute("href"))).toEqual([
      "/work/bbgtk-sulsel",
      "/work/laptop-price-prediction-v1",
      "/work/hewan-ar-skripsi",
    ]);
  });

  it("expands to every project, focuses the fourth, then collapses", async () => {
    const user = userEvent.setup();
    render(<ProjectsSection />);
    const toggle = screen.getByRole("button", {
      name: `Show all (${Experiences.length})`,
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(projectLinks()).toHaveLength(Experiences.length);
    expect(projectLinks()[3]).toHaveFocus();
    expect(screen.queryByText(/Invalid/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show less" }));

    expect(projectLinks()).toHaveLength(3);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("should show a thumbnail on every card when expanded", async () => {
    const user = userEvent.setup();
    render(<ProjectsSection />);

    await user.click(
      screen.getByRole("button", { name: `Show all (${Experiences.length})` }),
    );
    const cards = within(
      screen.getByRole("region", { name: "Projects" }),
    ).getAllByRole("listitem");

    expect(cards).toHaveLength(Experiences.length);
    expect(cards.filter((card) => !card.querySelector("img"))).toEqual([]);
  });

  it("translates the featured summaries", () => {
    useLanguageStore.setState({ language: "id" });
    render(<ProjectsSection />);

    expect(screen.getByText(/^Model XGBoost/)).toBeInTheDocument();
  });
});

describe("ExperienceSection", () => {
  it("orders the career with ongoing work first", () => {
    render(<ExperienceSection />);
    const items = screen.getAllByRole("listitem");

    expect(items[0]).toHaveTextContent("PT Aman Tekno Solusi");
    expect(items[0]).toHaveTextContent("→ present");
  });

  it("keeps organizations and certificates collapsed", () => {
    const { container } = render(<ExperienceSection />);
    const groups = Array.from(container.querySelectorAll("details"));

    expect(groups).toHaveLength(2);
    expect(groups.every((group) => !group.open)).toBe(true);
  });
});

describe("ContactSection", () => {
  it("offers email, LinkedIn and GitHub links above the form", () => {
    render(<ContactSection />);
    const hrefs = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));

    expect(hrefs).toEqual([
      "mailto:ookapratama2@gmail.com",
      expect.stringContaining("linkedin.com"),
      "https://github.com/ookapratama",
    ]);
    expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
  });
});

describe("WorkDetail", () => {
  it.each(Experiences.map((exp) => exp.id))("renders %s", (id) => {
    const { container } = render(<WorkDetail id={id} />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(container.textContent).not.toMatch(/Invalid|undefined|NaN/);
    for (const link of screen.getAllByRole("link", {
      name: "Back to projects",
    })) {
      expect(link).toHaveAttribute("href", "/#projects");
    }
  });

  it("renders nothing for an unknown id", () => {
    const { container } = render(<WorkDetail id="does-not-exist" />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe("ErrorView", () => {
  it("lets the user retry after a runtime error", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<ErrorView kind="error" onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
