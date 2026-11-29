import type { OrderTable } from "./db.ts";

export class OrderNotFound extends Error {}
export class InvalidTransition extends Error {}

// Called by the payment provider's webhook when a charge succeeds. Webhooks can arrive minutes late.
export async function markPaid(orders: OrderTable, id: string) {
  const order = await orders.get(id);
  if (!order) throw new OrderNotFound(id);
  await orders.update(id, { status: "paid" });
}

// Customers can cancel from their order page; support can cancel any order.
export async function cancel(orders: OrderTable, id: string) {
  const order = await orders.get(id);
  if (!order) throw new OrderNotFound(id);
  if (order.status === "shipped") throw new InvalidTransition("already shipped");
  await orders.update(id, { status: "canceled" });
}

// Called by the warehouse when a parcel leaves.
export async function ship(orders: OrderTable, id: string) {
  const order = await orders.get(id);
  if (!order) throw new OrderNotFound(id);
  if (order.status !== "paid") throw new InvalidTransition(`cannot ship a ${order.status} order`);
  await orders.update(id, { status: "shipped" });
}

// Called by the carrier integration on delivery.
export async function markDelivered(orders: OrderTable, id: string) {
  const order = await orders.get(id);
  if (!order) throw new OrderNotFound(id);
  if (order.status !== "shipped") throw new InvalidTransition(`cannot deliver a ${order.status} order`);
  await orders.update(id, { status: "delivered" });
}
