import { whatWords } from "@/lib/loot/loot";
import type { IItem } from "@/lib/loot/loot.types";

/** Slot, type and item level on one line, leaving out what the item lacks. */
export function itemMeta(item: IItem): string {
  const level =
    item.ilvl === null || item.ilvl === 0
      ? ""
      : `item level ${item.ilvl.toString()}`;

  return [...whatWords(item), level].filter((part) => part !== "").join(" · ");
}
