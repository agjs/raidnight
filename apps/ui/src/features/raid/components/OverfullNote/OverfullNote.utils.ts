import { COPY } from "@/features/raid/components/OverfullNote/OverfullNote.constants";
import type { IOverfullNoteProps } from "@/features/raid/components/OverfullNote/OverfullNote.types";

/** "15 signed up for 10 places.", or null while everyone fits. */
export function overfullText(plan: IOverfullNoteProps["plan"]): string | null {
  const signedUp = plan.raid.signedUp ?? 0;

  return signedUp > plan.raid.size
    ? `${String(signedUp)}${COPY.signedUp}${String(plan.raid.size)}${COPY.places}`
    : null;
}
