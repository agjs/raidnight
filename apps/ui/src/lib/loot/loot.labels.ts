import type { KindId } from "@/lib/loot/loot.types";

/** The names the kind filter shows, one per kind. */
export const KIND_LABELS: Record<KindId, string> = {
  all: "All",
  armor: "Armor",
  weapon: "Weapons",
  jewel: "Rings and necks",
  trinket: "Trinkets",
  token: "Tier tokens",
  other: "Other"
};
