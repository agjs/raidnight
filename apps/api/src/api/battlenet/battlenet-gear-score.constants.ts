import { type IItemTable } from "../../lib/gear/item-table.types";

// Where the item table is, under the repo's data folder.
export const ITEM_TABLE_FILE = "seed/item-levels.json";

// The table once it has been read: it is ten thousand rows and never changes while the server runs.
export const ITEM_TABLE_HOLDER: { table: IItemTable | null } = { table: null };
