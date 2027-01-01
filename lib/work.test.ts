import { describe, expect, it } from "vitest";

import { type ExperienceInterface } from "@/config/experience";

import { endTime, formatPeriod, isOngoing, projectDuration } from "./work";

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

describe("projectDuration", () => {
  const en = { yr: "yr", yrs: "yrs", mo: "mo", mos: "mos" };

  it("should count months inclusively when the project is finished", () => {
    const done = make("2025-08-10", "2025-09-20");
    expect(projectDuration(done, "2026-12", en)).toBe("2 mos");
  });

  it("should not need currentMonth when the project is finished", () => {
    const done = make("2025-12-08", "2025-12-11");
    expect(projectDuration(done, null, en)).toBe("1 mo");
  });

  it("should count up to currentMonth when the project is ongoing", () => {
    const ongoing = make("2025-05-14", "now");
    expect(projectDuration(ongoing, "2026-07", en)).toBe("1 yr 3 mos");
  });

  it("should return an empty string when ongoing and currentMonth is null", () => {
    const ongoing = make("2025-05-14", "now");
    expect(projectDuration(ongoing, null, en)).toBe("");
  });

  it("should return an empty string when startDate is invalid", () => {
    expect(projectDuration(make("nope", "2025-09-20"), "2026-12", en)).toBe("");
  });
});

describe("endTime", () => {
  it("sorts ongoing projects above finished ones", () => {
    const ongoing = make("2025-05-14", "now");
    const done = make("2025-08-10", "2025-09-20");
    expect(endTime(ongoing)).toBeGreaterThan(endTime(done));
  });
});
