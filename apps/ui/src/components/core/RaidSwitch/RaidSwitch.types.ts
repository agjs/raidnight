import type { RefObject } from "react";

import type { IRaidRef } from "@/lib/raid/Raid.types";

/** The raids a Lead section can work on, and the one it works on now. */
export interface IRaidSwitchPick {
  raids: IRaidRef[];
  value: string;
  onChange: (raidId: string) => void;
}

export interface IRaidSwitchOption {
  raidId: string;
  name: string;
  subline: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface IRaidSwitchView {
  name: string;
  isSwitchable: boolean;
  isOpen: boolean;
  boxRef: RefObject<HTMLSpanElement | null>;
  options: IRaidSwitchOption[];
  onToggle: () => void;
}

export interface IRaidSwitchOptionListProps {
  options: IRaidSwitchOption[];
}

export interface IRaidSwitchViewProps {
  view: IRaidSwitchView | null;
}
