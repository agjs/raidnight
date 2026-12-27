import { cva } from "class-variance-authority";

/**
 * One setting on one line. `first` is the row straight under a card's heading: no rule above it. On a phone the
 * words keep a width they can be read at, and a control that no longer fits beside them goes under them.
 */
export const setRowVariants = cva(
  "flex min-h-14 items-center gap-3 py-2 max-[640px]:flex-wrap max-[640px]:[&>:first-child]:min-w-[min(100%,8rem)]",
  {
    variants: {
      first: {
        true: "border-t-0",
        false: "border-t border-hairline"
      }
    },
    defaultVariants: { first: false }
  }
);

/** The words of a setting: they take the room left by its control. */
export const setTextVariants = cva("block min-w-0 flex-1");

/** The setting's name. */
export const setNameVariants = cva(
  "block text-[14.5px] font-bold [overflow-wrap:anywhere] text-fg"
);

/** What the setting does. */
export const setHintVariants = cva(
  "block text-[12.5px] leading-[1.4] text-dim"
);
