import { cva } from "class-variance-authority";

/**
 * The turning ring that says an action is under way. It takes the colour of the text round it. `spinner` is a marker
 * the controls use to reach it (`[&>.spinner]:…`). A player who asked for less motion gets a slow fade, not a turn.
 */
/**
 * For a control that shows the spinner as its first child and must keep its width: the spinner takes the place of the
 * icon right after it, and in a control with no such icon it sits over the middle of the label, which is hidden but
 * still read out.
 */
export const SPINNER_IN_PLACE =
  "relative not-has-[>.spinner+svg]:[-webkit-text-fill-color:transparent] not-has-[>.spinner+svg]:[&>*:not(.spinner)]:invisible not-has-[>.spinner+svg]:[&>.spinner]:absolute not-has-[>.spinner+svg]:[&>.spinner]:inset-0 not-has-[>.spinner+svg]:[&>.spinner]:m-auto [&>.spinner+svg]:hidden";

export const spinnerVariants = cva(
  "spinner block flex-none animate-[spinner-turn_.7s_linear_infinite] motion-reduce:animate-[spinner-fade_1.6s_ease-in-out_infinite]",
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
