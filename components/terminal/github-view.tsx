"use client";

import { useLanguageStore } from "@/app/store/use-language";
import { ExternalLink } from "@/components/terminal/external-link";
import { KeyValue } from "@/components/terminal/key-value";
import { Prompt } from "@/components/terminal/prompt";
import { Section } from "@/components/terminal/section";
import { type CalendarProps } from "@/config/constants";
import { translations } from "@/config/translations";
import { getContributionStats, getStreakStats } from "@/lib/contributions";
import { type RecentRepo } from "@/lib/github";
import { buildHeatmap, getBestDay } from "@/lib/heatmap";

interface GithubViewProps {
  calendar?: CalendarProps;
  repos: RecentRepo[];
  profileUrl: string;
  embedded?: boolean;
}

const NARROW_WEEKS = 26;

function HeatmapBlock({
  calendar,
  maxWeeks,
  className,
}: {
  calendar: CalendarProps;
  maxWeeks?: number;
  className: string;
}) {
  const { header, rows } = buildHeatmap(calendar, maxWeeks);

  return (
    <pre
      aria-hidden="true"
      className={`${className} overflow-x-auto font-mono text-sm leading-[1.25]`}
    >
      <span className="text-muted-foreground">{header}</span>
      {"\n"}
      <span className="text-primary">{rows.join("\n")}</span>
    </pre>
  );
}

export function GithubView({
  calendar,
  repos,
  profileUrl,
  embedded = false,
}: GithubViewProps) {
  const { language } = useLanguageStore();
  const t = translations[language].github;

  const stats = getContributionStats(calendar);
  const streak = getStreakStats(calendar);
  const best = getBestDay(calendar);

  const statItems = [
    {
      key: t.total,
      value: `${stats.total.toLocaleString("en-US")} ${t.totalSuffix}`,
    },
    { key: t.thisWeek, value: `${stats.thisWeek}` },
    {
      key: t.streak,
      value: `${t.current} ${streak.currentStreak} · ${t.longest} ${streak.longestStreak} ${t.days}`,
    },
    {
      key: t.bestDay,
      value: best ? `${best.date} (${best.count})` : "-",
    },
    { key: t.average, value: `${stats.average} ${t.perDay}` },
  ];

  const summary = `${t.heatmapLabel}: ${stats.total} ${t.totalSuffix}.`;

  return (
    <>
      {!embedded && (
        <Prompt as="h1" srLabel={translations[language].nav.dashboard}>
          gh activity
        </Prompt>
      )}

      {!calendar ? (
        <p role="alert" className="mt-4 font-bold text-destructive">
          error: {t.unavailable}
        </p>
      ) : (
        <>
          <Section title={t.statsTitle}>
            <KeyValue items={statItems} />
          </Section>

          <Section title={t.activityTitle}>
            <div role="img" aria-label={summary}>
              <HeatmapBlock calendar={calendar} className="hidden sm:block" />
              <HeatmapBlock
                calendar={calendar}
                maxWeeks={NARROW_WEEKS}
                className="sm:hidden"
              />
            </div>
            <p aria-hidden="true" className="mt-2 text-muted-foreground">
              {t.less} · ░ ▒ ▓ █ {t.more}
            </p>
          </Section>
        </>
      )}

      <Section title={t.reposTitle}>
        {repos.length === 0 ? (
          <p className="text-muted-foreground">
            {calendar ? t.noRepos : t.unavailable}
          </p>
        ) : (
          <ul>
            {repos.map((repo) => (
              <li key={repo.name} className="mb-4">
                <p className="font-medium">
                  <ExternalLink href={repo.url}>{repo.name}</ExternalLink>
                </p>
                <p className="text-muted-foreground">
                  {[
                    repo.language,
                    `★ ${repo.stars}`,
                    repo.pushedAt.slice(0, 10),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {repo.description && (
                  <p className="max-w-prose">{repo.description}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <p className="mt-8">
        <ExternalLink href={profileUrl}>[{t.viewProfile}]</ExternalLink>
      </p>
    </>
  );
}
