import { cva } from "class-variance-authority";

/** A quiet filled panel. `gap` is the room under it, before the next card of a column. */
export const cardVariants = cva("rounded-[12px] bg-panel px-[18px] py-4", {
  variants: {
    gap: {
      none: "",
      md: "mb-4",
      lg: "mb-[18px]"
    }
  },
  defaultVariants: { gap: "none" }
});
