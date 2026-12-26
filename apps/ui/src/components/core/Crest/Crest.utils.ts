import {
  CREST_ORDER,
  CREST_SHEET_COLUMNS
} from "@/components/core/Crest/Crest.constants";

/** Where a crest sits on the painted sheet. An unknown or missing crest shows the first emblem. */
export function crestSpritePosition(crest: string | undefined): string {
  const index = Math.max(0, CREST_ORDER.indexOf(crest ?? ""));
  const step = 100 / (CREST_SHEET_COLUMNS - 1);
  const column = index % CREST_SHEET_COLUMNS;
  const row = Math.floor(index / CREST_SHEET_COLUMNS);

  return `${String(column * step)}% ${String(row * step)}%`;
}
