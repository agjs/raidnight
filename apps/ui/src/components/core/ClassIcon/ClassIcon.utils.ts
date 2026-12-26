import type { ClassName } from "@/lib/game/Game.types";

import {
  CLASS_SPRITE_COLUMNS,
  CLASS_SPRITE_ORDER
} from "@/components/core/ClassIcon/ClassIcon.constants";

/** Where a class's emblem sits on the sheet, as a CSS background position. */
export function classSpritePosition(cls: ClassName): string {
  const index = CLASS_SPRITE_ORDER.indexOf(cls);
  const column = index % CLASS_SPRITE_COLUMNS;
  const row = Math.floor(index / CLASS_SPRITE_COLUMNS);

  return `${String(column * 50)}% ${String(row * 50)}%`;
}
