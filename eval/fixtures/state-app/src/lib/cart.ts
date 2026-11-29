import type { Kv } from "./kv.ts";
import type { Cart, CartItem } from "./types.ts";

export async function addItem(kv: Kv, cartId: string, item: CartItem): Promise<Cart> {
  const stored = await kv.get<Cart>(`cart:${cartId}`);
  const cart = stored?.value ?? { items: [] };
  const existing = cart.items.find((line) => line.sku === item.sku);
  if (existing) existing.qty += item.qty;
  else cart.items.push(item);
  await kv.set(`cart:${cartId}`, cart);
  return cart;
}

export async function removeItem(kv: Kv, cartId: string, sku: string): Promise<Cart> {
  const stored = await kv.get<Cart>(`cart:${cartId}`);
  const cart = { items: (stored?.value.items ?? []).filter((line) => line.sku !== sku) };
  await kv.set(`cart:${cartId}`, cart);
  return cart;
}
