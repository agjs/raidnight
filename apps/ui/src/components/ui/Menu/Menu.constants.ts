import { cva } from "class-variance-authority";

/** A filled panel holding a list of actions (`Row variant='menu'`). `floating` is the one that opens over the page. */
export const menuVariants = cva("rounded-[12px] bg-panel text-left", {
  variants: {
    floating: {
      true: "min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain border border-rule p-3 shadow-[0_12px_32px_rgba(0,0,0,.45)]",
      false: "p-1.5"
    }
  },
  defaultVariants: { floating: false }
});
