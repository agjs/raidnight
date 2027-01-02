import { cva } from "class-variance-authority";

/** What opens a list of values: a small steel button at a width that holds any value. `open` is while the list shows. */
export const selectTriggerVariants = cva(
  "m-0 inline-flex min-h-8 w-auto min-w-[76px] cursor-pointer items-center justify-center gap-2 rounded-app border border-rule-strong px-[11px] text-[13px] font-bold text-fg tabular-nums no-underline hover:bg-card-raised hover:text-fg disabled:cursor-default disabled:opacity-40 max-[560px]:w-[68px] [&_.ico]:size-[15px]",
  {
    variants: {
      wide: {
        true: "min-h-10 w-full! max-w-full min-w-[170px] justify-between",
        false: ""
      },
      open: {
        true: "bg-card-raised",
        false: "bg-transparent"
      }
    },
    defaultVariants: { open: false }
  }
);

/** The list of values, in the box `SelectMenu` places beside the trigger. */
export const selectMenuVariants = cva(
  "grid max-h-[254px] min-h-0 w-full [scroll-snap-type:y_mandatory] scroll-p-2 [scrollbar-width:thin] [scrollbar-color:var(--color-rule)_transparent] gap-0.5 overflow-y-auto overscroll-contain rounded-[12px] bg-panel p-2 shadow-[0_12px_32px_rgba(0,0,0,.4)]"
);

/** How wide the list is. */
export const SELECT_MENU_WIDTH = 156;
export const WIDE_MENU_WIDTH = 280;

/** One value in the list, with a dim note (an `em`) at its end. `on` is the chosen value. */
export const selectOptionVariants = cva(
  "flex h-[38px] flex-none cursor-pointer [scroll-snap-align:start] items-center justify-between rounded-[9px] border-0 px-3 text-[14.5px] leading-[inherit] font-semibold tabular-nums [&>em]:text-[11.5px] [&>em]:font-medium [&>em]:not-italic",
  {
    variants: {
      on: {
        true: "bg-ivory text-ink [&>em]:text-ink [&>em]:opacity-60",
        false: "bg-transparent text-fg hover:bg-card-raised [&>em]:text-dim"
      }
    },
    defaultVariants: { on: false }
  }
);
