import type { cardLines } from "@/lib/loot/loot";

export interface ILootCardBodyProps {
  lines: ReturnType<typeof cardLines>;
}
