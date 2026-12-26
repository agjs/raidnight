import { cva } from "class-variance-authority";

/** The old `.lsearch`: a search box, a label round an icon and an input. `compact` is the one inside a toolbar. */
export const searchVariants = cva(
  "flex cursor-text items-center gap-2.5 rounded-[10px] border border-transparent bg-panel px-3.5 text-dim focus-within:border-brass focus-within:text-fg",
  {
    variants: {
      compact: {
        true: "min-h-[38px] min-w-[200px] flex-[0_1_280px]",
        false: "min-h-11 min-w-[200px] flex-1"
      }
    },
    defaultVariants: { compact: false }
  }
);

/** The old `.lsearch input`. */
export const searchInputVariants = cva(
  "min-w-0 flex-1 border-0 bg-transparent p-0 font-medium text-fg outline-0 placeholder:text-dim",
  {
    variants: {
      compact: {
        true: "h-9 text-[14px]",
        false: "h-[42px] text-[15px]"
      }
    },
    defaultVariants: { compact: false }
  }
);
