import type { State } from "./state.ts";

export interface Report {
  runId: string;
  seq: number;
  status: string;
  /** As sent by the agent. Display only; never used for last seen or state (INV-4). */
  sentAt?: string;
  /** Server receive time, ms since epoch. This is "last seen" (INV-4). */
  receivedAt: number;
}

export interface Agent {
  id: string;
  name?: string;
  /** SHA-256 of the token, hex. The token itself is never stored (INV-2). */
  tokenHash: string;
  lastReport?: Report;
  /** Absent until the first accepted report ("never reported"). */
  state?: State;
  /** Server time the agent entered `state`, ms since epoch. */
  stateChangedAt?: number;
}

/** Small seam so persistence can replace the in-memory map later. */
export interface Store {
  createAgent(agent: Agent): void;
  findByTokenHash(tokenHash: string): Agent | undefined;
  recordReport(agentId: string, report: Report): void;
  setState(agentId: string, state: State, changedAt: number): void;
  list(): Agent[];
}

export class MemoryStore implements Store {
  #byId = new Map<string, Agent>();
  #idByTokenHash = new Map<string, string>();

  createAgent(agent: Agent): void {
    this.#byId.set(agent.id, { ...agent });
    this.#idByTokenHash.set(agent.tokenHash, agent.id);
  }

  findByTokenHash(tokenHash: string): Agent | undefined {
    const id = this.#idByTokenHash.get(tokenHash);
    return id === undefined ? undefined : copy(this.#byId.get(id));
  }

  recordReport(agentId: string, report: Report): void {
    const agent = this.#byId.get(agentId);
    if (agent) agent.lastReport = { ...report };
  }

  setState(agentId: string, state: State, changedAt: number): void {
    const agent = this.#byId.get(agentId);
    if (agent) {
      agent.state = state;
      agent.stateChangedAt = changedAt;
    }
  }

  list(): Agent[] {
    return [...this.#byId.values()].map((a) => copy(a)!);
  }
}

function copy(agent: Agent | undefined): Agent | undefined {
  if (!agent) return undefined;
  return { ...agent, lastReport: agent.lastReport && { ...agent.lastReport } };
}
