import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ApiErrors } from "../errors";
import { isConsumablesFile } from "./consumables.guards";
import {
  type IConsumableGroup,
  type IEnchant,
  type IEnchantEntry,
  type IFile,
  type IKnown,
  type IRow,
} from "./consumables.types";

export const CONSUMABLES_FILE = resolve(
  import.meta.dir,
  "../../../../../data/seed/consumables.json"
);

const ICON_NAME_RE = /^[a-z0-9_]+$/i;
const ICON_HOST = "https://render.worldofwarcraft.com/forever-eu/icons/56/";

let loaded: IFile | null = null;
let knownByName: Map<string, IKnown> | null = null;

function readConsumablesFile(): IFile {
  const parsed: unknown = JSON.parse(readFileSync(CONSUMABLES_FILE, "utf8"));

  if (!isConsumablesFile(parsed)) {
    throw ApiErrors.internal("consumables data has an unexpected shape");
  }

  return parsed;
}

function file(): IFile {
  loaded ??= readConsumablesFile();

  return loaded;
}

export const specKey = (cls: string, spec: string) =>
  `${cls.toLowerCase().replace(/\s+/g, "_")}/${spec}`;

/** Every spec the data covers, as "class/spec". */
export function consumableSpecs(): string[] {
  return Object.keys(file().specs).sort();
}

// The guide's first choices come first, then the stand-ins in the order it gives them.
function consumableRowOf(
  row: IRow,
  items: IFile["items"]
): IConsumableGroup["rows"][number] {
  const bestNames = new Set(row.best ?? []);

  const options = [...row.options]
    .sort(
      (left, right) =>
        Number(bestNames.has(right)) - Number(bestNames.has(left))
    )
    .map((name) => ({
      name,
      best: bestNames.has(name),
      item: items[name] ?? { known: false },
    }));

  return { note: row.note ?? null, options };
}

/** The recommended consumables of one spec, in the guide's own groups and order. Null for a spec the data lacks. */
export function consumablesFor(key: string): IConsumableGroup[] | null {
  const data = file();
  const spec = data.specs[key];

  return spec ? consumableGroupsOf(data, spec) : null;
}

function consumableGroupsOf(
  data: IFile,
  spec: Record<string, IRow[]>
): IConsumableGroup[] {
  return data.groups.flatMap((group) => {
    const rows = spec[group.key] ?? [];

    if (rows.length === 0) {
      return [];
    }

    return [
      {
        key: group.key,
        label: group.label,
        rows: rows.map((row) => consumableRowOf(row, data.items)),
      },
    ];
  });
}

function withEnchantSlot(
  entries: IEnchantEntry[],
  { slot, ...details }: IEnchant
): IEnchantEntry[] {
  const existing = entries.find((entry) => entry.name === details.name);

  return existing === undefined
    ? [...entries, { ...details, slots: [slot] }]
    : entries.map((entry) =>
        entry === existing ? { ...entry, slots: [...entry.slots, slot] } : entry
      );
}

/** The enchants of one spec, one entry per enchant with the slots it goes on, in gear order. */
export function enchantsFor(key: string): IEnchantEntry[] {
  return (file().enchants?.[key] ?? []).reduce<IEnchantEntry[]>(
    withEnchantSlot,
    []
  );
}

/** The game's own picture for an item, from the same host the worn-gear icons come from. Null without a name. */
export function iconUrl(icon: string | null | undefined): string | null {
  return icon !== null && icon !== undefined && ICON_NAME_RE.test(icon)
    ? `${ICON_HOST}${icon.toLowerCase()}.jpg`
    : null;
}

export const consumablesSource = () => ({
  source: file().source,
  fetched: file().fetched,
});

function knownItemsByName(): Map<string, IKnown> {
  knownByName ??= new Map(
    Object.entries(file().catalogue ?? {}).map(([name, known]) => [
      name.toLowerCase(),
      known,
    ])
  );

  return knownByName;
}

/** What is known about the thing a recipe makes, matched by name. Null for gear and anything else the data lacks. */
export function knownItem(name: string): IKnown | null {
  return knownItemsByName().get(name.toLowerCase()) ?? null;
}
