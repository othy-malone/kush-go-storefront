"use server";

import { currentCustomer } from "@/lib/customer-auth";
import { placeOrder, type PlaceOrderResult } from "@/lib/orders";

export async function submitOrder(input: unknown): Promise<PlaceOrderResult> {
  const customer = await currentCustomer();
  return placeOrder(input, customer?.id ?? null);
}
