import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseItemTable } from "../../src/lib/gear/item-table";

// The repo's data/seed/item-levels.json, four levels up from this file: the table the server scores gear with.
const ITEM_TABLE_PATH = resolve(
  import.meta.dir,
  "../../../../data/seed/item-levels.json"
);

/** The real item table, read from the data folder. */
export function realItemTable() {
  const parsed: unknown = JSON.parse(readFileSync(ITEM_TABLE_PATH, "utf8"));

  return parseItemTable(parsed);
}
