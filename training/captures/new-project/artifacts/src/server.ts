import { createServer, type IncomingMessage, type ServerResponse, type Server } from "node:http";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Store, Report, Agent } from "./store.ts";
import type { Events } from "./events.ts";

export interface Deps {
  store: Store;
  /** Server clock, ms since epoch. Injected so tests can control it. */
  now: () => number;
  /** Pushes the board to connected dashboards. */
  events: Events;
}

const DASHBOARD_HTML = readFileSync(new URL("./dashboard.html", import.meta.url));

const MAX_BODY_BYTES = 16 * 1024;
export const MAX_STATUS_CHARS = 1024;
const RFC3339 =
  /^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}:\d{2}(\.\d+)?([Zz]|[+-]\d{2}:\d{2})$/;

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Public listener: serves only POST /v1/reports (INV-3, code-level). */
export function createPublicServer(deps: Deps): Server {
  return createServer((req, res) => {
    if (req.method === "POST" && path(req) === "/v1/reports") {
      handleReport(deps, req, res).catch(() => send(res, 500));
    } else {
      send(res, 404);
    }
  });
}

/** Internal listener: registration, the dashboard and its event stream. */
export function createInternalServer(deps: Deps): Server {
  return createServer((req, res) => {
    const p = path(req);
    if (req.method === "POST" && p === "/internal/agents") {
      handleRegister(deps, req, res).catch(() => send(res, 500));
    } else if (req.method === "GET" && p === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(DASHBOARD_HTML);
    } else if (req.method === "GET" && p === "/events") {
      deps.events.subscribe(res, board(deps));
    } else {
      send(res, 404);
    }
  });
}

async function handleRegister(deps: Deps, req: IncomingMessage, res: ServerResponse) {
  const body = await readJson(req, {});
  if (body === undefined || !isObject(body)) return send(res, 400, { error: "invalid body" });
  if (body.name !== undefined && typeof body.name !== "string") {
    return send(res, 400, { error: "name must be a string" });
  }
  const name = typeof body.name === "string" && body.name.trim() !== "" ? body.name : undefined;

  const token = randomBytes(32).toString("base64url");
  const id = randomUUID();
  deps.store.createAgent({ id, name, tokenHash: hashToken(token) });
  // The token leaves the server only here, once (INV-2).
  send(res, 201, { agent_id: id, token });
  deps.events.publish(board(deps));
}

async function handleReport(deps: Deps, req: IncomingMessage, res: ServerResponse) {
  // Authenticate before looking at the body, so unauthenticated callers learn nothing (INV-1).
  const match = /^Bearer ([A-Za-z0-9_-]+)$/.exec(req.headers.authorization ?? "");
  const agent = match ? deps.store.findByTokenHash(hashToken(match[1])) : undefined;
  if (!agent) {
    req.resume();
    return send(res, 401, { error: "unauthorized" });
  }

  const body = await readJson(req);
  const parsed = body === undefined ? "invalid JSON body" : parseReport(body);
  if (typeof parsed === "string") return send(res, 400, { error: parsed });

  // Last seen is the server's receive time, never sent_at (INV-4).
  const receivedAt = deps.now();
  deps.store.recordReport(agent.id, { ...parsed, receivedAt });
  // Any accepted report makes the agent live (INV-5).
  if (agent.state !== "live") deps.store.setState(agent.id, "live", receivedAt);
  send(res, 204);
  deps.events.publish(board(deps));
}

/**
 * What the dashboard sees. Built field by field so the token hash never leaves
 * the server. `last_seen` is observed by the board; `reported` is the agent's
 * own claim (INV-8).
 */
export function board(deps: Deps) {
  return { server_now: deps.now(), agents: deps.store.list().map(agentView) };
}

function agentView(a: Agent) {
  const r = a.lastReport;
  return {
    id: a.id,
    name: a.name,
    label: a.name ?? a.id,
    last_seen: r ? r.receivedAt : null,
    state: a.state ?? null,
    state_changed_at: a.stateChangedAt ?? null,
    reported: r ? { status: r.status, sent_at: r.sentAt ?? null, run_id: r.runId, seq: r.seq } : null,
  };
}

/** Returns the report fields, or an error message. */
function parseReport(body: unknown): Omit<Report, "receivedAt"> | string {
  if (!isObject(body)) return "body must be a JSON object";
  const { run_id, seq, status, sent_at } = body;
  if (typeof run_id !== "string" || run_id === "") return "run_id must be a non-empty string";
  if (typeof seq !== "number" || !Number.isSafeInteger(seq) || seq < 0) {
    return "seq must be an integer >= 0";
  }
  if (typeof status !== "string") return "status must be a string";
  if ([...status].length > MAX_STATUS_CHARS) {
    return `status must be at most ${MAX_STATUS_CHARS} characters`;
  }
  if (sent_at !== undefined) {
    if (typeof sent_at !== "string" || !RFC3339.test(sent_at) || Number.isNaN(Date.parse(sent_at))) {
      return "sent_at must be an RFC 3339 timestamp";
    }
  }
  return { runId: run_id, seq, status, sentAt: sent_at };
}

/** Parsed JSON (or `ifEmpty` for an empty body), or undefined if too large or not JSON. */
async function readJson(req: IncomingMessage, ifEmpty?: unknown): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY_BYTES) return undefined;
    chunks.push(chunk as Buffer);
  }
  if (size === 0 && ifEmpty !== undefined) return ifEmpty;
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return undefined;
  }
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function path(req: IncomingMessage): string {
  return new URL(req.url ?? "/", "http://x").pathname;
}

function send(res: ServerResponse, code: number, body?: unknown) {
  if (body === undefined) {
    res.writeHead(code).end();
  } else {
    res.writeHead(code, { "content-type": "application/json" }).end(JSON.stringify(body));
  }
}
