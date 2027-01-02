import type { ClassName } from "@/lib/game/Game.types";
import type { RoleGroup } from "@/lib/game/specs";

import type { ICommunityPageBody } from "@/features/communities/Communities.types";

export interface ICommunityRosterProps {
  roster: ICommunityPageBody["roster"];
}

export interface IRosterGroup {
  group: RoleGroup;
  heading: string;
  total: number;
  classes: { cls: ClassName; colour: string; players: number }[];
}
