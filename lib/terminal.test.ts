import { describe, expect, it } from "vitest";

import {
  COMMANDS,
  FILES,
  ROUTES,
  VIEWS,
  completeInput,
  parseInput,
  resolveRoute,
  stepHistory,
  toView,
} from "./terminal";

describe("toView", () => {
  it.each([
    ["about", "about"],
    ["about.md", "about"],
    ["./contact.sh", "contact"],
    ["work/", "work"],
    ["links.txt", "links"],
    ["ABOUT.MD", "about"],
    ["learning.md", "learning"],
  ])("maps %s to %s", (input, expected) => {
    expect(toView(input)).toBe(expected);
  });

  it.each(["", "nope", "about.pdf", "../about", "abou"])(
    "returns undefined for %j",
    (input) => {
      expect(toView(input)).toBeUndefined();
    },
  );

  it("every listed file maps back to a view", () => {
    for (const file of FILES) {
      expect(toView(file)).toBeDefined();
    }
  });
});

describe("parseInput", () => {
  it("splits the command and first argument", () => {
    expect(parseInput("cat about.md")).toEqual({
      first: "cat",
      name: "cat",
      arg: "about.md",
    });
  });

  it("lower-cases the name but keeps the original word", () => {
    expect(parseInput("HELP")).toEqual({
      first: "HELP",
      name: "help",
      arg: "",
    });
  });

  it("tolerates extra whitespace and extra arguments", () => {
    expect(parseInput("  theme    dark   extra  ")).toEqual({
      first: "theme",
      name: "theme",
      arg: "dark",
    });
  });

  it("handles empty input", () => {
    expect(parseInput("   ")).toEqual({ first: "", name: "", arg: "" });
  });
});

describe("resolveRoute", () => {
  it.each([
    ["about", "/about"],
    ["work", "/work"],
    ["github", "/github"],
    ["contact", "/contact"],
    ["WORK", "/work"],
    ["/work", "/work"],
    ["./work/", "/work"],
    ["home", "/"],
  ])("resolves %j to %s", (arg, expected) => {
    expect(resolveRoute(arg)).toBe(expected);
  });

  it.each(["", "~", "..", "/", "~/"])("treats %j as home", (arg) => {
    expect(resolveRoute(arg)).toBe("/");
  });

  it.each(["skills", "dashboard", "experience", "nope"])(
    "does not resolve removed or unknown page %j",
    (arg) => {
      expect(resolveRoute(arg)).toBeUndefined();
    },
  );
});

describe("completeInput", () => {
  it("completes a command name", () => {
    expect(completeInput("ab")).toBe("about");
    expect(completeInput("he")).toBe("help");
    expect(completeInput("fast")).toBe("fastfetch");
  });

  it("completes pages after open/cd", () => {
    expect(completeInput("open co")).toBe("open contact");
    expect(completeInput("cd wo")).toBe("cd work");
    expect(completeInput("OPEN gi")).toBe("OPEN github");
  });

  it("completes files after other commands", () => {
    expect(completeInput("cat ab")).toBe("cat about.md");
    expect(completeInput("cat con")).toBe("cat contact.sh");
    expect(completeInput("ls wo")).toBe("ls work/");
  });

  it("leaves the input untouched when nothing matches", () => {
    expect(completeInput("zzz")).toBe("zzz");
    expect(completeInput("open zzz")).toBe("open zzz");
  });

  it("does nothing for empty input or a trailing space", () => {
    expect(completeInput("")).toBe("");
    expect(completeInput("open ")).toBe("open ");
  });

  it("picks the first match when several commands share a prefix", () => {
    const first = COMMANDS.find((command) => command.startsWith("c"));
    expect(completeInput("c")).toBe(first);
  });
});

describe("stepHistory", () => {
  const history = ["help", "whoami", "about"];

  it("walks up to the oldest entry and stops there", () => {
    let step = stepHistory(history, history.length, "up");
    expect(step).toEqual({ index: 2, value: "about" });
    step = stepHistory(history, step.index, "up");
    expect(step.value).toBe("whoami");
    step = stepHistory(history, step.index, "up");
    expect(step.value).toBe("help");
    step = stepHistory(history, step.index, "up");
    expect(step).toEqual({ index: 0, value: "help" });
  });

  it("walks down to an empty line and stops there", () => {
    let step = stepHistory(history, 1, "down");
    expect(step.value).toBe("about");
    step = stepHistory(history, step.index, "down");
    expect(step).toEqual({ index: 3, value: "" });
    step = stepHistory(history, step.index, "down");
    expect(step).toEqual({ index: 3, value: "" });
  });

  it("is safe with an empty history", () => {
    expect(stepHistory([], -1, "up")).toEqual({ index: 0, value: "" });
    expect(stepHistory([], 0, "down")).toEqual({ index: 0, value: "" });
  });
});

describe("registry consistency", () => {
  it("every view is also a command", () => {
    for (const view of VIEWS) {
      expect(COMMANDS).toContain(view);
    }
  });

  it("routes only point at paths that exist in the app", () => {
    expect(Object.values(ROUTES).sort()).toEqual(
      ["/", "/about", "/contact", "/github", "/work"].sort(),
    );
  });
});
