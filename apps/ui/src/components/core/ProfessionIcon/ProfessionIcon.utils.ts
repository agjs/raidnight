import type { CSSProperties } from "react";

import {
  PROFESSION_ORDER,
  SHEET_COLUMNS,
  SHEET_STEP_PERCENT
} from "@/components/core/ProfessionIcon/ProfessionIcon.constants";

/**
 * The slot of a profession on the sheet. A name the sheet does not know shows the first picture.
 */
export function professionSlot(name: string): number {
  return Math.max(0, PROFESSION_ORDER.indexOf(name));
}

export function professionIconStyle(name: string, size: number): CSSProperties {
  const slot = professionSlot(name);
  const column = slot % SHEET_COLUMNS;
  const row = Math.floor(slot / SHEET_COLUMNS);

  return {
    width: size,
    height: size,
    backgroundPosition: `${String(column * SHEET_STEP_PERCENT)}% ${String(row * SHEET_STEP_PERCENT)}%`
  };
}
