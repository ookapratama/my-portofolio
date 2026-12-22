"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import { useLanguageStore, type Language } from "@/app/store/use-language";
import { AboutContent } from "@/components/terminal/about-content";
import { LearningBlock, LinksBlock } from "@/components/terminal/blocks";
import { ContactContent } from "@/components/terminal/contact-content";
import { ExternalLink } from "@/components/terminal/external-link";
import { FetchPanel } from "@/components/terminal/fetch-panel";
import { GithubView } from "@/components/terminal/github-view";
import { WorkList } from "@/components/terminal/work-list";
import { type CalendarProps } from "@/config/constants";
import { profile } from "@/config/profile";
import { siteConfig } from "@/config/site";
import { translations } from "@/config/translations";
import { type RecentRepo } from "@/lib/github";
import {
  FILES,
  VIEWS,
  completeInput,
  parseInput,
  resolveRoute,
  stepHistory,
  toView,
  type View,
} from "@/lib/terminal";

interface TerminalScreenProps {
  calendar?: CalendarProps;
  repos: RecentRepo[];
}

interface Entry {
  id: number;
  command: string;
  output: ReactNode;
}

const HELP = [
  "about work github contact links learning   print a section here",
  "ls [dir]            list files",
  "cat <file>          print a file, e.g. cat about.md",
  "open <page>         open the standalone page (about, work, github, contact)",
  "whoami              who is this",
  "fastfetch           show the profile panel",
  "resume              open the resume in a new tab",
  "theme <mode>        dark | light | system",
  "lang <code>         en | id",
  "clear               clear the screen",
  "tab complete · up/down history",
];

const CLEAR = Symbol("clear");

function Lines({ rows }: { rows: string[] }) {
  return (
    <div className="whitespace-pre-wrap break-words text-muted-foreground">
      {rows.map((row, index) => (
        <p key={index}>{row}</p>
      ))}
    </div>
  );
}

function Prompt() {
  return (
    <span aria-hidden="true" className="select-none whitespace-nowrap">
      <span className="text-primary">{profile.user}</span>
      <span className="text-muted-foreground">@{profile.host}</span>{" "}
      <span>~</span> <span className="text-primary">❯</span>
    </span>
  );
}

export function TerminalScreen({ calendar, repos }: TerminalScreenProps) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const { language, setLanguage } = useLanguageStore();
  const t = translations[language];

  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const entriesRef = useRef<HTMLDivElement>(null);
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const draft = useRef("");
  const nextId = useRef(0);

  const [value, setValue] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      inputRef.current?.focus();
    }
  }, []);

  // "/" jumps back to the prompt from anywhere (after Esc or a click away).
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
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

  useEffect(() => {
    if (entries.length === 0) return;
    entriesRef.current?.lastElementChild?.scrollIntoView({
      block: "start",
      behavior: "auto",
    });
  }, [entries]);

  const renderView = (view: View): ReactNode => {
    switch (view) {
      case "about":
        return <AboutContent embedded />;
      case "work":
        return <WorkList embedded />;
      case "github":
        return (
          <GithubView
            embedded
            calendar={calendar}
            repos={repos}
            profileUrl={siteConfig.links.github}
          />
        );
      case "contact":
        return <ContactContent embedded />;
      case "links":
        return <LinksBlock />;
      case "learning":
        return <LearningBlock />;
    }
  };

  const run = (raw: string): ReactNode | typeof CLEAR => {
    const { first, name, arg } = parseInput(raw);

    if (VIEWS.includes(name as View)) return renderView(name as View);
    if (first.startsWith("./")) {
      const view = toView(first);
      if (view) return renderView(view);
    }

    switch (name) {
      case "help":
        return <Lines rows={HELP} />;
      case "ls": {
        if (!arg) {
          return (
            <p className="flex flex-wrap gap-x-6">
              {FILES.map((file) => (
                <span
                  key={file}
                  className={file.endsWith("/") ? "font-bold" : undefined}
                >
                  {file}
                </span>
              ))}
            </p>
          );
        }
        const view = toView(arg);
        return view ? (
          renderView(view)
        ) : (
          <Lines
            rows={[`ls: cannot access '${arg}': No such file or directory`]}
          />
        );
      }
      case "cat": {
        if (!arg) return <Lines rows={["cat: missing file operand"]} />;
        const view = toView(arg);
        return view ? (
          renderView(view)
        ) : (
          <Lines rows={[`cat: ${arg}: No such file or directory`]} />
        );
      }
      case "open":
      case "cd": {
        const path = resolveRoute(arg);
        if (name === "open" && !arg) {
          return (
            <Lines rows={["usage: open about | work | github | contact"]} />
          );
        }
        if (typeof path !== "string") {
          return <Lines rows={[`${name}: no such page: ${arg}`]} />;
        }
        router.push(path);
        return <Lines rows={[`-> ${path}`]} />;
      }
      case "whoami":
        return <Lines rows={[`${profile.fullName} — ${profile.role}`]} />;
      case "fastfetch":
      case "neofetch":
        return <FetchPanel />;
      case "resume":
        window.open(siteConfig.resumeUrl, "_blank", "noopener,noreferrer");
        return (
          <p className="text-muted-foreground">
            opening{" "}
            <ExternalLink href={siteConfig.resumeUrl}>
              {siteConfig.resumeUrl}
            </ExternalLink>
          </p>
        );
      case "theme": {
        const mode = arg.toLowerCase();
        if (mode === "dark" || mode === "light" || mode === "system") {
          setTheme(mode);
          return <Lines rows={[`theme: ${mode}`]} />;
        }
        return <Lines rows={["usage: theme dark | light | system"]} />;
      }
      case "lang": {
        const code = arg.toLowerCase();
        if (code === "en" || code === "id") {
          setLanguage(code as Language);
          return <Lines rows={[`lang: ${code}`]} />;
        }
        return <Lines rows={["usage: lang en | id"]} />;
      }
      case "clear":
        return CLEAR;
      default:
        return <Lines rows={[`zsh: command not found: ${first}`]} />;
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const raw = value.trim();
    setValue("");
    if (!raw) return;

    history.current.push(raw);
    cursor.current = history.current.length;

    const output = run(raw);
    if (output === CLEAR) {
      setEntries([]);
      setAnnounce("");
      return;
    }

    nextId.current += 1;
    setEntries((prev) => [
      ...prev,
      { id: nextId.current, command: raw, output: output as ReactNode },
    ]);
    // The counter makes repeated identical commands change the text, so
    // screen readers announce each run.
    setAnnounce(`${t.terminal.printed}: ${raw} (#${nextId.current})`);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Tab") {
      // Only swallow Tab when it actually completes something, so keyboard
      // users are never trapped in the input.
      const next = completeInput(value);
      if (next !== value) {
        event.preventDefault();
        setValue(next);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.current.length === 0) return;
      // Remember the half-typed line so ArrowDown can bring it back.
      if (cursor.current >= history.current.length) draft.current = value;
      const step = stepHistory(history.current, cursor.current, "up");
      cursor.current = step.index;
      setValue(step.value);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (history.current.length === 0) return;
      const step = stepHistory(history.current, cursor.current, "down");
      cursor.current = step.index;
      setValue(
        step.index >= history.current.length ? draft.current : step.value,
      );
    } else if (event.key === "Escape") {
      event.currentTarget.blur();
    }
  };

  const focusInput = (event: MouseEvent<HTMLDivElement>) => {
    // On touch screens a stray tap while reading must not pop up the keyboard;
    // the input itself is still tappable.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    if (window.getSelection()?.toString()) return;
    const target = event.target as HTMLElement;
    if (target.closest("a, button, input, textarea, select, label")) return;
    inputRef.current?.focus();
  };

  return (
    <div onClick={focusInput} className="min-h-[8rem]">
      <p className="mb-4 text-muted-foreground"># {t.terminal.tip}</p>

      <div ref={entriesRef}>
        {entries.map((entry) => (
          <div key={entry.id} className="mb-5 pl-[10px]">
            <p className="flex items-baseline gap-2">
              <Prompt />
              <span>{entry.command}</span>
            </p>
            <div className="mt-2">{entry.output}</div>
          </div>
        ))}
      </div>

      <form
        onSubmit={onSubmit}
        className="flex items-baseline gap-2 border-l-2 border-transparent pl-2 focus-within:border-primary"
      >
        <label htmlFor={inputId} className="sr-only">
          {t.shell.commandLabel}
        </label>
        <Prompt />
        <input
          id={inputId}
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t.terminal.placeholder}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          className="min-w-0 flex-1 bg-transparent text-[16px] caret-primary outline-none placeholder:text-muted-foreground focus-visible:outline-none"
        />
      </form>

      <p role="status" aria-live="polite" className="sr-only">
        {announce}
      </p>
    </div>
  );
}
