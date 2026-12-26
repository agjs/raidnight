import { cva } from "class-variance-authority";

/**
 * A heading on the left and its tools on the right. `align='end'` sits both on the baseline of a tall heading;
 * `gap` is the room under the row; `sticky` keeps the row at the top of the page while its form scrolls.
 */
export const toolbarVariants = cva(
  "flex flex-wrap justify-between gap-x-6 gap-y-3",
  {
    variants: {
      align: {
        center: "items-center",
        end: "items-end"
      },
      gap: {
        none: "mb-0",
        md: "mb-3.5",
        lg: "mb-[26px]"
      },
      sticky: {
        true: "sticky top-0 z-[5] mt-[-10px] bg-page py-2.5",
        false: ""
      }
    },
    defaultVariants: { align: "center", gap: "md", sticky: false }
  }
);

/** The actions of an area, together at the right. A button or link straight inside keeps its width and stays on one line. */
export const toolbarToolsVariants = cva(
  "ml-auto flex min-w-0 flex-[0_1_auto] flex-nowrap items-center justify-end gap-1.5 max-[640px]:flex-[1_1_100%] max-[640px]:flex-wrap max-[640px]:justify-stretch [&>a]:flex-none [&>a]:whitespace-nowrap [&>button]:flex-none [&>button]:whitespace-nowrap"
);

/** A row of buttons that wraps. */
export const clusterVariants = cva("flex flex-wrap items-center", {
  variants: {
    justify: {
      start: "justify-start",
      center: "justify-center"
    },
    gap: {
      sm: "gap-1.5",
      md: "gap-2.5"
    }
  },
  defaultVariants: { justify: "start", gap: "md" }
});
