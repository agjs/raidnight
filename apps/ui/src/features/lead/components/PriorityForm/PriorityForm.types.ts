import type { ChangeEvent } from "react";

import type {
  FactorKey,
  IRosterCandidate,
  IPriorities as PrioritiesData
} from "@/lib/raid/Raid.types";

import type { IconName } from "@/components/ui/Icon/index";

export interface IPriorityFormProps {
  raidId: string;
  raidName: string;
  size: number;
  priorities: PrioritiesData;
  candidates: IRosterCandidate[];
}

export interface IPresetView {
  key: string;
  name: string;
  about: string;
  icon: IconName;
  isOn: boolean;
  isDefault: boolean;
  onPick: () => void;
}

export interface IPresetActionsView {
  hasCurrent: boolean;
  canMakeDefault: boolean;
  makeDefaultLabel: string;
  onMakeDefault: () => void;
  canDelete: boolean;
  deleteLabel: string;
  onDelete: () => void;
  onSaveAsPreset: () => void;
}

export interface IFactorView {
  key: FactorKey;
  label: string;
  about: string;
  valueText: string;
  isOff: boolean;
  lessLabel: string;
  moreLabel: string;
  onLess: () => void;
  onMore: () => void;
}

export interface IMinimumsView {
  gearMinText: string;
  noShowsText: string;
  waitSpots: number;
  waitMax: number;
  onGearMinChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onNoShowsChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onWaitSpotsChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export interface IResultView {
  hasAnyone: boolean;
  raidName: string;
  comesInCount: number;
  comesInText: string;
  benchedCount: number;
  benchedText: string;
  compared: string;
  onUse: () => void;
}

/** The priorities form as the view draws it, already worked out by its hook. */
export interface IPriorityFormView {
  raidName: string;
  introText: string;
  presets: IPresetView[];
  isCustom: boolean;
  presetActions: IPresetActionsView;
  factors: IFactorView[];
  minimums: IMinimumsView;
  result: IResultView;
  isNaming: boolean;
  onOpenNaming: () => void;
  onCloseNaming: () => void;
  onSavePreset: (name: string) => void;
  minimumsLine: string;
}

export interface IPriorityFormViewProps {
  view: IPriorityFormView;
}

export interface IPresetListProps {
  presets: IPresetView[];
}

export interface IFactorListProps {
  factors: IFactorView[];
}
