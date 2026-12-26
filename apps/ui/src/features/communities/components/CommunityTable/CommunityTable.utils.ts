import type { MouseEvent } from "react";

import { COMMUNITY_TABLE_CLASSES } from "@/features/communities/components/CommunityTable/CommunityTable.constants";

/** A click on a name or link inside a row opens that link, not the row. */
export function stopRowClick(
  event: Pick<MouseEvent<HTMLElement>, "stopPropagation">
): void {
  event.stopPropagation();
}

/** A muted description is the grey one; your own community is written in the default colour. */
export function aboutClassOf(muted: boolean): string | undefined {
  if (muted) {
    return COMMUNITY_TABLE_CLASSES.about;
  }

  return undefined;
}

/** Enter opens a focused row, the keyboard way to click it. */
export function isEnterKey(key: string): boolean {
  return key === "Enter";
}
