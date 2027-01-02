import type { IOverfullNoteProps } from "@/features/raid/components/OverfullNote/OverfullNote.types";
import { overfullText } from "@/features/raid/components/OverfullNote/OverfullNote.utils";

/** What the note says, or null while everyone who signed up has a place. */
export function useOverfullNote({ plan }: IOverfullNoteProps): string | null {
  return overfullText(plan);
}
