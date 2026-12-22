import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";
import { type CalendarProps } from "@/config/constants";
import { siteConfig } from "@/config/site";

import { TerminalScreen } from "./terminal-screen";

const { push, setTheme } = vi.hoisted(() => ({
  push: vi.fn(),
  setTheme: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/",
}));
vi.mock("next-themes", () => ({
  useTheme: () => ({ setTheme, resolvedTheme: "dark" }),
}));

const calendar: CalendarProps = {
  totalContributions: 42,
  months: [],
  colors: [],
  weeks: [
    {
      firstDay: "2025-01-05",
      contributionDays: [
        {
          date: "2025-01-06",
          contributionCount: 3,
          contributionLevel: "SECOND_QUARTILE",
          color: "",
        },
      ],
    },
  ],
};

function setup(
  props: Partial<React.ComponentProps<typeof TerminalScreen>> = {},
) {
  const user = userEvent.setup();
  render(<TerminalScreen repos={[]} {...props} />);
  const input = screen.getByLabelText("Command prompt") as HTMLInputElement;
  const run = (command: string) => user.type(input, `${command}{Enter}`);
  return { user, input, run };
}

beforeEach(() => {
  push.mockClear();
  setTheme.mockClear();
  useLanguageStore.setState({ language: "en" });
  window.matchMedia = vi.fn().mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }) as unknown as typeof window.matchMedia;
  Element.prototype.scrollIntoView = vi.fn();
  vi.spyOn(window, "open").mockImplementation(() => null);
});

describe("TerminalScreen: first impression", () => {
  it("starts empty: only a prompt, no sections printed", () => {
    setup();

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.queryByText(/command not found/)).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("shows a tip that the tabs or typing both work", () => {
    setup();

    expect(
      screen.getByText(
        "# tip: use the tabs above, or type a command. try 'help'",
      ),
    ).toBeInTheDocument();
  });

  it("keeps the tip after clear and translates it", async () => {
    const { run } = setup();
    await run("lang id");
    await run("clear");

    expect(
      screen.getByText(/tips: pakai tab di atas, atau ketik perintah/),
    ).toBeInTheDocument();
  });

  it("has an accessible, focused input with a hint", () => {
    const { input } = setup();

    expect(input).toHaveFocus();
    expect(input).toHaveAttribute("placeholder", "type 'help'");
    expect(input).toHaveAttribute("autocomplete", "off");
  });

  it("does not steal focus on touch devices", () => {
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
    }) as unknown as typeof window.matchMedia;
    const { input } = setup();

    expect(input).not.toHaveFocus();
  });
});

describe("TerminalScreen: discovering content", () => {
  it("lists available files with ls", async () => {
    const { run } = setup();
    await run("ls");

    for (const file of [
      "about.md",
      "work/",
      "github/",
      "contact.sh",
      "links.txt",
      "learning.md",
    ]) {
      expect(screen.getByText(file)).toBeInTheDocument();
    }
  });

  it("prints help with the commands a visitor needs", async () => {
    const { run } = setup();
    await run("help");

    expect(screen.getByText(/print a section here/)).toBeInTheDocument();
    expect(screen.getByText(/open <page>/)).toBeInTheDocument();
    expect(screen.getByText(/theme <mode>/)).toBeInTheDocument();
  });

  it.each(["about", "cat about.md", "ls about.md", "./about.sh"])(
    "prints the about section via %j",
    async (command) => {
      const { run } = setup();
      await run(command);

      expect(
        screen.getByRole("heading", { name: "Career Journey" }),
      ).toBeInTheDocument();
    },
  );

  it("prints the work list", async () => {
    const { run } = setup();
    await run("work");

    expect(
      screen.getByRole("link", { name: "Personal Portofolio" }),
    ).toHaveAttribute("href", "/work/my-porofolio");
  });

  it("prints links including the resume", async () => {
    const { run } = setup();
    await run("links");

    expect(
      screen.getByRole("link", { name: /bit\.ly\/ooka-cv/ }),
    ).toHaveAttribute("href", siteConfig.resumeUrl);
    expect(screen.getByText("github")).toBeInTheDocument();
  });

  it("prints what is being learned", async () => {
    const { run } = setup();
    await run("learning");

    expect(screen.getByText("Python")).toBeInTheDocument();
    expect(screen.getByText("Data Structures")).toBeInTheDocument();
    expect(
      screen.getByText("System Design / Architecture"),
    ).toBeInTheDocument();
  });

  it("shows the contact form inline", async () => {
    const { run } = setup();
    await run("./contact.sh");

    expect(screen.getByLabelText("Email:")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "[Submit]" }),
    ).toBeInTheDocument();
  });

  it("answers whoami and fastfetch", async () => {
    const { run } = setup();
    await run("whoami");
    expect(
      screen.getByText("Judhistira Ooka Pratama — Developer"),
    ).toBeInTheDocument();

    await run("fastfetch");
    expect(screen.getByText("Location")).toBeInTheDocument();
    expect(screen.queryByText("Uptime")).not.toBeInTheDocument();
  });
});

describe("TerminalScreen: GitHub data", () => {
  it("shows stats when data is available", async () => {
    const { run } = setup({ calendar });
    await run("github");

    expect(
      screen.getByText("42 contributions in the last year"),
    ).toBeInTheDocument();
  });

  it("shows a clear error instead of crashing when data is missing", async () => {
    const { run } = setup({ calendar: undefined });
    await run("github");

    expect(screen.getByRole("alert")).toHaveTextContent(
      "github data is unavailable right now",
    );
  });
});

describe("TerminalScreen: mistakes and edge cases", () => {
  it("reports unknown commands like a shell", async () => {
    const { run } = setup();
    await run("sudo rm -rf /");

    expect(
      screen.getByText("zsh: command not found: sudo"),
    ).toBeInTheDocument();
  });

  it("keeps the original casing of an unknown command in the error", async () => {
    const { run } = setup();
    await run("FooBar");

    expect(
      screen.getByText("zsh: command not found: FooBar"),
    ).toBeInTheDocument();
  });

  it("explains cat and ls misuse", async () => {
    const { run } = setup();
    await run("cat");
    await run("cat nope.txt");
    await run("ls nope");

    expect(screen.getByText("cat: missing file operand")).toBeInTheDocument();
    expect(
      screen.getByText("cat: nope.txt: No such file or directory"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("ls: cannot access 'nope': No such file or directory"),
    ).toBeInTheDocument();
  });

  it("ignores blank submissions", async () => {
    const { user, input } = setup();
    await user.type(input, "   {Enter}");
    await user.keyboard("{Enter}");

    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(screen.queryByText(/command not found/)).not.toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("is case-insensitive for commands", async () => {
    const { run } = setup();
    await run("HELP");

    expect(screen.getByText(/print a section here/)).toBeInTheDocument();
  });

  it("can print the same section twice without duplicate DOM ids", async () => {
    const { run } = setup();
    await run("about");
    await run("about");
    await run("contact");
    await run("contact");

    const ids = Array.from(document.querySelectorAll("[id]")).map(
      (el) => el.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(
      screen.getAllByRole("heading", { name: "Career Journey" }),
    ).toHaveLength(2);
  });

  it("clear removes all earlier output", async () => {
    const { run } = setup();
    await run("help");
    await run("whoami");
    await run("clear");

    expect(screen.queryByText(/print a section here/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Judhistira/)).not.toBeInTheDocument();
  });
});

describe("TerminalScreen: navigation commands", () => {
  it.each([
    ["open about", "/about"],
    ["open work", "/work"],
    ["open github", "/github"],
    ["open contact", "/contact"],
    ["cd about", "/about"],
    ["cd ..", "/"],
    ["cd ~", "/"],
    ["cd", "/"],
  ])("%j navigates to %s", async (command, path) => {
    const { run } = setup();
    await run(command);

    expect(push).toHaveBeenCalledWith(path);
  });

  it("explains open without an argument and does not navigate", async () => {
    const { run } = setup();
    await run("open");

    expect(screen.getByText(/usage: open about/)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it.each(["skills", "dashboard", "experience"])(
    "refuses removed page %s",
    async (page) => {
      const { run } = setup();
      await run(`open ${page}`);

      expect(
        screen.getByText(`open: no such page: ${page}`),
      ).toBeInTheDocument();
      expect(push).not.toHaveBeenCalled();
    },
  );

  it("opens the resume in a new tab safely", async () => {
    const { run } = setup();
    await run("resume");

    expect(window.open).toHaveBeenCalledWith(
      siteConfig.resumeUrl,
      "_blank",
      "noopener,noreferrer",
    );
  });
});

describe("TerminalScreen: preferences", () => {
  it.each(["dark", "light", "system", "LIGHT"])(
    "theme %s is applied",
    async (mode) => {
      const { run } = setup();
      await run(`theme ${mode}`);

      expect(setTheme).toHaveBeenCalledWith(mode.toLowerCase());
    },
  );

  it("rejects an invalid theme", async () => {
    const { run } = setup();
    await run("theme purple");

    expect(setTheme).not.toHaveBeenCalled();
    expect(
      screen.getByText("usage: theme dark | light | system"),
    ).toBeInTheDocument();
  });

  it("switches language and translates the interface", async () => {
    const { run } = setup();
    await run("lang id");

    expect(useLanguageStore.getState().language).toBe("id");
    expect(screen.getByPlaceholderText("ketik 'help'")).toBeInTheDocument();
  });

  it("rejects an unsupported language", async () => {
    const { run } = setup();
    await run("lang fr");

    expect(useLanguageStore.getState().language).toBe("en");
    expect(screen.getByText("usage: lang en | id")).toBeInTheDocument();
  });
});

describe("TerminalScreen: keyboard", () => {
  it.each([
    ["ab", "about"],
    ["open co", "open contact"],
    ["cat ab", "cat about.md"],
    ["  he", "  help"],
  ])("Tab completes %j to %j and keeps focus", async (typed, expected) => {
    const { user, input } = setup();
    await user.type(input, `${typed}{Tab}`);

    expect(input).toHaveValue(expected);
    expect(input).toHaveFocus();
  });

  it("Tab with nothing to complete moves focus on instead of trapping it", async () => {
    const { user, input } = setup();
    await user.type(input, "zzz{Tab}");

    expect(input).toHaveValue("zzz");
    expect(input).not.toHaveFocus();
  });

  it("Tab on an empty line is not a keyboard trap", async () => {
    const { user, input } = setup();
    await user.keyboard("{Tab}");

    expect(input).toHaveValue("");
    expect(input).not.toHaveFocus();
  });

  it("Escape leaves the prompt", async () => {
    const { user, input } = setup();
    await user.keyboard("{Escape}");

    expect(input).not.toHaveFocus();
  });

  it("pressing / returns to the prompt from anywhere", async () => {
    const { user, input } = setup();
    await user.keyboard("{Escape}");
    expect(input).not.toHaveFocus();

    await user.keyboard("/");
    expect(input).toHaveFocus();
    expect(input).toHaveValue("");
  });

  it("does not hijack / while typing in the contact form", async () => {
    const { user, run } = setup();
    await run("contact");
    const name = screen.getByLabelText("Name:");
    await user.type(name, "a/b");

    expect(name).toHaveValue("a/b");
  });

  it("keeps a half-typed line when browsing history and coming back", async () => {
    const { user, input, run } = setup();
    await run("help");
    await run("whoami");
    await user.type(input, "ab");

    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("whoami");
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("help");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(input).toHaveValue("ab");
  });

  it("arrow keys never wipe the draft when there is no history", async () => {
    const { user, input } = setup();
    await user.type(input, "draft");
    await user.keyboard("{ArrowUp}{ArrowDown}");

    expect(input).toHaveValue("draft");
  });

  it("recalls earlier commands with the arrow keys", async () => {
    const { user, input, run } = setup();
    await run("help");
    await run("whoami");

    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("whoami");
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("help");
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("help");
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveValue("whoami");
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveValue("");
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveValue("");
  });

  it("arrow up on a fresh terminal is harmless", async () => {
    const { user, input } = setup();
    await user.keyboard("{ArrowUp}{ArrowDown}");

    expect(input).toHaveValue("");
  });

  it("clicking the terminal area refocuses the input", async () => {
    const { user, input, run } = setup();
    await run("help");
    input.blur();
    await user.click(screen.getByText(/print a section here/));

    expect(input).toHaveFocus();
  });

  it("on a touch screen a tap on the output does not open the keyboard", async () => {
    const { user, input, run } = setup();
    await run("help");
    input.blur();
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
    }) as unknown as typeof window.matchMedia;
    await user.click(screen.getByText(/print a section here/));

    expect(input).not.toHaveFocus();
  });
});

describe("TerminalScreen: accessibility", () => {
  it("announces printed output to screen readers", async () => {
    const { run } = setup();
    await run("help");

    expect(screen.getByRole("status")).toHaveTextContent(
      "Output printed: help",
    );
  });

  it("announces a repeated command every time, not just the first", async () => {
    const { run } = setup();
    await run("help");
    const first = screen.getByRole("status").textContent;
    await run("help");

    expect(screen.getByRole("status").textContent).not.toBe(first);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Output printed: help",
    );
  });

  it("shows the resume as a real link as well as opening it", async () => {
    const { run } = setup();
    await run("resume");

    expect(
      screen.getByRole("link", { name: new RegExp(siteConfig.resumeUrl) }),
    ).toHaveAttribute("href", siteConfig.resumeUrl);
  });

  it("clears the announcement after clear", async () => {
    const { run } = setup();
    await run("help");
    await run("clear");

    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("scrolls the newest output into view", async () => {
    const { run } = setup();
    await run("help");

    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });
});
