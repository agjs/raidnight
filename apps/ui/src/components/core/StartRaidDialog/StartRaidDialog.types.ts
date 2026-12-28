import type { SyntheticEvent } from "react";

import type { IGearStep, IStartOptions } from "@/lib/raid/Raid.types";

export interface IStartRaidDialogProps {
  onClose: () => void;
  onStarted: (raidId: string) => void;
}

export interface IStartRaidOption {
  key: string;
  name: string;
  sizeLine: string;
  heroSrc: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface IStartRaidTime {
  value: number | null;
  options: IStartOptions;
  onChange: (start: number | null) => void;
}

export interface IStartRaidLength {
  label: string;
  isOn: boolean;
  onSelect: () => void;
}

/** The gear the raid asks for: the steps to pick from and the one chosen. */
export interface IStartRaidGear {
  steps: IGearStep[];
  value: number | null;
  onChange: (score: number | null) => void;
}

export interface IStartRaidDialogView {
  raids: IStartRaidOption[];
  time: IStartRaidTime | null;
  lengths: IStartRaidLength[];
  lengthNote: string;
  /** Null until the steps are read. */
  gear: IStartRaidGear | null;
  isDiscordNoteShown: boolean;
  submitLabel: string;
  isSubmitDisabled: boolean;
  onHeroError: (event: SyntheticEvent<HTMLImageElement>) => void;
  onSubmit: () => void;
  onClose: () => void;
}

export interface IStartRaidDialogViewProps {
  view: IStartRaidDialogView;
}
