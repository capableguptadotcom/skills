import type { Order } from "./types.ts";

// Postgres in production. Each call is one statement; there is no transaction around consecutive calls.
export interface OrderTable {
  get(id: string): Promise<Order | undefined>;
  update(id: string, patch: Partial<Order>): Promise<void>;
  listByStatus(status: Order["status"]): Promise<Order[]>;
}
