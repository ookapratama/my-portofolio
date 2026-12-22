import { describe, expect, it } from "vitest";

import {
  ROUTES,
  completeInput,
  parseInput,
  resolveRoute,
  stepHistory,
  toView,
} from "./terminal";

const KNOWN_ROUTES = ["/", "/about", "/work", "/github", "/contact"];

const OBJECT_NAMES = [
  "constructor",
  "__proto__",
  "toString",
  "hasOwnProperty",
  "valueOf",
  "isPrototypeOf",
  "propertyIsEnumerable",
  "toLocaleString",
  "__defineGetter__",
  "CONSTRUCTOR",
  "~/constructor",
  "./__proto__",
  "constructor/",
];

describe("resolveRoute: hostile and inherited names", () => {
  it.each(OBJECT_NAMES)("does not resolve %j to anything", (name) => {
    expect(resolveRoute(name)).toBeUndefined();
  });

  it.each([
    "//evil.com",
    "https://evil.com",
    "javascript:alert(1)",
    "../../etc",
    "%2e%2e",
    "about/../../x",
    "/etc/passwd",
    "about\0",
    "about ",
    "ABOUT/../..",
    "about?x=1",
    "about#frag",
    "\\\\evil.com",
    "<script>alert(1)</script>",
  ])("never resolves %j to a route outside the known set", (arg) => {
    const route = resolveRoute(arg);
    if (route !== undefined) {
      expect(KNOWN_ROUTES).toContain(route);
    }
  });

  it.each([
    "//evil.com",
    "https://evil.com",
    "javascript:alert(1)",
    "%2e%2e",
    "about/../../x",
    "/etc/passwd",
  ])("rejects %j", (arg) => {
    expect(resolveRoute(arg)).toBeUndefined();
  });

  it("keeps ROUTES values exactly the five known routes", () => {
    expect(Object.values(ROUTES)).toEqual(KNOWN_ROUTES);
  });

  it("resolves very long input without hanging", () => {
    const started = Date.now();
    expect(resolveRoute("a".repeat(100_000))).toBeUndefined();
    expect(resolveRoute("/".repeat(100_000))).toBe("/");
    expect(Date.now() - started).toBeLessThan(2000);
  });
});

describe("toView: hostile input", () => {
  it.each([...OBJECT_NAMES, "", "..", "/", "about.md.md", "about\0"])(
    "does not map %j to a view",
    (arg) => {
      expect(toView(arg)).toBeUndefined();
    },
  );

  it("handles a 10k-character argument", () => {
    expect(toView("x".repeat(10_000))).toBeUndefined();
  });
});

describe("parseInput: weird shapes", () => {
  it.each([
    ["", { first: "", name: "", arg: "" }],
    ["   ", { first: "", name: "", arg: "" }],
    ["\t\t", { first: "", name: "", arg: "" }],
    ["  open   about  ", { first: "open", name: "open", arg: "about" }],
    ["open\tabout", { first: "open", name: "open", arg: "about" }],
    [";;", { first: ";;", name: ";;", arg: "" }],
    ["&&", { first: "&&", name: "&&", arg: "" }],
    ["|", { first: "|", name: "|", arg: "" }],
    ["$()", { first: "$()", name: "$()", arg: "" }],
    ["open about && open work", { first: "open", name: "open", arg: "about" }],
  ])("parses %j", (raw, expected) => {
    expect(parseInput(raw)).toEqual(expected);
  });

  it("keeps the original casing in first and lowercases name", () => {
    expect(parseInput("OpEn AbOuT")).toEqual({
      first: "OpEn",
      name: "open",
      arg: "AbOuT",
    });
  });

  it("handles unicode, emoji, RTL and null bytes without throwing", () => {
    for (const raw of [
      "😀 open",
      "‮open about",
      "open\u0000about",
      "ｏｐｅｎ about",
      "İ about",
    ]) {
      expect(() => parseInput(raw)).not.toThrow();
      expect(typeof parseInput(raw).name).toBe("string");
    }
  });

  it("splits a 10k-character line quickly", () => {
    const raw = `open ${"a ".repeat(5000)}`;
    const started = Date.now();
    const parsed = parseInput(raw);
    expect(parsed.arg).toBe("a");
    expect(Date.now() - started).toBeLessThan(1000);
  });
});

describe("completeInput: adversarial", () => {
  it.each(["", " ", "   ", "\t", "open ", "open   ", "cat  "])(
    "leaves %j unchanged",
    (value) => {
      expect(completeInput(value)).toBe(value);
    },
  );

  it.each([
    "zzz",
    "open zzz",
    "cat nope",
    "theme d",
    "constructor",
    "__proto__",
  ])("leaves a prefix of nothing (%j) unchanged", (value) => {
    expect(completeInput(value)).toBe(value);
  });

  it("is case-insensitive", () => {
    expect(completeInput("AB")).toBe("about");
    expect(completeInput("OPEN AB")).toBe("OPEN about");
    expect(completeInput("CAT AB")).toBe("CAT about.md");
  });

  it("completes the argument even with several spaces between words", () => {
    expect(completeInput("open    co")).toMatch(/^open\s+contact$/);
  });

  it("completes a command that has leading whitespace as a command", () => {
    expect(completeInput(" ab").trim()).toBe("about");
  });

  it("returns a 10k-character argument unchanged and quickly", () => {
    const value = `open ${"a".repeat(10_000)}`;
    const started = Date.now();
    expect(completeInput(value)).toBe(value);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it("does not throw on unicode, null bytes or punctuation", () => {
    for (const value of ["😀", "‮", "\0", ";;", "&&", "|", "$()", "o\0"]) {
      expect(() => completeInput(value)).not.toThrow();
    }
  });
});

describe("stepHistory: bounds", () => {
  it("is safe on empty history from any index", () => {
    for (const index of [-1, 0, 1, 99]) {
      for (const direction of ["up", "down"] as const) {
        const step = stepHistory([], index, direction);
        expect(step.value).toBe("");
        expect(step.index).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("never leaves [0, length] over 1000 alternating and repeated steps", () => {
    const history = Array.from({ length: 200 }, (_, i) => `cmd${i}`);
    let index = history.length;
    const pattern: ("up" | "down")[] = [];
    for (let i = 0; i < 1000; i += 1) {
      pattern.push(i % 7 < 4 ? "up" : "down");
    }
    for (const direction of pattern) {
      const step = stepHistory(history, index, direction);
      index = step.index;
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThanOrEqual(history.length);
      expect(step.value).toBe(history[index] ?? "");
    }
  });

  it("clamps at both ends", () => {
    const history = ["a", "b"];
    let step = { index: 2, value: "" };
    for (let i = 0; i < 50; i += 1) {
      step = stepHistory(history, step.index, "up");
    }
    expect(step).toEqual({ index: 0, value: "a" });
    for (let i = 0; i < 50; i += 1) {
      step = stepHistory(history, step.index, "down");
    }
    expect(step).toEqual({ index: 2, value: "" });
  });

  it("does not return history entries named after object properties", () => {
    const step = stepHistory(["constructor", "__proto__"], 2, "up");
    expect(step.value).toBe("__proto__");
  });
});
