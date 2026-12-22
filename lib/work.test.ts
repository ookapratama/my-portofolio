import { describe, expect, it } from "vitest";

import { type ExperienceInterface } from "@/config/experience";

import { endTime, formatPeriod, isOngoing } from "./work";

const make = (start: string, end: string) =>
  ({
    startDate: new Date(start),
    endDate: new Date(end),
  }) as ExperienceInterface;

describe("formatPeriod", () => {
  it("formats a closed range as YYYY-MM → YYYY-MM", () => {
    expect(formatPeriod(make("2025-08-10", "2025-09-20"))).toBe(
      "2025-08 → 2025-09",
    );
  });

  it("collapses a range inside one month", () => {
    expect(formatPeriod(make("2025-12-08", "2025-12-11"))).toBe("2025-12");
  });

  it("treats an invalid endDate as ongoing instead of throwing", () => {
    const ongoing = make("2025-05-14", "now");
    expect(isOngoing(ongoing)).toBe(true);
    expect(formatPeriod(ongoing, "sekarang")).toBe("2025-05 → sekarang");
  });
});

describe("endTime", () => {
  it("sorts ongoing projects above finished ones", () => {
    const ongoing = make("2025-05-14", "now");
    const done = make("2025-08-10", "2025-09-20");
    expect(endTime(ongoing)).toBeGreaterThan(endTime(done));
  });
});
