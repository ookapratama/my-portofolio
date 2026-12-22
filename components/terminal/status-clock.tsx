"use client";

import { useSyncExternalStore } from "react";

const pad = (value: number) => String(value).padStart(2, "0");

// Date and time to the minute, e.g. "08-11-26 22:26". A string snapshot stays
// identical within a minute, so React only re-renders when it really changes.
export function formatClock(now: Date): string {
  const date = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${pad(
    now.getFullYear() % 100,
  )}`;
  return `${date} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}

const getSnapshot = () => formatClock(new Date());
// Nothing on the server: the clock only appears after hydration, so server and
// client HTML always match.
const getServerSnapshot = () => "";

export function StatusClock() {
  const clock = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!clock) {
    return <span aria-hidden="true" className="inline-block w-[19ch]" />;
  }

  const [date, time] = clock.split(" ");

  return (
    <span aria-hidden="true" className="font-pixel text-xs uppercase">
      DATE: {date} · TIME: {time}
    </span>
  );
}
