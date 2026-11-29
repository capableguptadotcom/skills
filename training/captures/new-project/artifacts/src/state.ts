import type { Store } from "./store.ts";

export type State = "live" | "stale" | "offline";

export const STALE_AFTER_MS = 30_000;
export const OFFLINE_AFTER_MS = 120_000;

/** Server time in milliseconds, the unit of the thresholds above (INV-4). */
export const serverNow = (): number => Date.now();

/** State of an agent last seen at `lastSeen`, both in server time (INV-4, INV-5). */
export function stateAt(lastSeen: number, now: number): State {
  const silent = now - lastSeen;
  if (silent >= OFFLINE_AFTER_MS) return "offline";
  if (silent >= STALE_AFTER_MS) return "stale";
  return "live";
}

/** When an agent last seen at `lastSeen` entered `state` through silence. */
function enteredAt(lastSeen: number, state: State): number {
  return state === "offline" ? lastSeen + OFFLINE_AFTER_MS : lastSeen + STALE_AFTER_MS;
}

/**
 * Moves every silent agent to the state its last seen time implies.
 * Returns true if anything changed. Agents that never reported are left alone.
 */
export function applySilence(store: Store, now: number): boolean {
  let changed = false;
  for (const a of store.list()) {
    if (!a.lastReport) continue;
    const next = stateAt(a.lastReport.receivedAt, now);
    if (next !== a.state && next !== "live") {
      store.setState(a.id, next, enteredAt(a.lastReport.receivedAt, next));
      changed = true;
    }
  }
  return changed;
}

/** Applies silence every `intervalMs` and calls `onChange` when a state changed. */
export function startTicker(
  store: Store,
  now: () => number,
  onChange: () => void,
  intervalMs = 1000,
): () => void {
  const timer = setInterval(() => {
    if (applySilence(store, now())) onChange();
  }, intervalMs);
  timer.unref();
  return () => clearInterval(timer);
}
