import type { CSSProperties } from "react";

import type { IPlayerListRowView } from "@/components/core/PlayerList/PlayerList.types";

/** The name is written in the player's class colour. */
export function usePlayerListRowNameStyle(
  row: IPlayerListRowView
): CSSProperties {
  return { color: row.colour };
}
