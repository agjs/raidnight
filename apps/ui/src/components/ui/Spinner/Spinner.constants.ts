import { cva } from "class-variance-authority";

/**
 * For a control that shows the spinner as its first child and must keep its width: the spinner takes the place of the
 * icon right after it, and in a control with no such icon it sits over the middle of the label, which is hidden but
 * still read out.
 */
export const SPINNER_IN_PLACE =
  "relative not-has-[>.spinner+svg]:[-webkit-text-fill-color:transparent] not-has-[>.spinner+svg]:[&>*:not(.spinner)]:invisible not-has-[>.spinner+svg]:[&>.spinner]:absolute not-has-[>.spinner+svg]:[&>.spinner]:inset-0 not-has-[>.spinner+svg]:[&>.spinner]:m-auto [&>.spinner+svg]:hidden";

/**
 * For a busy control whose spinner is `full` or `brass`: the control is not faded as a whole, a veil in the page's
 * colour fades it instead, and the spinner stands over the veil. The veil is as strong as the fade it stands in for.
 * A control with a `dim` spinner is untouched by this.
 */
export const SPINNER_OVER_VEIL =
  "has-[>.spinner-strong]:disabled:opacity-100 has-[>.spinner-strong]:aria-disabled:opacity-100 has-[>.spinner-strong]:after:pointer-events-none has-[>.spinner-strong]:after:absolute has-[>.spinner-strong]:after:-inset-px has-[>.spinner-strong]:after:rounded-[inherit] has-[>.spinner-strong]:after:bg-page/60";

/** Every drawing a spinner can be. `ring` is the app's; the rest are candidates. */
export const SPINNER_KINDS = [
  "ring",
  "moon",
  "hourglass",
  "lantern",
  "pips",
  "runes",
  "cast"
] as const;

/** The look a spinner has when nothing says otherwise. */
export const SPINNER_LOOK = { kind: "ring", strength: "dim" } as const;

/* A player who asked for less motion sees every part standing still, and the whole drawing fades slowly. */
const STILL = "motion-reduce:animate-none";

/** The moving parts of each drawing. Their keyframes are in tailwind.css; lengths are in the drawing's own units. */
export const SPINNER_PART = {
  moonShadow: `animate-[spinner-moon_1.6s_linear_infinite] ${STILL}`,
  glass: `[transform-origin:12px_12px] animate-[spinner-glass_1.6s_ease-in-out_infinite] ${STILL}`,
  sandOut: `[transform-origin:12px_12px] animate-[spinner-sand-out_1.6s_linear_infinite] ${STILL}`,
  sandIn: `[transform-origin:12px_20.5px] animate-[spinner-sand-in_1.6s_linear_infinite] ${STILL}`,
  flame: `[transform-origin:12px_17.9px] animate-[spinner-flame_1.4s_ease-in-out_infinite] ${STILL}`,
  glow: `animate-[spinner-glow_1.4s_ease-in-out_infinite] ${STILL}`,
  ringOuter: `[transform-origin:12px_12px] animate-[spinner-turn_1.6s_linear_infinite] ${STILL}`,
  ringInner: `[transform-origin:12px_12px] animate-[spinner-turn-back_1.1s_linear_infinite] ${STILL}`,
  cast: `animate-[spinner-cast_1.3s_ease-in-out_infinite] ${STILL}`
} as const;

/** The five places of the ready check, clockwise from the top, each with the moment it lights up. */
export const SPINNER_PIPS = [
  {
    cx: 12,
    cy: 4.2,
    className: `animate-[spinner-pip-1_1.5s_ease-out_infinite] ${STILL}`
  },
  {
    cx: 19.99,
    cy: 10,
    className: `animate-[spinner-pip-2_1.5s_ease-out_infinite] ${STILL}`
  },
  {
    cx: 16.94,
    cy: 19.4,
    className: `animate-[spinner-pip-3_1.5s_ease-out_infinite] ${STILL}`
  },
  {
    cx: 7.06,
    cy: 19.4,
    className: `animate-[spinner-pip-4_1.5s_ease-out_infinite] ${STILL}`
  },
  {
    cx: 4.01,
    cy: 10,
    className: `animate-[spinner-pip-5_1.5s_ease-out_infinite] ${STILL}`
  }
] as const;

/**
 * The sign that an action is under way. It takes the colour of the text round it. `spinner` is a marker the controls
 * use to reach it (`[&>.spinner]:…`), `spinner-strong` the marker of one that stays at full strength. A player who
 * asked for less motion gets a slow fade of a still drawing.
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
        26: "size-[26px]",
        48: "size-12"
      },
      kind: {
        ring: "animate-[spinner-turn_.7s_linear_infinite]",
        moon: "",
        hourglass: "",
        lantern: "",
        pips: "",
        runes: "",
        cast: ""
      },
      strength: {
        dim: "",
        full: "spinner-strong z-[1]",
        brass: "spinner-strong z-[1] text-brass"
      }
    },
    defaultVariants: { size: 16, kind: "ring", strength: "dim" }
  }
);
