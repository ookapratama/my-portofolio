"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { useLanguageStore, type Language } from "@/app/store/use-language";
import { routesConfig } from "@/config/routes";
import { SocialLinks } from "@/config/socials";
import { translations } from "@/config/translations";

const PAGES = [
  { cmd: "home", href: "/" },
  ...routesConfig.mainNav.map((item) => ({ cmd: item.cmd, href: item.href })),
  { cmd: "resume", href: "/resume" },
];

const COMMANDS = [
  "help",
  "ls",
  "cd",
  "whoami",
  "links",
  "theme",
  "lang",
  "clear",
  ...PAGES.map((page) => page.cmd),
];

const HELP = [
  "commands:",
  "  ls                 list pages",
  "  cd <page>          open a page (also: just type its name)",
  "  whoami             go home",
  "  links              show social links",
  "  theme <mode>       dark | light | system",
  "  lang <code>        en | id",
  "  clear              clear this output",
  "keys: / focus  |  tab complete  |  up/down history  |  esc leave",
];

export function CommandPrompt() {
  const router = useRouter();
  const { setTheme } = useTheme();
  const { language, setLanguage } = useLanguageStore();
  const t = translations[language].shell;

  const inputRef = useRef<HTMLInputElement>(null);
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const [value, setValue] = useState("");
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey)
        return;
      const el = event.target as HTMLElement | null;
      const typing =
        el?.tagName === "INPUT" ||
        el?.tagName === "TEXTAREA" ||
        el?.tagName === "SELECT" ||
        el?.isContentEditable;
      if (typing) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const findPage = (name: string) => {
    const clean = name.replace(/^[~/]+/, "").toLowerCase();
    if (clean === "" || clean === "..") return PAGES[0];
    return PAGES.find((page) => page.cmd === clean);
  };

  const open = (page: { cmd: string; href: string }) => {
    router.push(page.href);
    return [`-> ${page.href}`];
  };

  const run = (raw: string): string[] => {
    const [first = "", arg = ""] = raw.trim().split(/\s+/);
    const name = first.toLowerCase();

    switch (name) {
      case "help":
        return HELP;
      case "ls":
        return [PAGES.map((page) => page.cmd).join("  ")];
      case "cd": {
        const page = findPage(arg);
        return page ? open(page) : [`cd: no such page: ${arg}`];
      }
      case "whoami":
        return open(PAGES[0]);
      case "links":
        return SocialLinks.map(
          (item) => `${item.name.toLowerCase().padEnd(10)}${item.link}`,
        );
      case "theme": {
        const mode = arg.toLowerCase();
        if (mode === "dark" || mode === "light" || mode === "system") {
          setTheme(mode);
          return [`theme: ${mode}`];
        }
        return ["usage: theme dark | light | system"];
      }
      case "lang": {
        const code = arg.toLowerCase();
        if (code === "en" || code === "id") {
          setLanguage(code as Language);
          return [`lang: ${code}`];
        }
        return ["usage: lang en | id"];
      }
      case "clear":
        return [];
      default: {
        const page = PAGES.find((item) => item.cmd === name);
        return page ? open(page) : [`command not found: ${first}. try 'help'`];
      }
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const raw = value.trim();
    if (!raw) return;
    history.current.push(raw);
    cursor.current = history.current.length;
    setLines([`$ ${raw}`, ...run(raw)]);
    setValue("");
  };

  const completed = (): string => {
    const indent = value.slice(0, value.length - value.trimStart().length);
    const parts = value.trimStart().split(/\s+/);
    const last = parts[parts.length - 1].toLowerCase();
    if (!last) return value;
    const pool = parts.length === 1 ? COMMANDS : PAGES.map((page) => page.cmd);
    const match = pool.find((item) => item.startsWith(last));
    if (!match) return value;
    parts[parts.length - 1] = match;
    return indent + parts.join(" ");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Tab") {
      // Only swallow Tab when it actually completes something, so keyboard
      // users are never trapped in the input.
      const next = completed();
      if (next !== value) {
        event.preventDefault();
        setValue(next);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (cursor.current > 0) cursor.current -= 1;
      setValue(history.current[cursor.current] ?? "");
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (cursor.current < history.current.length) cursor.current += 1;
      setValue(history.current[cursor.current] ?? "");
    } else if (event.key === "Escape") {
      event.currentTarget.blur();
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-6 sm:px-6">
      <div
        role="log"
        aria-live="polite"
        className="mb-2 whitespace-pre-wrap break-words text-muted-foreground"
      >
        {lines.map((line, index) => (
          <p key={`${index}-${line}`}>{line}</p>
        ))}
      </div>
      <form
        onSubmit={onSubmit}
        className="flex items-baseline gap-2 border-l-2 border-transparent pl-2 focus-within:border-primary"
      >
        <label htmlFor="command-prompt" className="sr-only">
          {t.commandLabel}
        </label>
        <span aria-hidden="true" className="select-none text-primary">
          visitor@ooka:~$
        </span>
        <input
          id="command-prompt"
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t.commandHint}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          className="min-w-0 flex-1 bg-transparent text-[16px] caret-primary outline-none placeholder:text-muted-foreground focus-visible:outline-none"
        />
      </form>
    </div>
  );
}
