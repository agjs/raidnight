import { IntegrationError } from "../../clients/http/integration-errors";
import { GEAR_SLOT_TYPES, STAT_NAME } from "./blizzard-map.constants";
import {
  fieldAt,
  listOf,
  numberOrNull,
  stringOrNull,
} from "./blizzard-payload";
import { tooltipOf } from "./blizzard-tooltip";
import {
  type IEquippedRow,
  type IMappingSummary,
  type MappedRow,
} from "./blizzard-map.types";

type IGearSlot = (typeof GEAR_SLOT_TYPES)[number];

type IEquipmentOutcome =
  | { kind: "item"; row: IEquippedRow }
  | { kind: "cosmetic" }
  | { kind: "skipped" };

export function slotKey(slotType: string): string {
  return slotType.toLowerCase();
}

function isGearSlot(slotType: string): slotType is IGearSlot {
  return GEAR_SLOT_TYPES.some((known) => known === slotType);
}

// "Enchanted: Stamina +5 and Armor +40" becomes "Stamina +5 and Armor +40". Several enchants are joined.
function enchantOf(list: unknown): string | null {
  const lines = listOf(list)
    .map((enchant) => {
      const text = fieldAt(enchant, "display_string");

      return typeof text === "string"
        ? text.replace(/^Enchanted:\s*/i, "").trim()
        : "";
    })
    .filter((line) => line !== "");

  return lines.length === 0 ? null : lines.join("; ");
}

function addAmount(
  totals: Record<string, number>,
  name: string,
  amount: unknown
): Record<string, number> {
  return typeof amount === "number" && Number.isFinite(amount)
    ? { ...totals, [name]: (totals[name] ?? 0) + amount }
    : totals;
}

// The numbers on an item: its stats, its armour and, for a weapon, its damage per second.
export function statsOf(raw: unknown): {
  stats: Record<string, number>;
  itemType: string | null;
  unknownStats: string[];
} {
  const statTypes = listOf(fieldAt(raw, "stats"))
    .map((stat) => ({
      type: fieldAt(stat, "type", "type"),
      value: fieldAt(stat, "value"),
    }))
    .filter(
      (stat): stat is { type: string; value: unknown } =>
        typeof stat.type === "string" && stat.type !== ""
    );

  const statsFromList = statTypes.reduce<Record<string, number>>(
    (totals, { type, value }) => {
      const name = STAT_NAME[type];

      return name === undefined ? totals : addAmount(totals, name, value);
    },
    {}
  );

  const stats = addAmount(
    addAmount(statsFromList, "armor", fieldAt(raw, "armor", "value")),
    "weapon_dps",
    fieldAt(raw, "weapon", "dps", "value")
  );

  return {
    stats,
    itemType: stringOrNull(fieldAt(raw, "item_subclass", "name")),
    unknownStats: statTypes.flatMap(({ type }) =>
      STAT_NAME[type] === undefined ? [type] : []
    ),
  };
}

// The outcome for one equipped entry: a row we keep, a cosmetic slot we ignore on purpose, or one we count as skipped.
function equipmentOutcomeOf(raw: unknown): IEquipmentOutcome {
  const slotType = fieldAt(raw, "slot", "type");

  if (typeof slotType === "string" && !isGearSlot(slotType)) {
    return { kind: "cosmetic" };
  }

  const itemId = fieldAt(raw, "item", "id");

  if (
    typeof slotType !== "string" ||
    !isGearSlot(slotType) ||
    typeof itemId !== "number"
  ) {
    return { kind: "skipped" };
  }

  const name = fieldAt(raw, "name");

  return {
    kind: "item",
    row: {
      slot: slotKey(slotType),
      blizzardItemId: itemId,
      name: typeof name === "string" ? name : `item ${itemId}`,
      itemLevel: numberOrNull(fieldAt(raw, "level", "value")),
      quality: stringOrNull(fieldAt(raw, "quality", "name")),
      enchant: enchantOf(fieldAt(raw, "enchantments")),
      tooltip: tooltipOf(raw),
      ...statsOf(raw),
    },
  };
}

/** An item's level from the game data's answer for one item; null when it gives none. */
export function parseItemLevel(json: unknown): number | null {
  const level = fieldAt(json, "level");

  return typeof level === "number" && Number.isFinite(level) && level > 0
    ? level
    : null;
}

// The equipped items in the response. Items without an id or slot type are counted in `skipped`.
export function parseEquipment(json: unknown): {
  items: IEquippedRow[];
  skipped: number;
} {
  const list: unknown = fieldAt(json, "equipped_items");

  if (!Array.isArray(list)) {
    throw new IntegrationError(
      "bad_response",
      "Blizzard equipment: no equipped_items list"
    );
  }

  const outcomes = list.map((raw: unknown) => equipmentOutcomeOf(raw));

  return {
    items: outcomes.flatMap((outcome) =>
      outcome.kind === "item" ? [outcome.row] : []
    ),
    skipped: outcomes.filter((outcome) => outcome.kind === "skipped").length,
  };
}

// Each equipped item is matched to our items table by id. An id we do not have is kept as an unmatched row.
export function matchItems(
  rows: IEquippedRow[],
  knownIds: ReadonlySet<number>
): MappedRow[] {
  return rows.map((row) =>
    knownIds.has(row.blizzardItemId)
      ? { ...row, itemId: row.blizzardItemId, matched: true }
      : { ...row, itemId: null, matched: false }
  );
}

export function mappingSummary(rows: MappedRow[]): IMappingSummary {
  const unmatched = rows.filter((row) => !row.matched);

  return {
    total: rows.length,
    matched: rows.length - unmatched.length,
    unmatched,
  };
}
