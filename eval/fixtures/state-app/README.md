# Storefront

Next.js storefront (App Router) with a small order service. Several instances of the API run behind a load balancer.

- `src/app/orders/OrdersPage.tsx`, `src/hooks/useOrders.ts`: the customer's order list.
- `src/lib/orders.ts`: the order lifecycle. The payment provider's webhook calls `markPaid`; support and customers call `cancel`; the warehouse calls `ship` and `markDelivered`.
- `src/jobs/refunds.ts`: refunds canceled orders that were paid, every 10 minutes.
- `src/lib/cart.ts`: the cart, stored in the KV store (`src/lib/kv.ts`). The Add button can be tapped several times quickly, and customers often have the shop open in two tabs.
- `src/lib/upload.ts`: product photo uploads in the seller dashboard.
- `src/lib/session.ts`: refreshes the API token for the browser client.
