import type { IItem, ILootRow, KindId, SlotKind } from "@/lib/loot/loot.types";

/** The item slots each kind of item holds. */
const KIND_SLOTS: Record<SlotKind, string[]> = {
  armor: [
    "head",
    "shoulder",
    "chest",
    "back",
    "wrist",
    "hands",
    "waist",
    "legs",
    "feet"
  ],
  weapon: [
    "main hand",
    "one-hand",
    "two-hand",
    "off hand",
    "held in off-hand",
    "ranged",
    "thrown",
    "relic"
  ],
  jewel: ["finger", "neck"],
  trinket: ["trinket"],
  token: ["token"]
};

/** The kinds that hold slots, in the order they are checked. */
const SLOT_KINDS: SlotKind[] = ["armor", "weapon", "jewel", "trinket", "token"];

/** The order kinds are listed in. */
const KIND_ORDER: KindId[] = [
  "armor",
  "weapon",
  "jewel",
  "trinket",
  "token",
  "other"
];

export function kindOf(item: IItem): KindId {
  const kind = SLOT_KINDS.find((candidate) =>
    KIND_SLOTS[candidate].includes(item.slot)
  );

  return kind ?? "other";
}

/** Keep the active kind visible even when the last item in it is hidden. */
export function kindCounts(
  rows: ILootRow[],
  active: KindId = "all"
): { kind: KindId; count: number }[] {
  const counts = new Map<KindId, number>();

  for (const row of rows) {
    const kind = kindOf(row.item);

    counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }

  return KIND_ORDER.filter((kind) => kind === active || counts.has(kind)).map(
    (kind) => ({
      kind,
      count: counts.get(kind) ?? 0
    })
  );
}
