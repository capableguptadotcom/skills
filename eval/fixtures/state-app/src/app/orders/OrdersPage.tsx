"use client";
import { useEffect } from "react";
import { useOrders } from "../../hooks/useOrders.ts";
import type { Order } from "../../lib/types.ts";

export function OrdersPage({ fetchOrders }: { fetchOrders: () => Promise<Order[]> }) {
  const { loading, orders, error, reload } = useOrders(fetchOrders);
  useEffect(() => { void reload(); }, [reload]);

  if (error) {
    return (
      <div role="alert">
        Couldn't load your orders: {error} <button onClick={reload}>Try again</button>
      </div>
    );
  }
  if (loading && !orders) return <p>Loading your orders...</p>;
  return (
    <ul>
      {(orders ?? []).map((o) => (
        <li key={o.id}>{o.id}: {o.status}</li>
      ))}
    </ul>
  );
}
