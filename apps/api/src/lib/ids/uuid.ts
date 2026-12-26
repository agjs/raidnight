import { t } from "elysia";

// Ids of our own tables are UUIDs (see db/schema.ts). Game ids (items, bosses) stay numbers.
export const UUID = t.String({
  pattern:
    "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
});
