import type { RaidRole } from "@/lib/game/Game.types";

import type { IconName } from "@/components/ui/Icon/Icon.types";

import type { LineUpAction } from "@/features/raid/Raid.types";
import { MENU_AREA } from "@/features/raid/components/LineUpMenu/LineUpMenu.constants";
import type { IDetailLine } from "@/features/raid/components/LineUpMenu/LineUpMenu.types";

const ACTION_ICON: Record<"sit" | "group" | "swap" | "clear", IconName> = {
  sit: "out",
  group: "raid",
  swap: "users",
  clear: "undo"
};

/** The icon of a move: the role it moves to, or a named icon for the other kinds. */
export function menuIconOf(action: LineUpAction): {
  role: RaidRole | null;
  iconName: IconName;
} {
  if (action.kind === "move" || action.kind === "bring") {
    return { role: action.role, iconName: "edit" };
  }

  return { role: null, iconName: ACTION_ICON[action.kind] };
}

/** Whether a click landed inside the menu's own area, where it must not close the menu. */
export function isInsideMenuArea(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(MENU_AREA) !== null;
}

/**
 * One short line of a move's row, with the boss-by-boss lines behind it as the tooltip. Null when the server
 * sent no line: the move breaks nothing, or is made on every boss.
 */
export function detailLine(
  line: string | null,
  detail: string[]
): IDetailLine | null {
  return line === null ? null : { text: line, title: detail.join("\n") };
}
