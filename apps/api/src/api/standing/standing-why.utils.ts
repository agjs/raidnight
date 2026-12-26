import {
  type IExplanation,
  type IStoredRoster,
} from "../../lib/explain/explain.types";

/*
 * Pure: reads a stored decision record without trusting its shape. Roster records are written by the roster run;
 * the checks cover the parts the explanation reads, and a record that fails them is explained as a plain decision.
 */
export function isStoredRoster(value: unknown): value is IStoredRoster {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    value.kind === "roster" &&
    "candidates" in value &&
    Array.isArray(value.candidates) &&
    "rules" in value &&
    Array.isArray(value.rules) &&
    "bosses" in value &&
    Array.isArray(value.bosses)
  );
}

// A decision that carries its own title and rule lines.
export function plainExplanation(
  record: Record<string, unknown>,
  kind: string
): IExplanation {
  return {
    title: typeof record.title === "string" ? record.title : kind,
    paragraphs: textsOf(record.rules),
    numbers: [],
  };
}

function textsOf(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}
