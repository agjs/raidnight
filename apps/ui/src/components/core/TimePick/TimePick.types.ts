import type { IStartOptions } from "@/lib/raid/Raid.types";

export interface ITimePickProps {
  options: IStartOptions;
  value: number | null;
  onChange: (start: number | null) => void;
  current?: number | null;
}

export interface ITimePickSuggestion {
  label: string;
  onSelect: () => void;
}

export interface ITimePickView {
  value: number | null;
  said: string;
  suggestion: ITimePickSuggestion | null;
  onDateChange: (ms: number | null) => void;
}

export interface ITimePickViewProps {
  view: ITimePickView;
}
