import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { MemoryStore } from "../src/store.ts";
import { Events } from "../src/events.ts";
import { createPublicServer, createInternalServer } from "../src/server.ts";

const T0 = Date.parse("2026-11-29T12:00:00.000Z");

let store: MemoryStore;
let clock: { now: number };
let pub: Server;
let internal: Server;
let pubUrl: string;
let internalUrl: string;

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
  const deps = { store, now: () => clock.now, events: new Events() };
  pub = createPublicServer(deps);
  internal = createInternalServer(deps);
  pubUrl = await listen(pub);
  internalUrl = await listen(internal);
});

afterEach(async () => {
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
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return { res, json: (await res.json()) as { agent_id: string; token: string } };
}

function report(body: unknown, auth?: string) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (auth !== undefined) headers.authorization = auth;
  return fetch(`${pubUrl}/v1/reports`, {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const goodBody = { run_id: "run-1", seq: 0, status: "ok" };

test("registering returns an ID and token; the store holds only the token's hash", async () => {
  const { res, json } = await register({ name: "build-01" });
  assert.equal(res.status, 201);
  assert.equal(typeof json.agent_id, "string");
  assert.ok(json.token.length >= 43, "token should be 32 random bytes, base64url");

  const agents = store.list();
  assert.equal(agents.length, 1);
  const [agent] = agents;
  assert.equal(agent.id, json.agent_id);
  assert.equal(agent.name, "build-01");
  assert.equal(agent.tokenHash, createHash("sha256").update(json.token).digest("hex"));
  assert.ok(!JSON.stringify(agents).includes(json.token), "raw token must not be stored");
  assert.equal(agent.lastReport, undefined, "a new agent has never reported");
});

test("name is optional at registration", async () => {
  const { res } = await register({});
  assert.equal(res.status, 201);
  assert.equal(store.list()[0].name, undefined);
});

test("registration rejects a non-string name", async () => {
  const res = await fetch(`${internalUrl}/internal/agents`, {
    method: "POST",
    body: JSON.stringify({ name: 42 }),
  });
  assert.equal(res.status, 400);
  assert.equal(store.list().length, 0);
});

test("missing, wrong or malformed token gets the same 401 and changes nothing", async () => {
  const { json } = await register();
  const before = JSON.stringify(store.list());

  const cases: (string | undefined)[] = [
    undefined,
    "Bearer not-a-real-token",
    `Basic ${json.token}`,
    "Bearer",
    `Bearer ${json.token}x`,
  ];
  const bodies = new Set<string>();
  for (const auth of cases) {
    const res = await report(goodBody, auth);
    assert.equal(res.status, 401, `auth=${auth}`);
    bodies.add(await res.text());
  }
  assert.equal(bodies.size, 1, "every 401 has the same body");
  assert.equal(JSON.stringify(store.list()), before);
});

test("a bad body or a too-long status gets 400 and changes nothing", async () => {
  const { json } = await register();
  const auth = `Bearer ${json.token}`;
  const before = JSON.stringify(store.list());

  const bad: unknown[] = [
    "not json",
    "[]",
    "null",
    {},
    { seq: 0, status: "ok" },
    { run_id: "r", status: "ok" },
    { run_id: "r", seq: 0 },
    { run_id: 5, seq: 0, status: "ok" },
    { run_id: "", seq: 0, status: "ok" },
    { run_id: "r", seq: -1, status: "ok" },
    { run_id: "r", seq: 1.5, status: "ok" },
    { run_id: "r", seq: "0", status: "ok" },
    { run_id: "r", seq: 0, status: 7 },
    { run_id: "r", seq: 0, status: "ok", sent_at: "yesterday" },
    { run_id: "r", seq: 0, status: "ok", sent_at: 12345 },
    { run_id: "r", seq: 0, status: "x".repeat(1025) },
  ];
  for (const body of bad) {
    const res = await report(body, auth);
    assert.equal(res.status, 400, `body=${JSON.stringify(body).slice(0, 60)}`);
  }
  assert.equal(JSON.stringify(store.list()), before);

  const atLimit = await report({ run_id: "r", seq: 0, status: "x".repeat(1024) }, auth);
  assert.equal(atLimit.status, 204, "exactly 1,024 characters is accepted");
});

test("an accepted report sets last seen from the injected clock, never from sent_at", async () => {
  const { json } = await register();
  clock.now = T0 + 5_000;

  const res = await report(
    { run_id: "run-1", seq: 3, status: "degraded", sent_at: "1999-01-01T00:00:00Z" },
    `Bearer ${json.token}`,
  );
  assert.equal(res.status, 204);
  assert.equal(await res.text(), "");

  const r = store.list()[0].lastReport;
  assert.ok(r);
  assert.equal(r.receivedAt, T0 + 5_000);
  assert.equal(r.sentAt, "1999-01-01T00:00:00Z");
  assert.equal(r.runId, "run-1");
  assert.equal(r.seq, 3);
  assert.equal(r.status, "degraded");
});

test("the public listener returns 404 for everything except POST /v1/reports", async () => {
  await register();
  for (const path of ["/", "/events", "/internal/agents"]) {
    const get = await fetch(`${pubUrl}${path}`);
    assert.equal(get.status, 404, `GET ${path}`);
    const post = await fetch(`${pubUrl}${path}`, { method: "POST", body: "{}" });
    assert.equal(post.status, 404, `POST ${path}`);
  }
  assert.equal(store.list().length, 1, "no agent registered through the public listener");
});

test("the internal listener does not serve the report endpoint", async () => {
  const { json } = await register();
  const res = await fetch(`${internalUrl}/v1/reports`, {
    method: "POST",
    headers: { authorization: `Bearer ${json.token}` },
    body: JSON.stringify(goodBody),
  });
  assert.equal(res.status, 404);
});
