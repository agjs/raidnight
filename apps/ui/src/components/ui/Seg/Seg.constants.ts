import { cva } from "class-variance-authority";

import {
  SPINNER_IN_PLACE,
  SPINNER_WAITING
} from "@/components/ui/Spinner/index";

/** The old `.seg`: the frame of a switch between a few options. */
export const segVariants = cva(
  "inline-flex max-w-full flex-wrap gap-[3px] rounded-[10px] border border-rule-strong p-[3px]"
);

/*
 * An option that is being saved: the spinner stands where its icon was, so the option keeps its width; its words
 * fade as in a disabled one and the spinner stays brass (`SPINNER_WAITING`).
 */
const BUSY = `${SPINNER_WAITING} ${SPINNER_IN_PLACE}`;

/** One option of a switch (the old `.seg button`); `on` is the chosen one, `small` the old `.seg.small`. */
export const segButtonVariants = cva(
  "inline-flex min-h-9 cursor-pointer items-center gap-[7px] rounded-[7px] border-0 font-semibold max-[640px]:min-h-10",
  {
    variants: {
      on: {
        true: "bg-ivory text-ink",
        false: "bg-transparent text-fg-soft hover:bg-card-raised hover:text-fg"
      },
      size: {
        md: "px-3.5 text-[14px]",
        small: "px-3 text-[13px]"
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
