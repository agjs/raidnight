import type { ClassName } from "@/lib/game/Game.types";

import type { IStaffMember } from "@/features/lead/Lead.types";

export interface ISettingsStaffPersonProps {
  person: IStaffMember;
}

/** A player in a list: their class emblem, name and class. Already worked out by its hook. */
export interface ISettingsStaffPersonView {
  name: string;
  cls: ClassName | undefined;
  characterId: string | undefined;
  clsLabel: string;
}

export interface ISettingsStaffPersonViewProps {
  view: ISettingsStaffPersonView;
}
