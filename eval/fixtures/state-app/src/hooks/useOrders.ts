import { useCallback, useState } from "react";
import type { Order } from "../lib/types.ts";

type OrdersState = { loading: boolean; orders?: Order[]; error?: string };

export function useOrders(fetchOrders: () => Promise<Order[]>) {
  const [state, setState] = useState<OrdersState>({ loading: false });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const orders = await fetchOrders();
      setState((s) => ({ ...s, loading: false, orders }));
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e instanceof Error ? e.message : String(e) }));
    }
  }, [fetchOrders]);

  return { ...state, reload: load };
}
