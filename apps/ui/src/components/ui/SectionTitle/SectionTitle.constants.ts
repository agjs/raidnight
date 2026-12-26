import { cva } from "class-variance-authority";

/**
 * The old `.h2`: the heading of a page section. It carries the 4px gap to what follows it (the old class did);
 * `flush` drops it for a heading inside a toolbar row.
 */
export const sectionTitleVariants = cva(
  "mt-0 mr-0 ml-0 text-[22px] leading-[1.15] font-semibold tracking-[-.035em] text-fg",
  {
    variants: {
      flush: {
        true: "mb-0",
        false: "mb-1"
      }
    },
    defaultVariants: { flush: false }
  }
);

/** The old `.h2-count`: the number after a section heading. */
export const sectionTitleCountVariants = cva(
  "ml-1.5 text-[15px] font-semibold tracking-normal text-dim"
);
