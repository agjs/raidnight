import type { ICartEntry } from "./CraftCart.types";
import { parseCart } from "./CraftCart.utils";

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
