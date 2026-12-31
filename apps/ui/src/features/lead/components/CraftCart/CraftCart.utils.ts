import type { ICraftGuide } from "@/features/lead/Lead.types";

import { MAX_QUANTITY } from "./CraftCart.constants";
import type {
  ICartEntry,
  ICartItemProps,
  ICartLine,
  ICartRecipe,
  IOrderCart,
  TDecision,
  TOrderTab
} from "./CraftCart.types";

/** Use the same recipe for a recommendation, a profession row and a search hit. */
export function catalogueOf(
  guide: Pick<ICraftGuide, "professions">,
  own: string[]
) {
  const catalogue = new Map<string, ICartRecipe>();

  for (const { name: craft, recipes } of guide.professions) {
    for (const recipe of recipes) {
      const makers = recipe.makers.filter(
        (maker) => !own.includes(maker.characterId)
      );

      if (makers.length > 0) {
        const key = `${craft}:${recipe.name}`;

        catalogue.set(key, { key, craft, recipe, makers });
      }
    }
  }

  return catalogue;
}

export function recipeFor(
  catalogue: Map<string, ICartRecipe>,
  { name, craft }: ICartItemProps
) {
  const exact = catalogue.get(`${craft ?? ""}:${name}`);

  if (exact) {
    return exact;
  }

  const matches = [...catalogue.values()].filter(
    (item) => item.recipe.name.toLowerCase() === name.toLowerCase()
  );

  return matches.length === 1 ? matches[0] : undefined;
}

export function updateEntries(
  entries: ICartEntry[],
  { key, quantity, makerId }: ICartEntry
): ICartEntry[] {
  if (quantity <= 0) {
    return entries.filter((entry) => entry.key !== key);
  }

  const next = { key, quantity: Math.min(quantity, MAX_QUANTITY), makerId };

  return entries.some((entry) => entry.key === key)
    ? entries.map((entry) => (entry.key === key ? next : entry))
    : [...entries, next];
}

/** Recheck saved choices against the current community and its shared recipes. */
export function linesOf(
  entries: ICartEntry[],
  catalogue: Map<string, ICartRecipe>
): ICartLine[] {
  return entries.flatMap((entry) => {
    const item = catalogue.get(entry.key);

    if (!item) {
      return [];
    }

    const selected = item.makers.find(
      (maker) => maker.characterId === entry.makerId
    );
    const maker = item.makers.length === 1 ? item.makers[0] : selected;
    const batches = Math.ceil(
      entry.quantity / Math.max(1, item.recipe.makes ?? 1)
    );
    const materials = item.recipe.needs.map(({ name, count }) => ({
      name,
      count: count * batches
    }));

    return [
      {
        ...entry,
        makerId: maker?.characterId ?? null,
        item,
        batches,
        materials
      }
    ];
  });
}

export function totalsOf(lines: ICartLine[]) {
  const totals = new Map<string, number>();

  for (const line of lines) {
    for (const { name, count } of line.materials) {
      totals.set(name, (totals.get(name) ?? 0) + count);
    }
  }

  return [...totals]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

function validEntry(value: unknown): value is ICartEntry {
  return (
    typeof value === "object" &&
    value !== null &&
    "key" in value &&
    typeof value.key === "string" &&
    "quantity" in value &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0 &&
    value.quantity <= MAX_QUANTITY &&
    "makerId" in value &&
    (value.makerId === null || typeof value.makerId === "string")
  );
}

export function parseCart(text: string | null): ICartEntry[] {
  if (text === null) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(text);

    if (!Array.isArray(parsed)) {
      return [];
    }

    const rows: unknown[] = parsed;

    return [
      ...new Map(
        rows.filter(validEntry).map((entry) => [entry.key, entry])
      ).values()
    ];
  } catch {
    return [];
  }
}

/** Never send a partial cart or use names from a search result instead of the selected recipe. */
export function orderCart(
  lines: ICartLine[],
  batchId: string
): IOrderCart | null {
  const items: IOrderCart["items"] = [];

  for (const { item, quantity, makerId } of lines) {
    if (makerId === null) {
      return null;
    }

    items.push({
      makerId,
      quantity,
      profession: item.craft,
      recipe: item.recipe.name
    });
  }

  return items.length === 0 ? null : { batchId, items };
}

export function orderTab(
  status: TDecision | "pending",
  incoming: boolean
): TOrderTab {
  if (status === "pending" || status === "accepted") {
    return incoming ? "incoming" : "outgoing";
  }

  return "archived";
}
