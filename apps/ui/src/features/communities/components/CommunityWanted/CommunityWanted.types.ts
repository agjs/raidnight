import type { ClassName } from "@/lib/game/Game.types";
import type { RoleGroup } from "@/lib/game/specs";

import type { IWanted } from "@/features/communities/Communities.types";

export interface ICommunityWantedProps {
  recruiting: IWanted[];
}

export interface IWantedKind {
  key: string;
  cls: ClassName;
  colour: string;
  group: RoleGroup;
  role: string;
}

/** The kinds looked for, split by how much. */
export interface ICommunityWantedView {
  wanted: IWantedKind[];
  welcome: IWantedKind[];
}
