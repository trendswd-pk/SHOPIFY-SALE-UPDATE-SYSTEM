/**
 * Isolated demo CRUD (localStorage).
 * Use only while Demo Mode guest session is active — never touch production DB/APIs.
 */

import { isDemoMode } from "./session";

const PREFIX = "demo:shopify-sale-update-system:guest:";

function assertDemo(): void {
  if (!isDemoMode()) {
    throw new Error("Demo store is only available in Demo Mode.");
  }
}

export function demoGet<T>(resource: string, fallback: T): T {
  assertDemo();
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + resource);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function demoSet<T>(resource: string, value: T): void {
  assertDemo();
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PREFIX + resource, JSON.stringify(value));
}

export function demoRemove(resource: string): void {
  assertDemo();
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PREFIX + resource);
}

export function resetDemoData(keys: string[]): void {
  assertDemo();
  if (typeof window === "undefined") return;
  for (const key of keys) {
    window.localStorage.removeItem(PREFIX + key);
  }
}
