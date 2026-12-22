export const VIEWS = [
  "about",
  "work",
  "github",
  "contact",
  "links",
  "learning",
] as const;
export type View = (typeof VIEWS)[number];

export const FILES = [
  "about.md",
  "work/",
  "github/",
  "contact.sh",
  "links.txt",
  "learning.md",
];

export const ROUTES: Record<string, string> = {
  home: "/",
  about: "/about",
  work: "/work",
  github: "/github",
  contact: "/contact",
};

export const COMMANDS = [
  "help",
  "ls",
  "cat",
  "open",
  "cd",
  "whoami",
  "fastfetch",
  "neofetch",
  "resume",
  "theme",
  "lang",
  "clear",
  ...VIEWS,
];

// "about.md", "./contact.sh", "work/" and "ABOUT" all map to a view.
export function toView(arg: string): View | undefined {
  const key = arg
    .toLowerCase()
    .replace(/^\.\//, "")
    .replace(/\/$/, "")
    .replace(/\.(md|txt|sh)$/, "");
  return VIEWS.find((view) => view === key);
}

export interface ParsedInput {
  first: string;
  name: string;
  arg: string;
}

// Only the first argument matters to every command, extra words are ignored.
export function parseInput(raw: string): ParsedInput {
  const [first = "", ...rest] = raw.trim().split(/\s+/);
  return { first, name: first.toLowerCase(), arg: rest[0] ?? "" };
}

// Maps `open`/`cd` arguments to a route. "", "~", ".." and "/" mean home.
export function resolveRoute(arg: string): string | undefined {
  const key = arg
    .toLowerCase()
    .replace(/^[~./]+/, "")
    .replace(/\/$/, "");
  const name = key || "home";
  // Own keys only: `ROUTES["constructor"]` would otherwise resolve to the
  // inherited Object function and be pushed to the router.
  return Object.prototype.hasOwnProperty.call(ROUTES, name)
    ? ROUTES[name]
    : undefined;
}

// Tab completion: the first word completes against commands, the argument of
// open/cd against pages, anything else against files. No match = unchanged.
export function completeInput(value: string): string {
  // Leading spaces must not turn the first word into an "argument".
  const indent = value.slice(0, value.length - value.trimStart().length);
  const parts = value.trimStart().split(/\s+/);
  const last = parts[parts.length - 1].toLowerCase();
  if (!last) return value;

  const pool =
    parts.length === 1
      ? COMMANDS
      : ["open", "cd"].includes(parts[0].toLowerCase())
        ? Object.keys(ROUTES)
        : FILES;

  const match = pool.find((item) => item.startsWith(last));
  if (!match) return value;

  parts[parts.length - 1] = match;
  return indent + parts.join(" ");
}

// Up/down through previously submitted commands. `index` may equal
// `history.length`, which stands for the empty "new line" below the newest.
export function stepHistory(
  history: string[],
  index: number,
  direction: "up" | "down",
): { index: number; value: string } {
  const next =
    direction === "up"
      ? Math.max(index - 1, 0)
      : Math.min(index + 1, history.length);
  return { index: next, value: history[next] ?? "" };
}
