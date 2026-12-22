import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StatusClock, formatClock } from "./status-clock";

describe("formatClock", () => {
  it("formats day-month-year and 24h time with zero padding", () => {
    expect(formatClock(new Date(2026, 10, 8, 22, 26))).toBe("08-11-26 22:26");
    expect(formatClock(new Date(2031, 0, 2, 3, 4))).toBe("02-01-31 03:04");
  });

  it("handles midnight and the end of the year", () => {
    expect(formatClock(new Date(2026, 11, 31, 0, 0))).toBe("31-12-26 00:00");
    expect(formatClock(new Date(2099, 11, 31, 23, 59))).toBe("31-12-99 23:59");
  });
});

describe("StatusClock", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 8, 22, 26, 10));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the current date and time", () => {
    const { container } = render(<StatusClock />);

    expect(container).toHaveTextContent("DATE: 08-11-26 · TIME: 22:26");
  });

  it("is decorative: hidden from assistive technology", () => {
    const { container } = render(<StatusClock />);

    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("moves on when the minute changes", () => {
    const { container } = render(<StatusClock />);
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(container).toHaveTextContent("TIME: 22:27");
  });

  it("stops its timer when removed", () => {
    const { unmount } = render(<StatusClock />);
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
