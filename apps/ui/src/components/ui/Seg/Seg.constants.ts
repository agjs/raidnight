import { cva } from "class-variance-authority";

import {
  SPINNER_IN_PLACE,
  SPINNER_WAITING
} from "@/components/ui/Spinner/index";

/*
 * The track of a switch between a few options: no outline, a round strip one step lighter than what it lies on.
 * The light is laid over the ground, not a fixed colour, so the track reads the same on the page, a card and a drawer.
 */
export const segVariants = cva(
  "inline-flex max-w-full flex-wrap gap-0.5 rounded-[17px] bg-fg/[.07] p-0.5 max-[640px]:rounded-[22px]"
);

/*
 * An option that is being saved: the spinner stands where its icon was, so the option keeps its width; its words
 * fade as in a disabled one and the spinner stays brass (`SPINNER_WAITING`).
 */
const BUSY = `${SPINNER_WAITING} ${SPINNER_IN_PLACE}`;

/** One option of a switch; `on` is the chosen one, an ivory pill on the track. `small` is for a tight toolbar. */
export const segButtonVariants = cva(
  "inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border-0 font-bold whitespace-nowrap max-[640px]:min-h-10",
  {
    variants: {
      on: {
        true: "bg-ivory text-ink",
        false: "bg-transparent text-muted hover:text-fg"
      },
      size: {
        md: "px-[13px] text-[13px]",
        small: "px-3 text-[12.5px]"
      },
      busy: { true: BUSY, false: "" }
    },
    // the chosen option is ivory: its box fades with its words
    compoundVariants: [{ on: true, busy: true, class: "bg-ivory/40" }],
    defaultVariants: { on: false, size: "md", busy: false }
  }
);

/** One choice of a few short ones, as a pill on its own. The chosen one is brass and stays brass under the pointer. */
export const chipVariants = cva(
  "min-h-9 cursor-pointer rounded-full border px-3.5 py-0 [font-family:inherit] text-[13.5px] [line-height:inherit] font-bold disabled:cursor-default disabled:opacity-40 max-[640px]:min-h-10",
  {
    variants: {
      on: {
        true: "border-brass bg-brass text-ink",
        false:
          "border-hairline bg-card text-muted hover:border-rule-strong hover:text-fg"
      }
    },
    defaultVariants: { on: false }
  }
);
