import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Recent Node versions ship an experimental global `localStorage` that is
// unusable without a flag and shadows jsdom's. Stores using zustand `persist`
// (e.g. the language store) need a working one, so provide an in-memory one.
function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => Array.from(data.keys())[index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, String(value)),
  };
}

let hasWorkingStorage = false;
try {
  hasWorkingStorage = typeof globalThis.localStorage?.setItem === "function";
} catch {
  hasWorkingStorage = false;
}

if (!hasWorkingStorage) {
  vi.stubGlobal("localStorage", createMemoryStorage());
}
