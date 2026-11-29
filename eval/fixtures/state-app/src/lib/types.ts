export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "canceled";

export type Order = {
  id: string;
  customerId: string;
  totalCents: number;
  status: OrderStatus;
  refundedAt?: string;
};

export type CartItem = { sku: string; qty: number };
export type Cart = { items: CartItem[] };
