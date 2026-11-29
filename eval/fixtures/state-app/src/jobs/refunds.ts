import type { OrderTable } from "../lib/db.ts";

export interface Payments {
  refund(orderId: string, amountCents: number): Promise<void>;
  wasCharged(orderId: string): Promise<boolean>;
}

// Every 10 minutes: refund canceled orders whose card was charged.
export async function refundCanceledOrders(orders: OrderTable, payments: Payments) {
  for (const order of await orders.listByStatus("canceled")) {
    if (order.refundedAt) continue;
    if (!(await payments.wasCharged(order.id))) continue;
    await payments.refund(order.id, order.totalCents);
    await orders.update(order.id, { refundedAt: new Date().toISOString() });
  }
}
