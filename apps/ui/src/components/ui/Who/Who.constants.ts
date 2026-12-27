import { cva } from "class-variance-authority";

/** A person (or a community) in a row: a picture, then a name and a line under it. `inTable` sits in a table cell; `grow` takes the room of its row. */
export const whoVariants = cva("min-w-0 items-center", {
  variants: {
    inTable: {
      true: "inline-flex max-w-full gap-2.5 align-middle",
      false: "flex gap-3"
    },
    grow: {
      true: "flex-1",
      false: ""
    }
  },
  defaultVariants: { inTable: false, grow: false }
});

/** The words beside the picture: they give way before the picture does. */
export const whoTextVariants = cva("min-w-0");

/** The name: bold, and a link inside it underlines under the pointer. */
export const whoNameVariants = cva(
  "block text-[14.5px] font-bold [&_a]:underline [&_a]:decoration-transparent [&_a]:underline-offset-[3px] [&_a]:transition-[text-decoration-color] [&_a]:duration-[120ms] hover:[&_a]:decoration-current"
);

/** The dim line under a name. */
export const whoLineVariants = cva(
  "block text-[12.5px] leading-[1.4] text-dim"
);
