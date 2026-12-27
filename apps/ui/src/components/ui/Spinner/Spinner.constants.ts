import { cva } from "class-variance-authority";

/**
 * For a control that shows the spinner as its first child and must keep its width: the spinner takes the place of the
 * icon right after it, and in a control with no such icon it sits over the middle of the label, which is hidden but
 * still read out.
 */
export const SPINNER_IN_PLACE =
  "relative not-has-[>.spinner+svg]:[-webkit-text-fill-color:transparent] not-has-[>.spinner+svg]:[&>*:not(.spinner)]:invisible not-has-[>.spinner+svg]:[&>.spinner]:absolute not-has-[>.spinner+svg]:[&>.spinner]:inset-0 not-has-[>.spinner+svg]:[&>.spinner]:m-auto [&>.spinner+svg]:hidden";

/**
 * The look of every control whose action is under way: it takes no pointer, what it holds fades to 40% as in a
 * disabled control, and its spinner stays brass at full strength. The control itself is not faded, so nothing
 * depends on what is behind it: its words fade by their fill colour, each thing inside it by its own opacity. A
 * control with a background or a border of its own fades those in its own variants (`…/40`).
 */
export const SPINNER_WAITING =
  "pointer-events-none cursor-default opacity-100 disabled:opacity-100 [-webkit-text-fill-color:color-mix(in_srgb,currentColor_40%,transparent)] [&>*:not(.spinner)]:opacity-40 [&>*:not(.spinner)]:[-webkit-text-fill-color:currentColor] [&>.spinner]:text-brass";

/* A player who asked for less motion sees the rings standing still, and the whole drawing fades slowly. */
const RING = "[transform-origin:12px_12px] motion-reduce:animate-none" as const;

/** The two rings of the drawing. They turn against each other, the inner one faster. Lengths are in its 24 by 24 box. */
export const SPINNER_RING = {
  outer: `${RING} animate-[spinner-turn_1.6s_linear_infinite]`,
  inner: `${RING} animate-[spinner-turn-back_1.1s_linear_infinite]`
} as const;

/**
 * The sign that an action is under way. Alone it takes the colour of the text round it; in a waiting control it is
 * brass (`SPINNER_WAITING`). `spinner` is a marker the controls use to reach it (`[&>.spinner]:…`). A player who
 * asked for less motion gets a slow fade of the still drawing.
 */
export const spinnerVariants = cva(
  "spinner block flex-none motion-reduce:animate-[spinner-fade_1.6s_ease-in-out_infinite]",
  {
    variants: {
      size: {
        14: "size-[14px]",
        15: "size-[15px]",
        16: "size-4",
        17: "size-[17px]",
        26: "size-[26px]"
      }
    },
    defaultVariants: { size: 16 }
  }
);
