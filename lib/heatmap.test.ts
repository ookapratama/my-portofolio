import { describe, expect, it } from "vitest";

import { type CalendarProps } from "@/config/constants";

import { buildHeatmap, getBestDay } from "./heatmap";

const day = (
  date: string,
  contributionCount: number,
  contributionLevel: CalendarProps["weeks"][number]["contributionDays"][number]["contributionLevel"],
) => ({ date, contributionCount, contributionLevel, color: "#000" });

// 2025-01-05 is a Sunday; the second week starts 2025-01-12.
const calendar: CalendarProps = {
  months: [],
  colors: [],
  weeks: [
    {
      firstDay: "2025-01-05",
      contributionDays: [
        day("2025-01-05", 0, "NONE"),
        day("2025-01-06", 2, "FIRST_QUARTILE"),
        day("2025-01-07", 9, "FOURTH_QUARTILE"),
      ],
    },
    {
      firstDay: "2025-01-12",
      contributionDays: [
        day("2025-01-12", 5, "SECOND_QUARTILE"),
        day("2025-01-13", 7, "THIRD_QUARTILE"),
      ],
    },
  ],
};

describe("buildHeatmap", () => {
  it("returns 7 rows and places days by real weekday", () => {
    const { rows } = buildHeatmap(calendar);

    expect(rows).toHaveLength(7);
    expect(rows[0]).toBe("    ·▒"); // Sunday
    expect(rows[1]).toBe("Mon ░▓"); // Monday
    expect(rows[2]).toBe("    █ "); // Tuesday, second week missing
  });

  it("keeps only the most recent weeks when maxWeeks is set", () => {
    const { rows } = buildHeatmap(calendar, 1);

    expect(rows[0]).toBe("    ▒");
    expect(rows[1]).toBe("Mon ▓");
  });

  it("does not crash on empty or missing data", () => {
    expect(buildHeatmap(undefined).rows).toHaveLength(7);
    expect(buildHeatmap({ weeks: [], months: [], colors: [] }).header).toBe(
      "    ",
    );
  });
});

describe("getBestDay", () => {
  it("returns the day with the highest count", () => {
    expect(getBestDay(calendar)).toEqual({ date: "2025-01-07", count: 9 });
  });

  it("returns null when there are no contributions", () => {
    expect(getBestDay(undefined)).toBeNull();
    expect(
      getBestDay({
        months: [],
        colors: [],
        weeks: [
          {
            firstDay: "2025-01-05",
            contributionDays: [day("2025-01-05", 0, "NONE")],
          },
        ],
      }),
    ).toBeNull();
  });
});
