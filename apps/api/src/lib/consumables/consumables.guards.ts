import { type IFile } from "./consumables.types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// The top level of the file tools/consumables.py writes. The rows inside are trusted to that builder.
export function isConsumablesFile(value: unknown): value is IFile {
  return (
    isRecord(value) &&
    typeof value.source === "string" &&
    typeof value.fetched === "string" &&
    Array.isArray(value.groups) &&
    isRecord(value.specs) &&
    isRecord(value.items)
  );
}
