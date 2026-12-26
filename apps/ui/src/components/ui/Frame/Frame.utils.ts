import type { CSSProperties } from "react";

import { cn } from "@/lib/classnames/cn";
import type { ClassName } from "@/lib/game/Game.types";
import { CLASS_COLOURS } from "@/lib/game/classes";

import { FRAME_CLASS, FRAME_COPY } from "@/components/ui/Frame/Frame.constants";

/** The bar's colours as the two custom properties the stylesheet reads. Sitting out has no colour. */
export function frameStyle(
  cls: ClassName,
  out: boolean
): CSSProperties | undefined {
  if (out) {
    return undefined;
  }

  const [background, text] = CLASS_COLOURS[cls];
  const style: Record<string, string> = { "--c": background };

  if (text !== undefined && text !== "") {
    style["--t"] = text;
  }

  return style;
}

/** The small line under the name: a note, else the class of someone sitting out, else "you". */
export function frameShown(
  note: string | undefined,
  cls: ClassName,
  out: boolean,
  you: boolean
): string {
  if (note !== undefined) {
    return note;
  }

  if (out) {
    return cls;
  }

  return you ? FRAME_COPY.you : "";
}

/** The class names of a frame that is also a button: the line-up edit menu and drag-and-drop states. */
export function pickClassName(
  you: boolean,
  out: boolean,
  over: boolean,
  lifted: boolean
): string {
  return cn(
    FRAME_CLASS.frame,
    !out && FRAME_CLASS.fill,
    FRAME_CLASS.pick,
    !out && FRAME_CLASS.noBorder,
    you && FRAME_CLASS.you,
    out && FRAME_CLASS.out,
    over && FRAME_CLASS.over,
    lifted && FRAME_CLASS.lifted
  );
}

/** The class names of a plain frame. */
export function plainClassName(you: boolean, out: boolean): string {
  return cn(
    FRAME_CLASS.frame,
    FRAME_CLASS.text,
    !out && FRAME_CLASS.fill,
    you && FRAME_CLASS.you,
    out && FRAME_CLASS.out
  );
}
