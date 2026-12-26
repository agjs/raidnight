import type { IProfessionsView } from "@/features/you/components/ProfileEditForm/ProfileEditForm.types";

export interface IProfessionPickerModel {
  isFromGame: boolean;
  view: IProfessionsView;
}

/**
 * Tells the picker whether the professions were read from the game, which decides what it shows.
 */
export function useProfessionPicker(
  professions: IProfessionsView
): IProfessionPickerModel {
  return {
    isFromGame: professions.fromGame,
    view: professions
  };
}
