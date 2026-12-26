import { cva } from "class-variance-authority";

/**
 * One choice of several, as a tile. `art` is a painted strip whose picture (an `img` inside) fades in from the right;
 * `cover` is a picture that fills the tile (a `TileImage` inside); `preset` is a filled tile of text; `choice` has a
 * name (`b`) and a hint (`small`) beside an icon, tinted by `colour`; `crest` is a round one that holds a crest.
 * `on` is the chosen tile.
 */
export const tileVariants = cva("", {
  variants: {
    variant: {
      art: "group relative m-0 flex min-h-[84px] cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-xl border bg-card py-0 pr-4 pl-[18px] text-left [font-family:inherit] [font-size:inherit] [line-height:inherit] [font-weight:inherit] text-fg-soft [transition:border-color_.15s,transform_.15s] [&>img]:absolute [&>img]:inset-y-0 [&>img]:right-0 [&>img]:left-auto [&>img]:h-full [&>img]:w-[78%] [&>img]:[mask-image:linear-gradient(to_right,transparent_0%,#000_55%)] [&>img]:object-cover [&>img]:object-[70%_45%] [&>img]:[transition:opacity_.2s,transform_.5s] hover:[&>img]:[transform:scale(1.04)]",
      cover:
        "group relative aspect-[2.6] cursor-pointer overflow-hidden rounded-[10px] border-0 bg-card p-0 [box-shadow:inset_0_0_0_1px_var(--color-hairline)] [font:inherit] [transition:transform_.15s]",
      preset:
        "flex cursor-pointer flex-col gap-1.5 rounded-[12px] border bg-panel px-4 py-3.5 text-left text-fg-soft [font:inherit] hover:bg-card",
      choice:
        "flex min-h-[60px] cursor-pointer items-center gap-3 rounded-app border px-[14px] py-2 text-left [&_.class-icon]:-my-2.5 [&_.class-icon]:-mr-1.5 [&_.class-icon]:-ml-2.5 [&_.ico]:size-5 [&_.ico]:text-[color:var(--c,var(--color-muted))] [&_b]:block [&_b]:text-[15px] [&_b]:font-bold [&_b]:text-inherit [&_small]:block [&_small]:text-[12.5px] [&_small]:text-dim",
      crest:
        "grid h-[52px] w-[52px] cursor-pointer place-items-center rounded-full border-[1.5px] bg-transparent p-0 transition-[opacity,border-color] duration-150 hover:opacity-100"
    },
    on: { true: "", false: "" }
  },
  compoundVariants: [
    { variant: "art", on: true, class: "border-brass [&>img]:opacity-95" },
    {
      variant: "art",
      on: false,
      class:
        "border-hairline hover:border-rule-strong [&>img]:opacity-50 hover:[&>img]:opacity-75"
    },
    {
      variant: "cover",
      on: true,
      class: "[outline:2px_solid_var(--color-brass)] outline-offset-2"
    },
    { variant: "preset", on: true, class: "border-brass bg-tint" },
    { variant: "preset", on: false, class: "border-transparent" },
    {
      variant: "choice",
      on: true,
      class:
        "border-[color:var(--c,var(--color-ivory))] bg-[color-mix(in_srgb,var(--c,var(--color-ivory))_14%,var(--color-card))] text-fg"
    },
    {
      variant: "choice",
      on: false,
      class:
        "border-rule bg-card text-fg-soft hover:border-rule-strong hover:text-fg"
    },
    { variant: "crest", on: true, class: "border-brass opacity-100" },
    { variant: "crest", on: false, class: "border-transparent opacity-60" }
  ],
  defaultVariants: { variant: "choice", on: false }
});

/** The picture inside a `cover` tile; it dims until its tile is chosen or hovered. */
export const tileImageVariants = cva(
  "block h-full w-full object-cover [transition:opacity_.15s,transform_.4s] group-hover:scale-[1.04]",
  {
    variants: {
      on: {
        true: "opacity-100",
        false: "opacity-70 group-hover:opacity-95"
      }
    },
    defaultVariants: { on: false }
  }
);
