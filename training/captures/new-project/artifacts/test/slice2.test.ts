import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { MemoryStore } from "../src/store.ts";
import { Events } from "../src/events.ts";
import { createPublicServer, createInternalServer } from "../src/server.ts";

const T0 = Date.parse("2026-11-29T12:00:00.000Z");

let clock: { now: number };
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
  clock = { now: T0 };
  const deps = { store: new MemoryStore(), now: () => clock.now, events: new Events() };
  pub = createPublicServer(deps);
  internal = createInternalServer(deps);
  pubUrl = await listen(pub);
  internalUrl = await listen(internal);
  abort = new AbortController();
});

afterEach(async () => {
  abort.abort();
  pub.closeAllConnections();
  internal.closeAllConnections();
  await Promise.all([
    new Promise((r) => pub.close(r)),
    new Promise((r) => internal.close(r)),
  ]);
});

async function register(body: unknown = {}) {
  const res = await fetch(`${internalUrl}/internal/agents`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return (await res.json()) as { agent_id: string; token: string };
}

function report(token: string, body: unknown) {
  return fetch(`${pubUrl}/v1/reports`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

interface AgentView {
  id: string;
  label: string;
  name?: string;
  last_seen: number | null;
  reported: { status: string; sent_at: string | null; run_id: string; seq: number } | null;
}
interface BoardEvent {
  server_now: number;
  agents: AgentView[];
}

/** Opens /events and returns a function that yields the next parsed `data:` event. */
async function openEvents() {
  const res = await fetch(`${internalUrl}/events`, { signal: abort.signal });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") ?? "", /^text\/event-stream/);
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  return async function next(): Promise<BoardEvent> {
    for (;;) {
      const end = buf.indexOf("\n\n");
      if (end !== -1) {
        const raw = buf.slice(0, end);
        buf = buf.slice(end + 2);
        const data = raw
          .split("\n")
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trimStart())
          .join("\n");
        if (data) return JSON.parse(data) as BoardEvent;
        continue; // comment or keep-alive
      }
      const { value, done } = await reader.read();
      if (done) throw new Error("event stream ended");
      buf += value;
    }
  };
}

test("/events sends the current list on connect, and the new list after a report", async () => {
  const named = await register({ name: "build-01" });
  const next = await openEvents();

  const initial = await next();
  assert.equal(initial.agents.length, 1);
  assert.equal(initial.agents[0].id, named.agent_id);
  assert.equal(initial.agents[0].label, "build-01");
  assert.equal(initial.agents[0].last_seen, null, "never reported");
  assert.equal(initial.agents[0].reported, null);

  clock.now = T0 + 7_000;
  const res = await report(named.token, {
    run_id: "run-1",
    seq: 4,
    status: "degraded",
    sent_at: "1999-01-01T00:00:00Z",
  });
  assert.equal(res.status, 204);

  const after = await next();
  assert.equal(after.server_now, T0 + 7_000);
  const [a] = after.agents;
  assert.equal(a.last_seen, T0 + 7_000, "last seen is the server receive time");
  assert.deepEqual(a.reported, {
    status: "degraded",
    sent_at: "1999-01-01T00:00:00Z",
    run_id: "run-1",
    seq: 4,
  });
});

test("registering an agent pushes the new list; an unnamed agent is labeled by its ID", async () => {
  const next = await openEvents();
  assert.deepEqual((await next()).agents, []);

  const { agent_id } = await register({});
  const after = await next();
  assert.equal(after.agents.length, 1);
  assert.equal(after.agents[0].label, agent_id);
  assert.equal(after.agents[0].name, undefined);
});

test("a rejected report pushes nothing", async () => {
  const { token } = await register({ name: "a" });
  const next = await openEvents();
  await next();

  const bad = await fetch(`${pubUrl}/v1/reports`, {
    method: "POST",
    headers: { authorization: "Bearer wrong" },
    body: JSON.stringify({ run_id: "r", seq: 0, status: "x" }),
  });
  assert.equal(bad.status, 401);
  assert.equal((await report(token, { run_id: "r", seq: 0 })).status, 400);
  // A good report afterwards must be the very next event.
  assert.equal((await report(token, { run_id: "r", seq: 1, status: "ok" })).status, 204);
  const ev = await next();
  assert.equal(ev.agents[0].reported?.seq, 1);
});

test("events never carry the token or its hash", async () => {
  const { token } = await register({ name: "a" });
  const res = await fetch(`${internalUrl}/events`, { signal: abort.signal });
  assert.equal(res.status, 200);
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  await report(token, { run_id: "r", seq: 0, status: "ok" });
  let seen = "";
  while (seen.split("\n\n").length < 3) {
    const { value, done } = await reader.read();
    if (done) throw new Error("event stream ended");
    seen += value;
  }
  assert.ok(!seen.includes(token));
  assert.ok(!seen.includes(createHash("sha256").update(token).digest("hex")));
});

test("the internal listener serves the dashboard at /", async () => {
  const res = await fetch(`${internalUrl}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") ?? "", /^text\/html/);
  const html = await res.text();
  assert.match(html, /EventSource\(["']\/events["']\)/);
  assert.match(html, /Observed by the board/);
  assert.match(html, /Reported by the agent/);
});
