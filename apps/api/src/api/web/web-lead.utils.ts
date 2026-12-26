import { DEFAULT_LINE_UPS } from "./web.constants";
import { type ILineUp } from "./web-lead.types";

/** Whether a stored value is a line-up size. Stored settings are read back through this, never trusted. */
export function isLineUp(value: unknown): value is ILineUp {
  return (
    typeof value === "object" &&
    value !== null &&
    "label" in value &&
    typeof value.label === "string" &&
    "tanks" in value &&
    typeof value.tanks === "number" &&
    "healers" in value &&
    typeof value.healers === "number" &&
    "damage" in value &&
    typeof value.damage === "number"
  );
}

/** The saved line-up sizes, or the starting ones while none are saved or the saved ones do not read back. */
export function lineUpsOf(stored: unknown): ILineUp[] {
  const items: readonly unknown[] = Array.isArray(stored) ? stored : [];

  return items.length > 0 && items.every(isLineUp)
    ? [...items]
    : [...DEFAULT_LINE_UPS];
}

export function textOf(stored: unknown): string {
  return typeof stored === "string" ? stored : "";
}
