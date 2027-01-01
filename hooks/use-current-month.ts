"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getSnapshot = () => new Date().toISOString().slice(0, 7);
const getServerSnapshot = () => null;

export function useCurrentMonth(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
