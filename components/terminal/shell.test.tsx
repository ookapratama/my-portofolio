import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";

import { Shell } from "./shell";

const state = vi.hoisted(() => ({ theme: "dark", setTheme: vi.fn() }));

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: state.theme,
    setTheme: state.setTheme,
  }),
}));

const renderShell = () =>
  render(
    <Shell>
      <p>page body</p>
    </Shell>,
  );

beforeEach(() => {
  state.theme = "dark";
  state.setTheme.mockClear();
  useLanguageStore.setState({ language: "en" });
});

describe("Shell layout", () => {
  it("has a skip link that targets the main landmark", () => {
    renderShell();

    expect(
      screen.getByRole("link", { name: "Skip to content" }),
    ).toHaveAttribute("href", "#main");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });

  it("links to the three sections in order", () => {
    renderShell();
    const nav = screen.getByRole("navigation", { name: "Main" });
    const links = within(nav).getAllByRole("link");

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/#projects",
      "/#experience",
      "/#contact",
    ]);
  });

  it("opens footer social links safely in a new tab", () => {
    renderShell();
    const footer = screen.getByRole("contentinfo");

    for (const link of within(footer).getAllByRole("link")) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
    }
  });
});

describe("Shell preferences", () => {
  it.each([
    ["dark", "light", "dark: switch to light theme"],
    ["light", "dark", "light: switch to dark theme"],
  ])("toggles the theme from %s to %s", async (current, next, name) => {
    state.theme = current;
    const user = userEvent.setup();
    renderShell();
    await user.click(screen.getByRole("button", { name }));

    expect(state.setTheme).toHaveBeenLastCalledWith(next);
  });

  it("switches language and relabels the navigation", async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(
      screen.getByRole("button", {
        name: "en: switch language to Indonesian",
      }),
    );

    expect(screen.getByRole("link", { name: "Proyek" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Lewati ke konten" }),
    ).toBeInTheDocument();
  });
});
