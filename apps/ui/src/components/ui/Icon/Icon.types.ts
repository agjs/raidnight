import type { RaidRole } from "@/lib/game/Game.types";

import type {
  ICON_PATHS,
  ICON_SIZE_CLASS,
  ICON_TONE_CLASS,
  ICON_TURN_CLASS
} from "@/components/ui/Icon/Icon.constants";

export type IconName = keyof typeof ICON_PATHS;

export type IconSize = keyof typeof ICON_SIZE_CLASS;
export type IconTone = keyof typeof ICON_TONE_CLASS;
export type IconTurn = keyof typeof ICON_TURN_CLASS;

export interface IIconLook {
  /** Pixels, or `62%` of a round badge. 16 without it. */
  size?: IconSize;
  /** The text colour of where it sits, without it. */
  tone?: IconTone;
  /** Turns the icon: a chevron points `down` or `back`. */
  turn?: IconTurn;
  /** Filled with its own colour, for a star or a tick that is on. */
  filled?: boolean;
  /** A heavier line, for a tick in a small badge. */
  bold?: boolean;
}

export interface IIconProps extends IIconLook {
  name: IconName;
}

export interface IRoleIconProps {
  role: RaidRole;
}
