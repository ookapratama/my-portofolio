import { describe, expect, it } from "vitest";

import { monthDuration, withDuration, yearDuration } from "./duration";

const en = { yr: "yr", yrs: "yrs", mo: "mo", mos: "mos" };
const id = { yr: "thn", yrs: "thn", mo: "bln", mos: "bln" };

describe("monthDuration", () => {
  it.each([
    ["2025-01", "2025-01", "1 mo"],
    ["2025-01", "2025-02", "2 mos"],
    ["2025-01", "2025-11", "11 mos"],
    ["2025-01", "2025-12", "1 yr"],
    ["2025-01", "2026-01", "1 yr 1 mo"],
    ["2025-01", "2026-03", "1 yr 3 mos"],
    ["2025-12", "2026-01", "2 mos"],
    ["2024-01", "2025-12", "2 yrs"],
    ["2021-12", "2026-12", "5 yrs 1 mo"],
  ])("should count %s to %s inclusively as %s", (start, end, expected) => {
    expect(monthDuration(start, end, en)).toBe(expected);
  });

  it("should use the given labels when labels are Indonesian", () => {
    expect(monthDuration("2025-01", "2026-03", id)).toBe("1 thn 3 bln");
  });

  it.each([
    ["2025-01", null],
    ["", "2025-01"],
    ["2025-01", ""],
    ["2025", "2025-03"],
    ["2025-1", "2025-03"],
    ["2025-13", "2026-03"],
    ["2025-00", "2025-03"],
    ["2025-01-01", "2025-03"],
    ["2025/01", "2025-03"],
    ["----", "2025-03"],
    ["   ", "2025-03"],
    ["２０２５-０１", "2025-03"],
    ["2025-01", "٢٠٢٥-٠٣"],
    ["2025-03", "2025-02"],
    ["2026-01", "2025-12"],
  ])("should return an empty string when range is %j to %j", (start, end) => {
    expect(monthDuration(start, end, en)).toBe("");
  });
});

describe("yearDuration", () => {
  it.each([
    [2020, 2021, "1 yr"],
    [2019, 2024, "5 yrs"],
  ])("should return the difference for %i to %i as %s", (start, end, out) => {
    expect(yearDuration(start, end, en)).toBe(out);
  });

  it("should use the given labels when labels are Indonesian", () => {
    expect(yearDuration(2019, 2024, id)).toBe("5 thn");
  });

  it.each([
    [2020, null],
    [2020, 2020],
    [2021, 2020],
    [2020.5, 2022],
    [2020, 2022.5],
    [Number.NaN, 2022],
    [2020, Number.POSITIVE_INFINITY],
  ])("should return an empty string when range is %s to %s", (start, end) => {
    expect(yearDuration(start, end, en)).toBe("");
  });
});

describe("withDuration", () => {
  it("should append the duration in parentheses when it is not empty", () => {
    expect(withDuration("2025-01 → 2025-12", "1 yr")).toBe(
      "2025-01 → 2025-12 (1 yr)",
    );
  });

  it("should return the period unchanged when duration is empty", () => {
    expect(withDuration("2025-01 → present", "")).toBe("2025-01 → present");
  });
});
