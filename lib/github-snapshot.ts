import { type CalendarProps, type CalendarResponse } from "@/config/constants";
import { getContribution, getRecentRepos, type RecentRepo } from "@/lib/github";

export interface GithubSnapshot {
  calendar?: CalendarProps;
  repos: RecentRepo[];
}

// Keeps only what the text heatmap needs; the per-day colour strings are
// dropped so the payload sent to the browser stays small.
export function trimCalendar(calendar: CalendarProps): CalendarProps {
  return {
    totalContributions: calendar.totalContributions,
    months: [],
    colors: [],
    weeks: (calendar.weeks ?? []).map((week) => ({
      firstDay: week.firstDay,
      contributionDays: (week.contributionDays ?? []).map((day) => ({
        date: day.date,
        contributionCount: day.contributionCount,
        contributionLevel: day.contributionLevel,
        color: "",
      })),
    })),
  };
}

// Never throws: any failure becomes an empty snapshot, which the views render
// as an "unavailable" message instead of crashing the page.
export async function getGithubSnapshot(): Promise<GithubSnapshot> {
  try {
    const [contribution, recent] = await Promise.all([
      getContribution("personal").catch(() => null),
      getRecentRepos("personal").catch(() => null),
    ]);

    const raw =
      contribution && contribution.status === 200
        ? (contribution.data as Partial<CalendarResponse>)
            .contributionsCollection?.contributionCalendar
        : undefined;

    return {
      calendar: raw ? trimCalendar(raw) : undefined,
      repos: recent?.repos ?? [],
    };
  } catch {
    return { repos: [] };
  }
}
