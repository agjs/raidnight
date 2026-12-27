import { cva } from "class-variance-authority";

import { SPINNER_WAITING } from "@/components/ui/Spinner/index";

/*
 * A row whose action is under way: the spinner sits at its end, in the place of the icon that was there, and what
 * the row holds fades as in a disabled one while the spinner stays brass (`SPINNER_WAITING`).
 */
const BUSY = `${SPINNER_WAITING} [&>.spinner]:ml-auto [&>svg:has(+.spinner)]:hidden`;

/**
 * Every row that can be pressed. `list` is a row of a list, a hairline under it; `menu` an action in a menu panel
 * (`compact` in a popup); `radio` one choice of a list of choices; `choice` the same under a rule, its mark at the
 * start; `pick` an entry of a side list that underlines its name (on a phone the list is two even columns);
 * `nav` a filter with an icon disc and a count;
 * `rail` a numbered entry of a strip; `gear` a worn item that opens a tooltip. `on` is the chosen or open one.
 */
export const rowVariants = cva("", {
  variants: {
    variant: {
      list: "relative m-0 flex min-h-[60px] w-full cursor-pointer items-center gap-3 rounded-none border-0 border-b border-hairline bg-transparent px-1 py-3 text-left text-fg-soft no-underline [font:inherit] last:border-b-0 hover:border-b-rule-strong hover:bg-panel",
      menu: "flex w-full cursor-pointer items-center gap-3 rounded-[8px] border-0 px-2.5 py-1.5 text-left text-fg no-underline [font:inherit] hover:bg-card-raised [&_b]:block [&_b]:text-[14.5px] [&_b]:font-bold [&_small]:block [&_small]:text-[12.5px] [&_small]:text-dim [&_span]:flex [&_span]:min-w-0 [&_span]:flex-col [&>.ico:first-child]:size-[18px] [&>.ico:first-child]:text-brass [&>.ico:last-child]:ml-auto [&>.ico:last-child]:size-[15px] [&>.ico:last-child]:text-dim",
      radio:
        "flex w-full cursor-pointer items-center gap-3 rounded-[10px] border-0 px-2.5 py-[9px] text-left [font:inherit] disabled:cursor-default disabled:opacity-40 [&_b]:block [&_b]:text-[14.5px] [&_b]:font-bold [&_small]:mt-px [&_small]:block [&_small]:text-[12.5px] [&_small]:leading-[1.4]",
      choice:
        "flex w-full cursor-pointer items-center gap-3 border-0 border-t border-hairline bg-transparent px-0.5 py-[11px] text-left [color:inherit] [font:inherit] first:border-t-0",
      pick: "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-[6px] border-0 bg-transparent px-0 py-[7px] text-left text-muted [font:inherit] focus-visible:outline-none max-[860px]:w-auto max-[860px]:flex-none max-[860px]:pr-3.5 max-[860px]:whitespace-nowrap max-[640px]:w-full max-[640px]:min-w-0 max-[640px]:pr-0 max-[640px]:whitespace-normal [&_b]:block [&_b]:text-[15px] [&_b]:font-bold [&_small]:mt-1 [&_small]:block [&_small]:text-[12.5px] [&_small]:text-muted",
      nav: "flex min-h-9 cursor-pointer items-center gap-2 rounded-[8px] border-0 bg-transparent py-1.5 pr-2.5 pl-1.5 text-left text-[14px] leading-[inherit] font-semibold max-[999px]:flex-none max-[999px]:whitespace-nowrap [&_.ico]:box-content [&_.ico]:h-[15px] [&_.ico]:w-[15px] [&_.ico]:flex-none [&_.ico]:rounded-full [&_.ico]:p-1 [&_i]:text-[12px] [&_i]:font-bold [&_i]:text-dim [&_i]:not-italic [&_i]:tabular-nums [&_span]:min-w-0 [&_span]:flex-1",
      rail: "group flex flex-none cursor-pointer items-center gap-2 rounded-[8px] border-0 border-b-2 bg-transparent px-0 py-1.5 text-left text-inherit min-[1000px]:gap-2.5 min-[1000px]:border-b-0 min-[1000px]:px-2.5 min-[1000px]:py-2 [&_b]:text-[15px] [&_b]:whitespace-nowrap min-[1000px]:[&_b]:text-[14px] min-[1000px]:[&_b]:whitespace-normal [&>span:last-child]:-order-1 [&>span:last-child]:inline-flex [&>span:last-child]:size-[22px] [&>span:last-child]:items-center [&>span:last-child]:justify-center [&>span:last-child]:rounded-full [&>span:last-child]:text-center [&>span:last-child]:text-[12px] [&>span:last-child]:font-bold",
      gear: "group flex min-h-[58px] w-full cursor-default items-center gap-3 border-0 border-t border-hairline bg-transparent px-0 py-2 text-left text-inherit [font:inherit]"
    },
    on: { true: "", false: "" },
    compact: { true: "", false: "" },
    busy: { true: BUSY, false: "" }
  },
  compoundVariants: [
    { variant: "menu", on: true, class: "bg-card-raised" },
    { variant: "menu", on: false, class: "bg-transparent" },
    { variant: "menu", compact: true, class: "min-h-11" },
    { variant: "menu", compact: false, class: "min-h-[52px]" },
    {
      variant: "radio",
      on: true,
      class: "bg-card text-fg [&_small]:text-muted"
    },
    {
      variant: "radio",
      on: false,
      class: "bg-transparent text-fg-soft hover:bg-card [&_small]:text-dim"
    },
    {
      variant: "pick",
      on: true,
      class:
        "[&_b]:text-fg [&_b]:underline [&_b]:decoration-brass [&_b]:decoration-2 [&_b]:underline-offset-[6px]"
    },
    {
      variant: "pick",
      on: false,
      class:
        "[&_.class-icon]:opacity-75 [&_b]:text-fg-soft hover:[&_b]:text-fg focus-visible:[&_b]:text-fg [&_img]:opacity-75"
    },
    {
      variant: "nav",
      on: true,
      class:
        "text-fg [&_.ico]:bg-brass [&_.ico]:text-ink [&_span]:font-extrabold"
    },
    {
      variant: "nav",
      on: false,
      class: "text-muted hover:bg-panel hover:text-fg [&_.ico]:text-dim"
    },
    {
      variant: "rail",
      on: true,
      class:
        "border-b-brass [&_b]:font-bold [&_b]:text-fg [&>span:last-child]:bg-brass [&>span:last-child]:text-ink"
    },
    {
      variant: "rail",
      on: false,
      class:
        "border-b-transparent hover:border-b-rule-strong min-[1000px]:hover:bg-panel [&_b]:font-semibold [&_b]:text-muted hover:[&_b]:text-fg [&>span:last-child]:text-dim"
    },
    // a chosen row has a box of its own: it fades with what the row holds
    { variant: "menu", on: true, busy: true, class: "bg-card-raised/40" },
    { variant: "radio", on: true, busy: true, class: "bg-card/40" }
  ],
  defaultVariants: { variant: "list", on: false, compact: false, busy: false }
});

/** A row of a list that is not pressed: the same hairline row, with its own actions inside. */
export const rowBoxVariants = cva(
  "relative m-0 flex min-h-[60px] w-full gap-3 border-0 border-b border-hairline px-1 py-3 text-left text-fg-soft last:border-b-0",
  {
    variants: {
      align: {
        center: "items-center",
        start: "items-start"
      }
    },
    defaultVariants: { align: "center" }
  }
);

/** The words of a row: they take the room left by what sits beside them. */
export const rowTextVariants = cva("block min-w-0 flex-1");

/** The name in a row of a list. */
export const rowNameVariants = cva(
  "block leading-[1.25] font-bold [overflow-wrap:anywhere] text-fg",
  {
    variants: {
      size: {
        md: "text-[15px]",
        lg: "text-[15.5px]"
      }
    },
    defaultVariants: { size: "md" }
  }
);

/** The dim line under the name in a row of a list. */
export const rowMetaVariants = cva("mt-px block text-[13px] text-dim");
