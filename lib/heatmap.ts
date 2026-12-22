import { type CalendarProps, type Contributions } from "@/config/constants";

const LEVEL_CHAR: Record<Contributions["contributionLevel"], string> = {
  NONE: "·",
  FIRST_QUARTILE: "░",
  SECOND_QUARTILE: "▒",
  THIRD_QUARTILE: "▓",
  FOURTH_QUARTILE: "█",
};

const ROW_LABELS = ["   ", "Mon", "   ", "Wed", "   ", "Fri", "   "];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export interface Heatmap {
  header: string;
  rows: string[];
}

// Renders the contribution calendar as monospace text. Days are placed by
// their real weekday (the first and last weeks can be partial), and
// `maxWeeks` keeps only the most recent weeks (used for narrow screens).
export function buildHeatmap(
  data: CalendarProps | undefined,
  maxWeeks?: number,
): Heatmap {
  const allWeeks = data?.weeks ?? [];
  const weeks = maxWeeks ? allWeeks.slice(-maxWeeks) : allWeeks;

  const grid: string[][] = Array.from({ length: 7 }, () =>
    weeks.map(() => " "),
  );

  weeks.forEach((week, col) => {
    for (const day of week.contributionDays) {
      const row = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      grid[row][col] = LEVEL_CHAR[day.contributionLevel] ?? LEVEL_CHAR.NONE;
    }
  });

  const header = weeks.map(() => " ");
  let lastMonth = -1;
  let nextFree = 0;
  weeks.forEach((week, col) => {
    const month = new Date(`${week.firstDay}T00:00:00Z`).getUTCMonth();
    if (month !== lastMonth && col >= nextFree && col + 3 <= weeks.length) {
      MONTHS[month].split("").forEach((ch, i) => {
        header[col + i] = ch;
      });
      nextFree = col + 4;
    }
    lastMonth = month;
  });

  return {
    header: `    ${header.join("")}`,
    rows: grid.map((cells, row) => `${ROW_LABELS[row]} ${cells.join("")}`),
  };
}

export interface BestDay {
  date: string;
  count: number;
}

export function getBestDay(data: CalendarProps | undefined): BestDay | null {
  let best: BestDay | null = null;
  for (const week of data?.weeks ?? []) {
    for (const day of week.contributionDays) {
      if (day.contributionCount > (best?.count ?? 0)) {
        best = { date: day.date, count: day.contributionCount };
      }
    }
  }
  return best;
}
