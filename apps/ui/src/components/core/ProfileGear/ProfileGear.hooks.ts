import type { CSSProperties } from "react";

import type { IProfileGearProps } from "@/components/core/ProfileGear/ProfileGear.types";
import { COPY } from "@/components/core/ProfilePage/ProfilePage.constants";
import {
  formatDayMonth,
  gearRowTemplate
} from "@/components/core/ProfilePage/ProfilePage.utils";

export interface IProfileGearView {
  readNote: string | null;
  gridStyle: CSSProperties;
}

/** The gear heading's note on when it was read, and the grid's row count for the item count. */
export function useProfileGearView({
  gear,
  readAt
}: Pick<IProfileGearProps, "gear" | "readAt">): IProfileGearView {
  return {
    readNote:
      readAt === null ? null : `${COPY.readFromGame} ${formatDayMonth(readAt)}`,
    gridStyle: { gridTemplateRows: gearRowTemplate(gear.length) }
  };
}
