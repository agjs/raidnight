import type { CSSProperties, HTMLAttributes } from "react";

import type { RaidRole } from "@/lib/game/Game.types";
import { ROLE_NAME } from "@/lib/game/specs";

import { FRAME_COPY } from "@/components/ui/Frame/Frame.constants";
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
  /** What a pointer resting on the frame says: "Tentative" for a yes that is not sure. */
  title: string | undefined;
  tentative: boolean;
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
  tentative = false,
  pinned = false,
  onPick,
  dnd,
  over = false,
  lifted = false
}: IFrameProps): IFrameView {
  const isPick = onPick !== undefined;
  const look = { you, out, tentative };
  const rootClass = isPick
    ? pickClassName(look, over, lifted)
    : plainClassName(look);

  return {
    isPick,
    rootClass,
    style: frameStyle(cls, out),
    name,
    role,
    roleTitle: ROLE_NAME[role],
    shown: frameShown(note, cls, look),
    title: tentative && !out ? FRAME_COPY.tentativeTitle : undefined,
    tentative: tentative && !out,
    pinned,
    onPick,
    dnd
  };
}
