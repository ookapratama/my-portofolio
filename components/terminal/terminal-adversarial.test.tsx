import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";

import { CommandPrompt } from "./command-prompt";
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

const KNOWN_ROUTES = ["/", "/about", "/work", "/github", "/contact"];

const HOSTILE = [
  "<script>alert(1)</script>",
  "<img src=x onerror=alert(1)>",
  '"><svg onload=1>',
  "<b>bold</b> text",
  "&lt;script&gt;",
];

const NAV_TARGETS = [
  "open //evil.com",
  "open https://evil.com",
  "open javascript:alert(1)",
  "cd ../../etc",
  "cd %2e%2e",
  "open about/../../x",
  "cat /etc/passwd",
  "cd //evil.com",
  "open \\\\evil.com",
];

const OBJECT_NAMES = [
  "constructor",
  "__proto__",
  "toString",
  "hasOwnProperty",
  "valueOf",
];

function pushedTargets(): unknown[] {
  return push.mock.calls.map((call) => call[0]);
}

function expectOnlyKnownRoutes(allowed: string[] = KNOWN_ROUTES) {
  for (const target of pushedTargets()) {
    expect(typeof target).toBe("string");
    expect(allowed).toContain(target);
  }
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

afterEach(() => {
  vi.unstubAllGlobals();
});

function setupScreen() {
  const user = userEvent.setup();
  const utils = render(<TerminalScreen repos={[]} />);
  const input = screen.getByLabelText("Command prompt") as HTMLInputElement;
  const form = input.closest("form") as HTMLFormElement;
  const run = (command: string) => {
    fireEvent.change(input, { target: { value: command } });
    fireEvent.submit(form);
  };
  const key = (name: string) => fireEvent.keyDown(input, { key: name });
  return { user, input, form, run, key, ...utils };
}

function setupPrompt() {
  const utils = render(<CommandPrompt />);
  const input = screen.getByLabelText("Command prompt") as HTMLInputElement;
  const form = input.closest("form") as HTMLFormElement;
  const run = (command: string) => {
    fireEvent.change(input, { target: { value: command } });
    fireEvent.submit(form);
  };
  const key = (name: string) => fireEvent.keyDown(input, { key: name });
  return { input, form, run, key, ...utils };
}

describe("TerminalScreen: hostile text is plain text", () => {
  it.each(HOSTILE)("renders %j without creating elements", (raw) => {
    const { run, container } = setupScreen();
    run(raw);

    expect(container.querySelector("script, img, svg, b")).toBeNull();
    expect(container.querySelector("[onerror], [onload]")).toBeNull();
    expect(screen.getByText(raw)).toBeInTheDocument();
    expect(screen.getByText(/command not found/).textContent).toContain(
      raw.split(/\s+/)[0],
    );
    expect(push).not.toHaveBeenCalled();
  });

  it.each(HOSTILE)("echoes %j as an argument of cat and ls safely", (raw) => {
    const { run, container } = setupScreen();
    run(`cat ${raw}`);
    run(`ls ${raw}`);
    run(`open ${raw}`);

    expect(container.querySelector("script, img, svg, b")).toBeNull();
    expect(container.querySelector("[onerror], [onload]")).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it("does not execute a javascript: link anywhere in the output", () => {
    const { run, container } = setupScreen();
    run("open javascript:alert(1)");

    expect(container.querySelector('a[href^="javascript:"]')).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });
});

describe("TerminalScreen: navigation targets", () => {
  it.each(NAV_TARGETS)("%j only navigates to a known route", (command) => {
    const { run } = setupScreen();
    run(command);

    expectOnlyKnownRoutes();
  });

  it.each([
    "open //evil.com",
    "open https://evil.com",
    "open javascript:alert(1)",
    "cd %2e%2e",
    "open about/../../x",
    "cat /etc/passwd",
  ])("%j does not navigate at all", (command) => {
    const { run } = setupScreen();
    run(command);

    expect(push).not.toHaveBeenCalled();
  });
});

describe("TerminalScreen: names that exist on every object", () => {
  it.each(OBJECT_NAMES)("open %s is an unknown page", (name) => {
    const { run } = setupScreen();
    run(`open ${name}`);

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText(`open: no such page: ${name}`)).toBeInTheDocument();
  });

  it.each(OBJECT_NAMES)("cd %s is an unknown page", (name) => {
    const { run } = setupScreen();
    run(`cd ${name}`);

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText(`cd: no such page: ${name}`)).toBeInTheDocument();
  });

  it.each(OBJECT_NAMES)("%s as a command is not found", (name) => {
    const { run } = setupScreen();
    run(name);

    expect(
      screen.getByText(`zsh: command not found: ${name}`),
    ).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it.each(OBJECT_NAMES)("cat and ls %s are no such file", (name) => {
    const { run } = setupScreen();
    run(`cat ${name}`);
    run(`ls ${name}`);

    expect(
      screen.getByText(`cat: ${name}: No such file or directory`),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `ls: cannot access '${name}': No such file or directory`,
      ),
    ).toBeInTheDocument();
  });

  it.each(OBJECT_NAMES)("theme and lang reject %s", (name) => {
    const { run } = setupScreen();
    run(`theme ${name}`);
    run(`lang ${name}`);

    expect(setTheme).not.toHaveBeenCalled();
    expect(useLanguageStore.getState().language).toBe("en");
    expect(
      screen.getByText("usage: theme dark | light | system"),
    ).toBeInTheDocument();
    expect(screen.getByText("usage: lang en | id")).toBeInTheDocument();
  });
});

describe("TerminalScreen: weird input shapes", () => {
  it("survives a 10,000-character line", () => {
    const { run, input } = setupScreen();
    run("x".repeat(10_000));

    expect(screen.getByText(/command not found/)).toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("survives a 10,000-character argument to open, cd, cat", () => {
    const { run } = setupScreen();
    const long = "a".repeat(10_000);
    run(`open ${long}`);
    run(`cd ${long}`);
    run(`cat ${long}`);

    expect(push).not.toHaveBeenCalled();
  });

  it.each([
    "😀🎉 open",
    "‮open about",
    "مرحبا",
    "日本語のコマンド",
    "open\u0000about",
    "ｏｐｅｎ about",
    "á́́",
  ])("accepts unicode input %j without crashing", (raw) => {
    const { run } = setupScreen();
    expect(() => run(raw)).not.toThrow();
    expect(screen.getByRole("status")).toHaveTextContent("Output printed:");
    expectOnlyKnownRoutes();
  });

  it("treats tabs and many spaces as separators", () => {
    const { run } = setupScreen();
    run("open\t\t     about");

    expect(push).toHaveBeenCalledWith("/about");
  });

  it.each(["open about/", "cd work/", "cd /about/"])(
    "accepts a trailing slash in %j",
    (command) => {
      const { run } = setupScreen();
      run(command);

      expectOnlyKnownRoutes();
      expect(push).toHaveBeenCalledTimes(1);
    },
  );

  it.each([";;", "&&", "|", "$()", "`id`", "||", ">", "!!", "*"])(
    "treats punctuation-only %j as an unknown command",
    (raw) => {
      const { run } = setupScreen();
      run(raw);

      expect(
        screen.getByText(`zsh: command not found: ${raw}`),
      ).toBeInTheDocument();
      expect(push).not.toHaveBeenCalled();
    },
  );

  it("does not chain commands separated by shell operators", () => {
    const { run } = setupScreen();
    run("help && open about");
    run("theme dark; open work");
    run("open about | open work");

    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith("/about");
    expect(setTheme).not.toHaveBeenCalled();
  });

  it("ignores Enter spam on an empty line", async () => {
    const { user, input } = setupScreen();
    await user.click(input);
    for (let i = 0; i < 100; i += 1) {
      fireEvent.submit(input.closest("form") as HTMLFormElement);
    }
    await user.keyboard("{Enter}{Enter}{Enter}");

    expect(screen.queryByText(/command not found/)).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(push).not.toHaveBeenCalled();
  });

  it("does not repeat a navigation when Enter is spammed after one command", async () => {
    const { user, run } = setupScreen();
    run("open about");
    await user.keyboard("{Enter}{Enter}{Enter}");

    expect(push).toHaveBeenCalledTimes(1);
  });

  it("handles help x50 in a finite time", { timeout: 30_000 }, () => {
    const { run } = setupScreen();
    const started = Date.now();
    for (let i = 0; i < 50; i += 1) run("help");

    expect(screen.getAllByText(/print a section here/)).toHaveLength(50);
    expect(Date.now() - started).toBeLessThan(20_000);
  });

  it("Tab with a very long argument is harmless", () => {
    const { run, input, key } = setupScreen();
    const long = `open ${"z".repeat(10_000)}`;
    fireEvent.change(input, { target: { value: long } });
    key("Tab");

    expect(input).toHaveValue(long);
    run("help");
    expect(push).not.toHaveBeenCalled();
  });

  it("Tab on whitespace-only input keeps it unchanged", () => {
    const { input, key } = setupScreen();
    fireEvent.change(input, { target: { value: "   " } });
    key("Tab");

    expect(input).toHaveValue("   ");
  });

  it("Tab never completes to an object property name", () => {
    const { input, key } = setupScreen();
    fireEvent.change(input, { target: { value: "open con" } });
    key("Tab");

    expect(input).toHaveValue("open contact");
  });
});

describe("TerminalScreen: history bounds", () => {
  // 25 commands and 60 presses overshoot every boundary several times over;
  // each key press re-renders the entry list, so bigger numbers only make the
  // test slow under jsdom.
  it(
    "never goes out of range after 25 commands and many arrow presses",
    { timeout: 30_000 },
    () => {
      const { run, input, key } = setupScreen();
      for (let i = 0; i < 25; i += 1) run(`zz${i}`);

      for (let i = 0; i < 60; i += 1) key("ArrowUp");
      expect(input).toHaveValue("zz0");

      key("ArrowDown");
      expect(input).toHaveValue("zz1");

      for (let i = 0; i < 60; i += 1) key("ArrowDown");
      expect(input).toHaveValue("");

      key("ArrowUp");
      expect(input).toHaveValue("zz24");
    },
  );

  it(
    "alternating arrows never produce undefined or stale text",
    { timeout: 30_000 },
    () => {
      const { run, input, key } = setupScreen();
      for (let i = 0; i < 12; i += 1) run(`q${i}`);

      for (let i = 0; i < 80; i += 1) {
        key(i % 5 < 3 ? "ArrowUp" : "ArrowDown");
        expect(input.value).not.toContain("undefined");
        expect(input.value === "" || /^q\d+$/.test(input.value)).toBe(true);
      }
    },
  );

  it("history survives clear and still recalls the clear command", () => {
    const { run, input, key } = setupScreen();
    run("zz1");
    run("clear");
    key("ArrowUp");

    expect(input).toHaveValue("clear");
    key("ArrowUp");
    expect(input).toHaveValue("zz1");
    key("ArrowUp");
    expect(input).toHaveValue("zz1");
  });

  it("a recalled history line can be run again", () => {
    const { run, input, key, form } = setupScreen();
    run("open work");
    key("ArrowUp");
    fireEvent.submit(form);

    expect(input).toHaveValue("");
    expect(push).toHaveBeenCalledTimes(2);
    expect(push).toHaveBeenLastCalledWith("/work");
  });
});

describe("TerminalScreen: contact view stays isolated from the terminal", () => {
  function openContact() {
    const screenApi = setupScreen();
    screenApi.run("contact");
    const name = screen.getByLabelText(/^Name:/) as HTMLInputElement;
    const email = screen.getByLabelText(/^Email:/) as HTMLInputElement;
    const message = screen.getByLabelText(/^Message:/) as HTMLTextAreaElement;
    return { ...screenApi, name, email, message };
  }

  it("Enter inside the contact fields does not run terminal commands", async () => {
    const { user, input, name, message } = openContact();
    await user.type(name, "help{Enter}");
    await user.type(name, "{Enter}open work{Enter}");
    await user.type(message, "open about{Enter}theme light{Enter}");

    expect(push).not.toHaveBeenCalled();
    expect(setTheme).not.toHaveBeenCalled();
    expect(screen.queryByText(/print a section here/)).not.toBeInTheDocument();
    expect(screen.queryByText(/command not found/)).not.toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("an invalid contact submit shows validation errors only", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { user, name } = openContact();
    await user.type(name, "{Enter}");

    expect((await screen.findAllByText(/^error:/)).length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByText(/command not found/)).not.toBeInTheDocument();
  });

  it("a valid submit posts the form without touching the terminal", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ status: 200 });
    vi.stubGlobal("fetch", fetchMock);
    const { user, name, email, message } = openContact();
    await user.type(name, "Mallory");
    await user.type(email, "mallory@example.com");
    await user.type(message, "open about please, this is long enough");
    await user.click(screen.getByRole("button", { name: "[Submit]" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0][0]).toBe("/api/contact");
    expect(push).not.toHaveBeenCalled();
    expect(setTheme).not.toHaveBeenCalled();
    expect(screen.queryByText(/command not found/)).not.toBeInTheDocument();
    const statuses = screen.getAllByRole("status");
    expect(statuses[statuses.length - 1]).toHaveTextContent(
      "Output printed: contact",
    );
  });

  it("typing in the contact form does not steal or change the command line", async () => {
    const { user, input, name } = openContact();
    fireEvent.change(input, { target: { value: "keep me" } });
    await user.type(name, "abc");

    expect(input).toHaveValue("keep me");
    expect(name).toHaveValue("abc");
  });
});

describe("CommandPrompt: hostile text is plain text", () => {
  it.each(HOSTILE)("renders %j without creating elements", (raw) => {
    const { run, container } = setupPrompt();
    run(raw);

    expect(container.querySelector("script, img, svg, b")).toBeNull();
    expect(container.querySelector("[onerror], [onload]")).toBeNull();
    expect(screen.getByText(`$ ${raw}`)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});

describe("CommandPrompt: navigation targets", () => {
  it.each(NAV_TARGETS)("%j only navigates to a known route", (command) => {
    const { run } = setupPrompt();
    run(command);

    expectOnlyKnownRoutes([...KNOWN_ROUTES, "/resume"]);
  });

  it.each([
    "cd //evil.com",
    "cd https://evil.com",
    "cd javascript:alert(1)",
    "cd ../../etc",
    "cd %2e%2e",
    "cd about/../../x",
    "cat /etc/passwd",
  ])("%j does not navigate at all", (command) => {
    const { run } = setupPrompt();
    run(command);

    expect(push).not.toHaveBeenCalled();
  });
});

describe("CommandPrompt: names that exist on every object", () => {
  it.each(OBJECT_NAMES)("cd %s is an unknown page", (name) => {
    const { run } = setupPrompt();
    run(`cd ${name}`);

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText(`cd: no such page: ${name}`)).toBeInTheDocument();
  });

  it.each(OBJECT_NAMES)("%s as a command is not found", (name) => {
    const { run } = setupPrompt();
    run(name);

    expect(push).not.toHaveBeenCalled();
    expect(
      screen.getByText(`command not found: ${name}. try 'help'`),
    ).toBeInTheDocument();
  });

  it.each(OBJECT_NAMES)("theme and lang reject %s", (name) => {
    const { run } = setupPrompt();
    run(`theme ${name}`);
    expect(
      screen.getByText("usage: theme dark | light | system"),
    ).toBeVisible();
    run(`lang ${name}`);

    expect(setTheme).not.toHaveBeenCalled();
    expect(useLanguageStore.getState().language).toBe("en");
    expect(screen.getByText("usage: lang en | id")).toBeInTheDocument();
  });
});

describe("CommandPrompt: weird shapes and history", () => {
  it("survives a 10,000-character line and unicode", () => {
    const { run, input } = setupPrompt();
    run("x".repeat(10_000));
    expect(input).toHaveValue("");
    run("😀 ‮ مرحبا open\u0000about");

    expect(push).not.toHaveBeenCalled();
  });

  it.each([";;", "&&", "|", "$()"])(
    "treats %j as an unknown command",
    (raw) => {
      const { run } = setupPrompt();
      run(raw);

      expect(
        screen.getByText(`command not found: ${raw}. try 'help'`),
      ).toBeInTheDocument();
    },
  );

  it("help x50 finishes in a finite time", { timeout: 30_000 }, () => {
    const { run } = setupPrompt();
    const started = Date.now();
    for (let i = 0; i < 50; i += 1) run("help");

    expect(screen.getByText("commands:")).toBeInTheDocument();
    expect(Date.now() - started).toBeLessThan(20_000);
  });

  it("history index never leaves range over 200 commands", () => {
    const { run, input, key } = setupPrompt();
    for (let i = 0; i < 200; i += 1) run(`zz${i}`);

    for (let i = 0; i < 500; i += 1) key("ArrowUp");
    expect(input).toHaveValue("zz0");
    for (let i = 0; i < 500; i += 1) key("ArrowDown");
    expect(input).toHaveValue("");
    key("ArrowUp");
    expect(input).toHaveValue("zz199");
  });

  it("Tab with whitespace-only and long input is harmless", () => {
    const { input, key } = setupPrompt();
    fireEvent.change(input, { target: { value: "   " } });
    key("Tab");
    expect(input).toHaveValue("   ");

    const long = `cd ${"z".repeat(10_000)}`;
    fireEvent.change(input, { target: { value: long } });
    key("Tab");
    expect(input).toHaveValue(long);
  });

  it("Tab on a command with leading whitespace completes as a command", () => {
    const { input, key } = setupPrompt();
    fireEvent.change(input, { target: { value: " he" } });
    key("Tab");

    expect(input.value.trim()).toBe("help");
  });
});
