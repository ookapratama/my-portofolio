import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";

import { CommandPrompt } from "./command-prompt";

const { push, setTheme } = vi.hoisted(() => ({
  push: vi.fn(),
  setTheme: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/about",
}));
vi.mock("next-themes", () => ({
  useTheme: () => ({ setTheme }),
}));

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <button>other control</button>
      <input aria-label="other field" />
      <CommandPrompt />
    </>,
  );
  const input = screen.getByLabelText("Command prompt") as HTMLInputElement;
  const run = (command: string) => user.type(input, `${command}{Enter}`);
  return { user, input, run };
}

beforeEach(() => {
  push.mockClear();
  setTheme.mockClear();
  useLanguageStore.setState({ language: "en" });
});

describe("CommandPrompt on inner pages", () => {
  it.each([
    ["about", "/about"],
    ["work", "/work"],
    ["github", "/github"],
    ["contact", "/contact"],
    ["cd work", "/work"],
    ["cd ~", "/"],
    ["whoami", "/"],
    ["resume", "/resume"],
  ])("%j navigates to %s", async (command, path) => {
    const { run } = setup();
    await run(command);

    expect(push).toHaveBeenCalledWith(path);
  });

  it("rejects unknown commands and unknown pages", async () => {
    const { run } = setup();
    await run("nope");
    expect(
      screen.getByText("command not found: nope. try 'help'"),
    ).toBeInTheDocument();

    await run("cd nowhere");
    expect(screen.getByText("cd: no such page: nowhere")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("lists pages, themes and languages", async () => {
    const { run } = setup();
    await run("ls");
    expect(
      screen.getByText(/home\s+about\s+work\s+github\s+contact\s+resume/),
    ).toBeInTheDocument();

    await run("theme light");
    expect(setTheme).toHaveBeenCalledWith("light");

    await run("lang id");
    expect(useLanguageStore.getState().language).toBe("id");
  });

  it("prints usage for invalid theme and language", async () => {
    const { run } = setup();
    await run("theme neon");
    await run("lang xx");

    expect(screen.getByText("usage: lang en | id")).toBeInTheDocument();
    expect(setTheme).not.toHaveBeenCalled();
  });

  it("clear empties the output", async () => {
    const { run } = setup();
    await run("help");
    expect(screen.getByText(/commands:/)).toBeInTheDocument();

    await run("clear");
    expect(screen.queryByText(/commands:/)).not.toBeInTheDocument();
  });

  it("completes with Tab and walks history with the arrows", async () => {
    const { user, input, run } = setup();
    await user.type(input, "ab{Tab}");
    expect(input).toHaveValue("about");

    await user.clear(input);
    await run("ls");
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("ls");
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveValue("");
  });

  it("Tab completes after leading spaces", async () => {
    const { user, input } = setup();
    await user.type(input, "  he{Tab}");

    expect(input).toHaveValue("  help");
  });

  it("Tab with nothing to complete does not trap keyboard focus", async () => {
    const { user, input } = setup();
    await user.type(input, "zzz{Tab}");

    expect(input).toHaveValue("zzz");
    expect(input).not.toHaveFocus();
  });

  it("never navigates to inherited object keys", async () => {
    const { run } = setup();
    await run("cd constructor");

    expect(push).not.toHaveBeenCalled();
  });

  it("pressing / focuses the prompt from anywhere", async () => {
    const { user, input } = setup();
    screen.getByRole("button", { name: "other control" }).focus();
    await user.keyboard("/");

    expect(input).toHaveFocus();
    expect(input).toHaveValue("");
  });

  it("does not hijack / while typing in another field", async () => {
    const { user, input } = setup();
    const other = screen.getByLabelText("other field");
    await user.type(other, "a/b");

    expect(other).toHaveValue("a/b");
    expect(input).not.toHaveFocus();
  });

  it("Escape leaves the prompt", async () => {
    const { user, input } = setup();
    await user.click(input);
    await user.keyboard("{Escape}");

    expect(input).not.toHaveFocus();
  });
});
