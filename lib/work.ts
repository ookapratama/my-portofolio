import { type ExperienceInterface } from "@/config/experience";
import { monthDuration, type DurationLabels } from "@/lib/duration";

const isValid = (date: Date) => !Number.isNaN(date.getTime());
const month = (date: Date) => date.toISOString().slice(0, 7);

// An invalid endDate (e.g. `new Date("now")` in the config) means the
// project is still ongoing.
export const isOngoing = (exp: ExperienceInterface) => !isValid(exp.endDate);

// Sort key for "most recent first"; ongoing projects sort above everything.
export const endTime = (exp: ExperienceInterface) =>
  isOngoing(exp) ? Number.MAX_SAFE_INTEGER : exp.endDate.getTime();

export function projectDuration(
  exp: ExperienceInterface,
  currentMonth: string | null,
  labels: DurationLabels,
): string {
  if (!isValid(exp.startDate)) return "";
  const end = isOngoing(exp) ? currentMonth : month(exp.endDate);
  return monthDuration(month(exp.startDate), end, labels);
}

export function formatPeriod(
  exp: ExperienceInterface,
  present = "present",
): string {
  const start = month(exp.startDate);
  const end = isOngoing(exp) ? present : month(exp.endDate);
  return start === end ? start : `${start} → ${end}`;
}
