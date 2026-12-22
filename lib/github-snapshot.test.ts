import { beforeEach, describe, expect, it, vi } from "vitest";

import { type CalendarProps } from "@/config/constants";

const { getContribution, getRecentRepos } = vi.hoisted(() => ({
  getContribution: vi.fn(),
  getRecentRepos: vi.fn(),
}));

vi.mock("@/lib/github", () => ({ getContribution, getRecentRepos }));

import { getGithubSnapshot, trimCalendar } from "./github-snapshot";

const calendar: CalendarProps = {
  totalContributions: 12,
  months: [
    {
      name: "Jan",
      firstDay: "2025-01-05",
      totalWeeks: 4,
      contributionCounts: 12,
    },
  ],
  colors: ["#111", "#222"],
  weeks: [
    {
      firstDay: "2025-01-05",
      contributionDays: [
        {
          date: "2025-01-05",
          contributionCount: 3,
          contributionLevel: "SECOND_QUARTILE",
          color: "#40c463",
        },
      ],
    },
  ],
};

const repo = {
  name: "demo",
  description: null,
  url: "https://github.com/x/demo",
  language: "TypeScript",
  stars: 1,
  pushedAt: "2025-01-01T00:00:00Z",
};

beforeEach(() => {
  getContribution.mockReset();
  getRecentRepos.mockReset();
});

describe("trimCalendar", () => {
  it("keeps totals and per-day data used by the heatmap", () => {
    const trimmed = trimCalendar(calendar);

    expect(trimmed.totalContributions).toBe(12);
    expect(trimmed.weeks[0].firstDay).toBe("2025-01-05");
    expect(trimmed.weeks[0].contributionDays[0]).toMatchObject({
      date: "2025-01-05",
      contributionCount: 3,
      contributionLevel: "SECOND_QUARTILE",
    });
  });

  it("drops colour strings and month/colour metadata", () => {
    const trimmed = trimCalendar(calendar);

    expect(trimmed.months).toEqual([]);
    expect(trimmed.colors).toEqual([]);
    expect(trimmed.weeks[0].contributionDays[0].color).toBe("");
  });

  it("survives a malformed calendar instead of throwing", () => {
    const malformed = { totalContributions: 1 } as unknown as CalendarProps;
    const noDays = {
      weeks: [{ firstDay: "2025-01-05" }],
    } as unknown as CalendarProps;

    expect(trimCalendar(malformed).weeks).toEqual([]);
    expect(trimCalendar(noDays).weeks[0].contributionDays).toEqual([]);
  });
});

describe("getGithubSnapshot", () => {
  it("returns a trimmed calendar and repos on success", async () => {
    getContribution.mockResolvedValue({
      status: 200,
      data: { contributionsCollection: { contributionCalendar: calendar } },
    });
    getRecentRepos.mockResolvedValue({ status: 200, repos: [repo] });

    const snapshot = await getGithubSnapshot();

    expect(snapshot.calendar?.totalContributions).toBe(12);
    expect(snapshot.calendar?.weeks[0].contributionDays[0].color).toBe("");
    expect(snapshot.repos).toEqual([repo]);
  });

  it("returns no calendar for a non-200 status (bad token, rate limit)", async () => {
    getContribution.mockResolvedValue({ status: 401, data: {} });
    getRecentRepos.mockResolvedValue({ status: 401, repos: [] });

    expect(await getGithubSnapshot()).toEqual({
      calendar: undefined,
      repos: [],
    });
  });

  it("returns an empty snapshot when both calls reject", async () => {
    getContribution.mockRejectedValue(new Error("network"));
    getRecentRepos.mockRejectedValue(new Error("network"));

    expect(await getGithubSnapshot()).toEqual({
      calendar: undefined,
      repos: [],
    });
  });

  it("keeps repos when only the calendar fails", async () => {
    getContribution.mockRejectedValue(new Error("boom"));
    getRecentRepos.mockResolvedValue({ status: 200, repos: [repo] });

    const snapshot = await getGithubSnapshot();

    expect(snapshot.calendar).toBeUndefined();
    expect(snapshot.repos).toEqual([repo]);
  });

  it("never throws on a malformed 200 response", async () => {
    getContribution.mockResolvedValue({ status: 200, data: {} });
    getRecentRepos.mockResolvedValue({ status: 200, repos: [] });

    await expect(getGithubSnapshot()).resolves.toEqual({
      calendar: undefined,
      repos: [],
    });
  });
});
