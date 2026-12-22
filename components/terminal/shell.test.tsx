import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";
import { SocialLinks } from "@/config/socials";

import { Shell } from "./shell";

const state = vi.hoisted(() => ({
  pathname: "/",
  theme: "dark",
  push: vi.fn(),
  setTheme: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => ({ push: state.push }),
}));
vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: state.theme,
    setTheme: state.setTheme,
  }),
}));

const renderAt = (pathname: string) => {
  state.pathname = pathname;
  return render(
    <Shell>
      <p>page body</p>
    </Shell>,
  );
};

const mainNav = () => screen.getByRole("navigation", { name: "Main" });

beforeEach(() => {
  state.theme = "dark";
  state.push.mockClear();
  state.setTheme.mockClear();
  useLanguageStore.setState({ language: "en" });
});

describe("Shell on the landing page", () => {
  it("shows header tabs and footer, but no second prompt", () => {
    renderAt("/");

    expect(screen.getByText("page body")).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(mainNav()).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.queryByLabelText("Command prompt")).not.toBeInTheDocument();
  });

  it("marks the home tab as the current page", () => {
    renderAt("/");

    expect(
      within(mainNav()).getByRole("link", { name: "[01] home" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(mainNav()).getByRole("link", { name: "[02] about" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("exposes a main landmark", () => {
    renderAt("/");

    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });
});

describe("Shell on inner pages", () => {
  it("renders header, navigation, prompt and footer around the page", () => {
    renderAt("/about");

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(mainNav()).toBeInTheDocument();
    expect(screen.getByLabelText("Command prompt")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(
      within(screen.getByRole("main")).getByText("page body"),
    ).toBeInTheDocument();
  });

  it("offers a skip link that targets the main landmark", () => {
    renderAt("/about");

    expect(
      screen.getByRole("link", { name: "Skip to content" }),
    ).toHaveAttribute("href", "#main");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });

  it("has a numbered tab for every section, in order", () => {
    renderAt("/about");
    const links = within(mainNav()).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual([
      "[01] home",
      "[02] about",
      "[03] work",
      "[04] github",
      "[05] contact",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/",
      "/about",
      "/work",
      "/github",
      "/contact",
    ]);
  });

  it("marks only the current page with aria-current", () => {
    renderAt("/about");

    expect(
      within(mainNav()).getByRole("link", { name: "[02] about" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(mainNav()).getByRole("link", { name: "[03] work" }),
    ).not.toHaveAttribute("aria-current");
    expect(
      within(mainNav()).getByRole("link", { name: "[01] home" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("keeps the section active on a detail page", () => {
    renderAt("/work/my-porofolio");

    expect(
      within(mainNav()).getByRole("link", { name: "[03] work" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("does not treat a similar prefix as the same section", () => {
    renderAt("/workshop");

    expect(
      within(mainNav()).getByRole("link", { name: "[03] work" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("footer lists every social link and opens them safely in a new tab", () => {
    renderAt("/about");
    const links = within(screen.getByRole("contentinfo")).getAllByRole("link");

    expect(links).toHaveLength(SocialLinks.length);
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
    }
  });

  it("hides decorative status text from assistive tech", () => {
    renderAt("/about");
    const header = screen.getByRole("banner");

    for (const node of [
      within(header).getByText(/Status:/i),
      screen.getByText(/Connected to ooka portfolio/i),
    ]) {
      expect(node.closest("[aria-hidden='true']")).not.toBeNull();
    }
  });
});

describe("Shell preferences", () => {
  it("toggles the theme from dark to light and back", async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt("/about");
    await user.click(
      screen.getByRole("button", { name: "Switch color theme" }),
    );
    expect(state.setTheme).toHaveBeenLastCalledWith("light");
    unmount();

    state.theme = "light";
    renderAt("/about");
    await user.click(
      screen.getByRole("button", { name: "Switch color theme" }),
    );
    expect(state.setTheme).toHaveBeenLastCalledWith("dark");
  });

  it("switches language and relabels the controls", async () => {
    const user = userEvent.setup();
    renderAt("/about");
    await user.click(
      screen.getByRole("button", {
        name: "Switch language to Indonesian (current: English)",
      }),
    );

    expect(useLanguageStore.getState().language).toBe("id");
    expect(
      await screen.findByRole("link", { name: "Lewati ke konten" }),
    ).toBeInTheDocument();
  });
});
