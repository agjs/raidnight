import type { ICoverOptionView } from "@/features/you/components/ProfileEditForm/ProfileEditForm.types";

export interface ICoverPickerProps {
  covers: ICoverOptionView[];
}

export interface ICoverButtonModel {
  key: string;
  name: string;
  src: string;
  isOn: boolean;
  onSelect: () => void;
}
