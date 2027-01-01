export interface DurationLabels {
  yr: string;
  yrs: string;
  mo: string;
  mos: string;
}

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

const monthIndex = (value: string) => {
  const match = MONTH_PATTERN.exec(value);
  return match ? Number(match[1]) * 12 + Number(match[2]) : null;
};

const part = (count: number, one: string, many: string) =>
  count > 0 ? `${count} ${count === 1 ? one : many}` : "";

export function monthDuration(
  start: string,
  end: string | null,
  labels: DurationLabels,
): string {
  const from = monthIndex(start);
  const to = monthIndex(end ?? "");
  if (from === null || to === null || to < from) return "";

  const total = to - from + 1;
  return [
    part(Math.floor(total / 12), labels.yr, labels.yrs),
    part(total % 12, labels.mo, labels.mos),
  ]
    .filter(Boolean)
    .join(" ");
}

export function yearDuration(
  start: number,
  end: number | null,
  labels: DurationLabels,
): string {
  if (end === null || !Number.isInteger(start) || !Number.isInteger(end)) {
    return "";
  }
  return part(end - start, labels.yr, labels.yrs);
}

export function withDuration(period: string, duration: string): string {
  return duration ? `${period} (${duration})` : period;
}
