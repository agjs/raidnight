import { cva } from "class-variance-authority";

import {
  SPINNER_IN_PLACE,
  SPINNER_WAITING
} from "@/components/ui/Spinner/index";

// What the filled and outlined buttons share (the old `.btn`). No outer margin.
const BOX =
  "m-0 inline-flex cursor-pointer items-center justify-center gap-2 rounded-app border no-underline disabled:cursor-default disabled:opacity-40 [&_.ico]:size-[15px]";

/*
 * A button whose press is still being carried out. It takes the look of a disabled one without being faded as a
 * whole (`SPINNER_WAITING`): its words and icons fade, its box fades in the compound variants below, and the brass
 * spinner does not. It takes no pointer, so nothing answers a hover, and it keeps its width. A link cannot be
 * disabled, so it is given the same look by its variant.
 */
const BUSY = `${SPINNER_WAITING} ${SPINNER_IN_PLACE}`;

/* The box of a disabled ivory or steel button, at the 40% a disabled button is shown at. */
const BUSY_BOX =
  "border-rule/40 bg-card/40 text-dim disabled:border-rule/40 disabled:bg-card/40";

/**
 * Every look a button has. Ivory `primary` is the main action, `steel` the secondary, `quiet` reads as text until
 * hovered, `danger` is a quiet action that removes something. `bnet` goes to Battle.net. `ghost` is a bare icon
 * button, and `on` is its pressed look. `link` is text that acts, brass and underlined, in the size of the text
 * round it; `subtle` is the muted one; `tip` is a name that opens a tooltip.
 * On a phone every button is at least a thumb tall. Width follows the label unless `wide`. A button takes no class of its own: its parent places it.
 */
export const buttonVariants = cva("", {
  variants: {
    variant: {
      primary: `${BOX} border-ivory bg-ivory font-bold text-ink hover:bg-ivory-hover hover:text-ink disabled:border-rule disabled:bg-card disabled:text-dim`,
      steel: `${BOX} border-rule-strong bg-transparent font-bold text-fg hover:bg-card-raised hover:text-fg disabled:border-rule disabled:bg-card disabled:text-dim`,
      quiet: `${BOX} border-transparent bg-transparent font-semibold text-muted hover:bg-card-raised hover:text-fg`,
      danger: `${BOX} border-transparent bg-transparent font-semibold text-bad hover:bg-[rgba(240,155,130,0.1)] hover:text-bad`,
      ghost:
        "flex flex-none cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent p-0 text-dim hover:bg-card-raised hover:text-fg disabled:cursor-default disabled:opacity-40",
      // Blizzard's own dark blue, so the button reads as "this goes to Battle.net", not as one of ours
      bnet: `${BOX} border-[#23406b] bg-[#0f1d33] font-bold text-[#e9f2ff] hover:border-[#148eff] hover:bg-[#142746] hover:text-[#e9f2ff]`,
      subtle:
        "inline-flex cursor-pointer items-center gap-[7px] border-0 bg-transparent p-0 [font-family:inherit] [font-size:inherit] [line-height:inherit] font-semibold text-muted underline decoration-rule-strong underline-offset-[3px] hover:text-fg hover:decoration-brass [&_.ico]:size-[14px]",
      // the name of a game thing that opens a tooltip: bold, a dotted underline under the pointer
      tip: "cursor-help border-0 bg-transparent p-0 text-left [font-family:inherit] [font-size:inherit] leading-[1.3] font-bold text-fg underline decoration-transparent decoration-dotted underline-offset-4 hover:decoration-current focus-visible:decoration-current",
      link: "inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-left [font-family:inherit] [font-size:inherit] [line-height:inherit] [font-weight:inherit] text-brass underline underline-offset-[3px] hover:text-fg"
    },
    size: {
      md: "min-h-[38px] px-3.5 text-[14px] max-[640px]:min-h-10",
      // the one or two actions a page is there for
      large: "min-h-[52px] px-[26px] text-[17px] max-[640px]:w-full",
      small: "min-h-8 px-[11px] text-[13px] max-[640px]:min-h-10",
      step: "min-h-[30px] w-12 flex-none rounded-[8px] p-0 text-[16px]",
      icon: "size-[34px] max-[640px]:size-10 [&_.ico]:size-[17px]",
      // the one big suggested way on a page: an icon, the words, an arrow at the end
      hero: "min-h-[68px] w-full gap-[14px] rounded-[14px] px-[22px] text-left text-[19px] tracking-[-.01em] [&>.ico]:size-[18px] [&>.ico]:opacity-70 [&>span]:flex-1 [&>svg:first-child:not(.spinner)]:text-[#0b6fd6]",
      text: ""
    },
    wide: {
      true: "w-full",
      false: ""
    },
    // a toggle that is pressed, such as a formatting tool whose format is applied
    on: {
      true: "",
      false: ""
    },
    busy: {
      true: BUSY,
      false: ""
    }
  },
  compoundVariants: [
    {
      variant: "ghost",
      on: true,
      class: "bg-ivory text-ink hover:bg-ivory hover:text-ink"
    },
    { variant: ["primary", "steel"], busy: true, class: BUSY_BOX },
    {
      variant: "bnet",
      busy: true,
      class: "border-[#23406b]/40 bg-[#0f1d33]/40"
    },
    { variant: "ghost", on: true, busy: true, class: "bg-ivory/40" }
  ],
  defaultVariants: {
    variant: "primary",
    size: "md",
    wide: false,
    on: false,
    busy: false
  }
});

/** The old `.nav`: the round previous and next buttons. */
export const navButtonVariants = cva(
  "flex-none cursor-pointer rounded-full border border-rule-strong bg-page px-0 pt-0 pb-[3px] text-[20px] leading-none text-fg [transition:background_.15s,transform_.1s] hover:bg-card-raised active:[transform:scale(.92)]",
  {
    variants: {
      size: {
        md: "h-9 w-9 max-[640px]:size-10",
        small: "h-[34px] w-[34px] max-[640px]:size-10"
      }
    },
    defaultVariants: { size: "md" }
  }
);
