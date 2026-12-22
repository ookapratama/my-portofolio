import { FetchPanel } from "@/components/terminal/fetch-panel";
import { TerminalScreen } from "@/components/terminal/terminal-screen";
import { type CalendarProps } from "@/config/constants";
import { profile } from "@/config/profile";
import { siteConfig } from "@/config/site";
import { type RecentRepo } from "@/lib/github";

interface HomeTerminalProps {
  calendar?: CalendarProps;
  repos: RecentRepo[];
}

function CardBar({ left, right }: { left: string; right: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex justify-between gap-4 border-b border-border px-4 py-2 font-pixel text-xs uppercase text-muted-foreground"
    >
      <span>{left}</span>
      <span>
        {right}: <span className="text-primary">Online</span>
      </span>
    </div>
  );
}

// Landing: a profile card (the only info shown up front) and, below it, a
// terminal that prints the other sections on demand. The tabs in the header
// are the main way around; typing is the second, optional route.
export function HomeTerminal({ calendar, repos }: HomeTerminalProps) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="sr-only">Ooka Pratama — terminal portfolio</h1>

      <section aria-label="Profile" className="border border-border">
        <CardBar left="User profile" right="Net_status" />
        <div className="p-5">
          <p className="font-pixel text-3xl uppercase leading-tight text-primary sm:text-4xl">
            {siteConfig.authorName}
          </p>
          <p className="mt-1 font-pixel text-sm uppercase tracking-wider text-muted-foreground">
            {profile.role}
          </p>
          <div className="mt-5 border-t border-border pt-5">
            <FetchPanel />
          </div>
        </div>
      </section>

      <section aria-label="Terminal" className="mt-6 border border-border">
        <CardBar left="Terminal" right="Shell" />
        <div className="p-5">
          <TerminalScreen calendar={calendar} repos={repos} />
        </div>
      </section>
    </div>
  );
}
