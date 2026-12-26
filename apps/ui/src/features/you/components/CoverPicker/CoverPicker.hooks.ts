import type { ICoverButtonModel } from "@/features/you/components/CoverPicker/CoverPicker.types";
import type { ICoverOptionView } from "@/features/you/components/ProfileEditForm/ProfileEditForm.types";

/**
 * The cover thumbnails, each with whether it is the chosen one.
 */
export function useCoverPicker(
  covers: ICoverOptionView[]
): ICoverButtonModel[] {
  return covers.map((cover) => ({
    key: cover.key,
    name: cover.name,
    src: cover.src,
    isOn: cover.isOn,
    onSelect: cover.onSelect
  }));
}
