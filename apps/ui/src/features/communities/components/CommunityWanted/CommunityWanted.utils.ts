import { classOf } from "@/lib/game/Game.utils";
import { classColour } from "@/lib/game/classes";
import { GROUP_NAME } from "@/lib/game/specs";

import type { IWanted } from "@/features/communities/Communities.types";
import type {
  ICommunityWantedView,
  IWantedKind
} from "@/features/communities/components/CommunityWanted/CommunityWanted.types";

function kindOf(wanted: IWanted): IWantedKind {
  const cls = classOf(wanted.cls);

  return {
    key: `${cls} ${wanted.group}`,
    cls,
    colour: classColour(cls),
    group: wanted.group,
    role: GROUP_NAME[wanted.group]
  };
}

/** What the section shows, or null when the community looks for nobody in particular. */
export function wantedViewOf(
  recruiting: IWanted[]
): ICommunityWantedView | null {
  if (recruiting.length === 0) {
    return null;
  }

  return {
    wanted: recruiting.filter(({ level }) => level === "wanted").map(kindOf),
    welcome: recruiting.filter(({ level }) => level === "welcome").map(kindOf)
  };
}
