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

/** The small line beside the name: a note, else the class of someone sitting out, else "tentative", else "you". */
export function frameShown(
  note: string | undefined,
  cls: ClassName,
  state: { out: boolean; you: boolean; tentative: boolean }
): string {
  if (note !== undefined) {
    return note;
  }

  if (state.out) {
    return cls;
  }

  if (state.tentative) {
    return FRAME_COPY.tentative;
  }

  return state.you ? FRAME_COPY.you : "";
}

/** The class names of a frame that is also a button: the line-up edit menu and drag-and-drop states. */
export function pickClassName(
  look: { you: boolean; out: boolean; tentative: boolean },
  over: boolean,
  lifted: boolean
): string {
  const { you, out, tentative } = look;
  const isPale = tentative && !out;

  return cn(
    FRAME_CLASS.frame,
    !out && !isPale && FRAME_CLASS.fill,
    FRAME_CLASS.pick,
    !out && !isPale && FRAME_CLASS.noBorder,
    isPale && FRAME_CLASS.tentative,
    you && FRAME_CLASS.you,
    out && FRAME_CLASS.out,
    over && FRAME_CLASS.over,
    lifted && FRAME_CLASS.lifted
  );
}

/** The class names of a plain frame. */
export function plainClassName(look: {
  you: boolean;
  out: boolean;
  tentative: boolean;
}): string {
  const { you, out, tentative } = look;
  const isPale = tentative && !out;

  return cn(
    FRAME_CLASS.frame,
    FRAME_CLASS.text,
    !out && !isPale && FRAME_CLASS.fill,
    isPale && FRAME_CLASS.tentative,
    you && FRAME_CLASS.you,
    out && FRAME_CLASS.out
  );
}
