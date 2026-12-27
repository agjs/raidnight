import { cva } from "class-variance-authority";

/** A switch that is being saved: its knob fades in and out until the answer is back. */
export const SWITCH_BUSY =
  "pointer-events-none cursor-default opacity-40 [&>i]:animate-[spinner-fade_.9s_ease-in-out_infinite]";

/** An on/off switch with its knob (the `i` inside it). Brass when on. */
export const switchVariants = cva(
  "relative h-[26px] w-11 cursor-pointer rounded-full border p-0 [transition:background_.15s,border-color_.15s] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg [&>i]:absolute [&>i]:top-0.5 [&>i]:left-0.5 [&>i]:size-5 [&>i]:rounded-full [&>i]:[transition:transform_.15s,background_.15s]",
  {
    variants: {
      on: {
        true: "border-brass bg-brass [&>i]:[transform:translateX(18px)] [&>i]:bg-ink",
        false: "border-rule-strong bg-card-raised [&>i]:bg-muted"
      }
    },
    defaultVariants: { on: false }
  }
);
