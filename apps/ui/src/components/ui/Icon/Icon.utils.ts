import { cn } from "@/lib/classnames/cn";
import type { RaidRole } from "@/lib/game/Game.types";

import {
  ICON_BOLD_CLASS,
  ICON_FILLED_CLASS,
  ICON_SIZE_CLASS,
  ICON_TONE_CLASS,
  ICON_TURN_CLASS
} from "@/components/ui/Icon/Icon.constants";
import type { IIconLook, IconName } from "@/components/ui/Icon/Icon.types";

const ROLE_ICON: Record<RaidRole, IconName> = {
  tank: "tank",
  healer: "healer",
  melee: "melee",
  ranged: "ranged"
};

/** The icon that stands for a raid role on a raid frame. */
export function roleIconName(role: RaidRole): IconName {
  return ROLE_ICON[role];
}

/** 16 pixels in the text colour unless the look says otherwise. `ico` is a marker parents use to reach the icon (`[&_.ico]:…`). */
export function iconClass({
  size = 16,
  tone = "inherit",
  turn = "none",
  filled = false,
  bold = false
}: IIconLook): string {
  return cn(
    "ico flex-none",
    ICON_SIZE_CLASS[size],
    ICON_TONE_CLASS[tone],
    ICON_TURN_CLASS[turn],
    filled && ICON_FILLED_CLASS,
    bold && ICON_BOLD_CLASS
  );
}
