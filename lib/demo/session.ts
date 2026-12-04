/**
 * In-app Demo Mode session helpers.
 * Wire these into the main product login page (guest Demo button).
 * Storage key: demo:shopify-sale-update-system:session
 */

export const DEMO_SESSION_KEY = "demo:shopify-sale-update-system:session";

export type DemoSession = {
  mode: "guest";
  startedAt: string;
};

export function isDemoMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DEMO_SESSION_KEY) === "guest";
  } catch {
    return false;
  }
}

export function startDemoSession(): void {
  if (typeof window === "undefined") return;
  const session: DemoSession = {
    mode: "guest",
    startedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(DEMO_SESSION_KEY, "guest");
  window.localStorage.setItem(
    `${DEMO_SESSION_KEY}:meta`,
    JSON.stringify(session)
  );
}

export function exitDemoSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DEMO_SESSION_KEY);
  window.localStorage.removeItem(`${DEMO_SESSION_KEY}:meta`);
}

/** True when public Demo Mode is allowed (feature flag). */
export function isDemoModeEnabled(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}
