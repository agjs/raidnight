import type { ICartEntry, ICraftOrder } from "./CraftCart.types";
import { parseCart, validOrder } from "./CraftCart.utils";

export function readCart(scope: string): ICartEntry[] {
  try {
    return parseCart(window.localStorage.getItem(scope));
  } catch {
    return [];
  }
}

export function writeCart(scope: string, entries: ICartEntry[]): boolean {
  try {
    if (entries.length === 0) {
      window.localStorage.removeItem(scope);
    } else {
      window.localStorage.setItem(scope, JSON.stringify(entries));
    }

    return true;
  } catch {
    return false;
  }
}

export function readOrders(key: string): ICraftOrder[] {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(key) ?? "[]");

    if (!Array.isArray(data)) {
      return [];
    }

    const rows: unknown[] = data;

    return rows.filter(validOrder);
  } catch {
    return [];
  }
}

export function writeOrders(key: string, orders: ICraftOrder[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(orders));

    return true;
  } catch {
    return false;
  }
}
