import type { ChangeEvent } from "react";

export interface ISettingsNumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

/** What the box shows, with its change handler already wired to the number it sets. */
export interface ISettingsNumberInputView {
  label: string;
  value: number;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export interface ISettingsNumberInputViewProps {
  view: ISettingsNumberInputView;
}
