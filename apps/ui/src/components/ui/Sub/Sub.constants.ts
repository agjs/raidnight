import { cva } from "class-variance-authority";

/**
 * The muted line that goes with a heading. `place` says where it sits: `under` a heading, close to it; as the `lead`
 * of a section, with room before what follows; `flow` keeps the margins of the element it is.
 * `size='title'` is the smaller text under a page title; `tone='soft'` is the brighter one.
 */
export const subVariants = cva("[&_b]:text-fg", {
  variants: {
    size: {
      md: "text-[16px]",
      title: "text-[15px]"
    },
    place: {
      flow: "",
      under: "mt-1 mb-0",
      lead: "mt-0 mb-[18px]"
    },
    tone: {
      muted: "text-muted",
      soft: "text-fg-soft"
    }
  },
  defaultVariants: { size: "md", place: "flow", tone: "muted" }
});
