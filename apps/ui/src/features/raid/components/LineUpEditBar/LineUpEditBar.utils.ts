import type { EditRole } from "@/features/raid/components/LineUp/LineUpEdit.types";
import { COPY } from "@/features/raid/components/LineUpEditBar/LineUpEditBar.constants";

/** What can be done right now, which depends on whether players can be dragged and who is editing. */
export function editHint(role: EditRole, drag: boolean): string {
  if (!drag) {
    return COPY.clickToMove;
  }

  return role === "leader" ? COPY.dragOrClick : COPY.dragToGroup;
}
