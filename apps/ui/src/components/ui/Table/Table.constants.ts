import { cva } from "class-variance-authority";

const CELLS =
  "[&_td]:border-b [&_td]:border-hairline [&_td]:px-2.5 [&_td]:py-[11px] [&_td]:align-middle [&_td]:text-fg-soft [&_th]:border-b [&_th]:border-rule [&_th]:px-2.5 [&_th]:py-2 [&_th]:text-left [&_th]:text-[11px] [&_th]:font-extrabold [&_th]:tracking-[.16em] [&_th]:text-dim [&_th]:uppercase [&_tr:last-child_td]:border-b-0";

/**
 * Every table: small-caps headers and hairlines between rows. `roster` is a table of people whose rows open;
 * `plain` is the list. `size='lead'` is the large text of a table that is nearly empty.
 */
export const tableVariants = cva("w-full border-collapse", {
  variants: {
    variant: {
      roster: `table-fixed max-[900px]:table-auto [&_tbody_tr]:cursor-pointer [&_tbody_tr:focus-visible_td]:bg-panel [&_tbody_tr:hover_td]:bg-panel [&_td]:overflow-hidden [&_td]:text-ellipsis ${CELLS}`,
      plain: CELLS
    },
    size: {
      md: "max-[800px]:text-[14px]",
      lead: "text-[17px] leading-[1.6] text-muted max-[800px]:text-[14px]"
    }
  },
  defaultVariants: { variant: "plain", size: "md" }
});

/** A row. `link` is one that opens something, with an arrow cell (`go`) at its end. */
export const tableRowVariants = cva("", {
  variants: {
    link: {
      true: "group cursor-pointer transition-colors duration-[120ms] hover:bg-panel focus-visible:bg-panel focus-visible:outline-none [&_b_a]:text-inherit [&_b_a]:no-underline",
      false: ""
    }
  },
  defaultVariants: { link: false }
});

/** A cell. `num` is a number column, `go` the arrow at the end of a row that opens, `wide` a column a phone drops. */
export const tableCellVariants = cva("", {
  variants: {
    num: {
      true: "text-right tabular-nums",
      false: ""
    },
    go: {
      true: "w-9 text-right text-dim [&_.ico]:size-4 [&_.ico]:transition-[transform,color] [&_.ico]:duration-150 group-hover:[&_.ico]:translate-x-[3px] group-hover:[&_.ico]:text-brass",
      false: ""
    },
    wide: {
      true: "max-[640px]:hidden",
      false: ""
    }
  },
  defaultVariants: { num: false, go: false, wide: false }
});

/** A dim note after the words of a cell. */
export const tableNoteVariants = cva("ml-2.5 text-[12.5px] text-dim");
