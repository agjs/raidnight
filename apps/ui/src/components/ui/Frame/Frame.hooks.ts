import type { CSSProperties, HTMLAttributes } from "react";

import type { RaidRole } from "@/lib/game/Game.types";
import { ROLE_NAME } from "@/lib/game/specs";

import type { IFrameProps } from "@/components/ui/Frame/Frame.types";
import {
  frameShown,
  frameStyle,
  pickClassName,
  plainClassName
} from "@/components/ui/Frame/Frame.utils";

export interface IFrameView {
  isPick: boolean;
  rootClass: string;
  style: CSSProperties | undefined;
  name: string;
  role: RaidRole;
  roleTitle: string;
  shown: string;
  pinned: boolean;
  onPick: (() => void) | undefined;
  dnd:
    (HTMLAttributes<HTMLButtonElement> & { draggable?: boolean }) | undefined;
}

/** Everything a frame shows, worked out from its props. */
export function useFrameView({
  name,
  cls,
  role,
  out = false,
  you = false,
  note,
  pinned = false,
  onPick,
  dnd,
  over = false,
  lifted = false
}: IFrameProps): IFrameView {
  const isPick = onPick !== undefined;
  const rootClass = isPick
    ? pickClassName(you, out, over, lifted)
    : plainClassName(you, out);

  return {
    isPick,
    rootClass,
    style: frameStyle(cls, out),
    name,
    role,
    roleTitle: ROLE_NAME[role],
    shown: frameShown(note, cls, out, you),
    pinned,
    onPick,
    dnd
  };
}
