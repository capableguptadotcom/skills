import { test, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { MemoryStore } from "../src/store.ts";
import { Events } from "../src/events.ts";
import { createPublicServer, createInternalServer, board } from "../src/server.ts";
import { stateAt, applySilence, startTicker, serverNow } from "../src/state.ts";

const T0 = Date.parse("2026-11-29T12:00:00.000Z");

let store: MemoryStore;
let clock: { now: number };
let deps: { store: MemoryStore; now: () => number; events: Events };
let pub: Server;
let internal: Server;
let pubUrl: string;
let internalUrl: string;
let abort: AbortController;

function listen(server: Server): Promise<string> {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
    });
  });
}

beforeEach(async () => {
  store = new MemoryStore();
  clock = { now: T0 };
  deps = { store, now: () => clock.now, events: new Events() };
  pub = createPublicServer(deps);
  internal = createInternalServer(deps);
  pubUrl = await listen(pub);
  internalUrl = await listen(internal);
  abort = new AbortController();
});

afterEach(async () => {
  mock.timers.reset();
  abort.abort();
  pub.closeAllConnections();
  internal.closeAllConnections();
  await Promise.all([
    new Promise((r) => pub.close(r)),
    new Promise((r) => internal.close(r)),
  ]);
});

async function register(name?: string) {
  const res = await fetch(`${internalUrl}/internal/agents`, {
    method: "POST",
    body: JSON.stringify(name === undefined ? {} : { name }),
  });
  return (await res.json()) as { agent_id: string; token: string };
}

async function report(token: string, seq: number) {
  const res = await fetch(`${pubUrl}/v1/reports`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ run_id: "run-1", seq, status: "ok" }),
  });
  assert.equal(res.status, 204);
}

function only() {
  const [a] = store.list();
  return { state: a.state, changedAt: a.stateChangedAt };
}

interface BoardEvent {
  server_now: number;
  agents: { state: string | null; state_changed_at: number | null; last_seen: number | null }[];
}

async function openEvents() {
  const res = await fetch(`${internalUrl}/events`, { signal: abort.signal });
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  return async function next(): Promise<BoardEvent> {
    for (;;) {
      const end = buf.indexOf("\n\n");
      if (end !== -1) {
        const raw = buf.slice(0, end);
        buf = buf.slice(end + 2);
        const data = raw.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n");
        if (data) return JSON.parse(data) as BoardEvent;
        continue;
      }
      const { value, done } = await reader.read();
      if (done) throw new Error("event stream ended");
      buf += value;
    }
  };
}

test("stateAt: live below 30 s, stale from 30 s, offline from 120 s", () => {
  assert.equal(stateAt(T0, T0), "live");
  assert.equal(stateAt(T0, T0 + 29_900), "live");
  assert.equal(stateAt(T0, T0 + 29_999), "live");
  assert.equal(stateAt(T0, T0 + 30_000), "stale");
  assert.equal(stateAt(T0, T0 + 119_999), "stale");
  assert.equal(stateAt(T0, T0 + 120_000), "offline");
  assert.equal(stateAt(T0, T0 + 3_600_000), "offline");
});

test("fake clock: live → stale → offline → live, with each change time recorded", { timeout: 5000 }, async () => {
  const { token } = await register("a");
  assert.deepEqual(only(), { state: undefined, changedAt: undefined }, "never reported");
  // Silence never makes a never-reported agent stale or offline.
  assert.equal(applySilence(store, T0 + 600_000), false);
  assert.deepEqual(only(), { state: undefined, changedAt: undefined });

  await report(token, 0);
  assert.deepEqual(only(), { state: "live", changedAt: T0 });

  assert.equal(applySilence(store, T0 + 29_900), false);
  assert.deepEqual(only(), { state: "live", changedAt: T0 }, "still live at 29.9 s");

  assert.equal(applySilence(store, T0 + 30_000), true);
  assert.deepEqual(only(), { state: "stale", changedAt: T0 + 30_000 });
  assert.equal(applySilence(store, T0 + 31_000), false, "no repeat change");
  assert.deepEqual(only(), { state: "stale", changedAt: T0 + 30_000 });

  assert.equal(applySilence(store, T0 + 120_000), true);
  assert.deepEqual(only(), { state: "offline", changedAt: T0 + 120_000 });

  clock.now = T0 + 200_000;
  await report(token, 1);
  assert.deepEqual(only(), { state: "live", changedAt: T0 + 200_000 }, "live again on a report");

  // A report while already live keeps the earlier change time.
  clock.now = T0 + 210_000;
  await report(token, 2);
  assert.deepEqual(only(), { state: "live", changedAt: T0 + 200_000 });
});

test("a skipped tick still records the exact boundary time", async () => {
  const { token } = await register("a");
  await report(token, 0);
  applySilence(store, T0 + 500_000);
  assert.deepEqual(only(), { state: "offline", changedAt: T0 + 120_000 });
});

test("ticker: a silent agent changes state and is broadcast with no incoming request", { timeout: 5000 }, async () => {
  const { token } = await register("a");
  await report(token, 0);
  const next = await openEvents();
  const first = await next();
  assert.equal(first.agents[0].state, "live");
  assert.equal(first.agents[0].state_changed_at, T0);

  mock.timers.enable({ apis: ["setInterval"] });
  const stop = startTicker(store, deps.now, () => deps.events.publish(board(deps)));
  try {
    clock.now = T0 + 29_000;
    mock.timers.tick(1000);
    clock.now = T0 + 30_000;
    mock.timers.tick(1000);
    const stale = await next();
    assert.equal(stale.agents[0].state, "stale");
    assert.equal(stale.agents[0].state_changed_at, T0 + 30_000);
    assert.equal(stale.agents[0].last_seen, T0, "last seen unchanged: no report arrived");

    clock.now = T0 + 120_000;
    mock.timers.tick(1000);
    const offline = await next();
    assert.equal(offline.agents[0].state, "offline");
    assert.equal(offline.agents[0].state_changed_at, T0 + 120_000);
  } finally {
    stop();
  }
});

test("ticker: no broadcast while nothing changes", async () => {
  const { token } = await register("a");
  await report(token, 0);
  mock.timers.enable({ apis: ["setInterval"] });
  let published = 0;
  const stop = startTicker(store, deps.now, () => published++);
  try {
    for (let s = 1; s < 30; s++) {
      clock.now = T0 + s * 1000;
      mock.timers.tick(1000);
    }
    assert.equal(published, 0);
    clock.now = T0 + 30_000;
    mock.timers.tick(1000);
    assert.equal(published, 1);
  } finally {
    stop();
  }
});

test("the board shows never reported agents with no state and no change time", { timeout: 5000 }, async () => {
  await register();
  const next = await openEvents();
  const ev = await next();
  assert.equal(ev.agents[0].state, null);
  assert.equal(ev.agents[0].state_changed_at, null);
  const html = await (await fetch(`${internalUrl}/`)).text();
  assert.match(html, /<th class="observed">State<\/th>/);
  assert.match(html, /<th class="observed">State changed<\/th>/);
});

test("the production clock is in the thresholds' unit, so silent agents go stale and offline (INV-5)", () => {
  mock.timers.enable({ apis: ["Date"], now: T0 });
  const lastSeen = serverNow();
  mock.timers.tick(29_000);
  assert.equal(stateAt(lastSeen, serverNow()), "live");
  mock.timers.tick(1_000);
  assert.equal(stateAt(lastSeen, serverNow()), "stale");
  mock.timers.tick(90_000);
  assert.equal(stateAt(lastSeen, serverNow()), "offline");
});
