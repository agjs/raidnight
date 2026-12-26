import { buttonVariants } from "@/components/ui/Button/Button.constants";

export const DATE_TIME_COPY = {
  trigger: "Date and time",
  placeholder: "Pick a date and time",
  timeCaption: "Time",
  previousMonth: "The month before",
  nextMonth: "The next month"
} as const;

export const DATE_TIME_FORMAT = {
  date: "EEE d MMM yyyy, HH:mm",
  time: "HH:mm",
  locale: "en-GB"
} as const;

/** The times offered in the list: every half hour. */
export const TIME_INTERVAL_MINUTES = 30;

/** The week starts on Monday. */
export const FIRST_DAY_OF_WEEK = 1;

/** The toolbar's small outlined button, or the form's field. Figures are of equal width so a date barely moves it. */
export const TRIGGER_CLASS = {
  button: `${buttonVariants({ variant: "steel", size: "small" })} tabular-nums`,
  field:
    "flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-app border border-rule-strong bg-page px-3 py-0 text-left font-[family-name:inherit] text-[15px] leading-[inherit] font-medium text-fg hover:border-brass",
  /*
   * An empty field is taller and its text sits at the left edge. The old sheets did this by accident (the field was
   * marked `empty`, which is also the name of the "nothing here yet" block) and it is kept so the look does not change.
   */
  fieldEmpty: "px-0 pt-7 pb-2",
  placeholder: "text-muted"
} as const;

const HEAD_BUTTON =
  "grid size-8 cursor-pointer place-items-center rounded-lg border-0 bg-transparent py-px text-fg-soft disabled:cursor-default disabled:opacity-30 [&:hover:not(:disabled)]:bg-card-raised [&:hover:not(:disabled)]:text-fg";

/*
 * The app's own parts of the panel: the month heading with its arrows, and the foot. The foot's content comes from
 * the page that asked for it; its note (a span) is styled here, and its button keeps its width.
 *
 * The form's field also sets a gap, text size, weight and colour that nothing inside it shows (the button and the panel
 * set their own). The old sheets gave them by accident (the root was marked `field`, also the name of a form label)
 * and they are kept so the computed styles do not change; they can go once nothing is compared with the old build.
 */
export const DATE_TIME_CLASS = {
  root: {
    button: "relative inline-block",
    field: "relative block gap-1.5 text-[13px] font-semibold text-muted"
  },
  head: "flex h-[34px] items-center justify-between pl-3 max-[480px]:mb-1 min-[481px]:mb-2.5",
  month: "text-[15.5px] font-bold text-fg",
  arrows: "inline-flex gap-0.5",
  prev: HEAD_BUTTON,
  next: HEAD_BUTTON,
  foot: "flex items-center justify-between gap-4 pl-3 max-[480px]:flex-col max-[480px]:items-stretch max-[480px]:pl-0 [&_button]:flex-none [&_span]:min-w-0 [&_span]:text-[13.5px] [&_span]:leading-[1.35] [&_span]:text-muted",
  popper: "z-[60] -mt-1"
} as const;

/*
 * The picker's own parts. react-datepicker gives the behaviour and names its elements itself (`react-datepicker__…`);
 * its stylesheet is not loaded, so every rule of the look is here. Where the picker takes a class for an element it
 * is given one; the elements it does not are reached from the panel by the name the picker gives them. Those names
 * hold underscores, which Tailwind reads as spaces unless escaped, hence `String.raw`.
 *
 * The panel is the app's menu: the chosen day and time are ivory, hover is the quiet lift of a menu row.
 */
const PANEL = [
  "box-border flex flex-wrap items-start rounded-xl bg-panel text-[14px] text-fg shadow-[0_12px_32px_rgba(0,0,0,.4)] select-none max-[480px]:w-[300px] max-[480px]:p-3",
  String.raw`[&_.react-datepicker\_\_aria-live]:sr-only [&_.react-datepicker\_\_aria-live]:opacity-0 [&_.react-datepicker\_\_sr-only]:sr-only [&_.react-datepicker\_\_sr-only]:opacity-0`,
  String.raw`[&_.react-datepicker\_\_month-container]:mr-0 [&_.react-datepicker\_\_month-container]:box-border [&_.react-datepicker\_\_month-container]:flex-none max-[480px]:[&_.react-datepicker\_\_month-container]:w-[276px]`,
  String.raw`[&_.react-datepicker\_\_day-names]:grid [&_.react-datepicker\_\_week]:grid max-[480px]:[&_.react-datepicker\_\_day-names]:grid-cols-[repeat(7,1fr)] max-[480px]:[&_.react-datepicker\_\_week]:grid-cols-[repeat(7,1fr)]`,
  // the list of times beside the month, or under it on a phone
  String.raw`[&_.react-datepicker\_\_time-container]:box-border [&_.react-datepicker\_\_time-container]:flex-none [&_.react-datepicker\_\_time-container]:border-hairline min-[481px]:[&_.react-datepicker\_\_time-container]:border-l max-[480px]:[&_.react-datepicker\_\_time-container]:mx-0 max-[480px]:[&_.react-datepicker\_\_time-container]:mt-2.5 max-[480px]:[&_.react-datepicker\_\_time-container]:mb-0 max-[480px]:[&_.react-datepicker\_\_time-container]:w-full max-[480px]:[&_.react-datepicker\_\_time-container]:border-t max-[480px]:[&_.react-datepicker\_\_time-container]:px-0 max-[480px]:[&_.react-datepicker\_\_time-container]:pt-2.5 max-[480px]:[&_.react-datepicker\_\_time-container]:pb-0`,
  String.raw`[&_.react-datepicker\_\_header--time]:flex [&_.react-datepicker\_\_header--time]:h-[34px] [&_.react-datepicker\_\_header--time]:items-center [&_.react-datepicker\_\_header--time]:pl-3 max-[480px]:[&_.react-datepicker\_\_header--time]:mb-1 min-[481px]:[&_.react-datepicker\_\_header--time]:mb-2.5`,
  String.raw`[&_.react-datepicker-time\_\_header]:text-[15.5px] [&_.react-datepicker-time\_\_header]:font-bold [&_.react-datepicker-time\_\_header]:text-fg`,
  // the picker sets the list's height itself, so ours is marked important
  String.raw`[&_.react-datepicker\_\_time-list]:mx-0 [&_.react-datepicker\_\_time-list]:mb-0 [&_.react-datepicker\_\_time-list]:list-none [&_.react-datepicker\_\_time-list]:snap-y [&_.react-datepicker\_\_time-list]:snap-mandatory [&_.react-datepicker\_\_time-list]:overflow-y-auto [&_.react-datepicker\_\_time-list]:overscroll-contain [&_.react-datepicker\_\_time-list]:py-0 [&_.react-datepicker\_\_time-list]:pr-1 [&_.react-datepicker\_\_time-list]:pl-0 [&_.react-datepicker\_\_time-list]:[scrollbar-color:var(--color-rule)_transparent] [&_.react-datepicker\_\_time-list]:[scrollbar-width:thin] max-[480px]:[&_.react-datepicker\_\_time-list]:mt-0 max-[480px]:[&_.react-datepicker\_\_time-list]:h-[78px]!`,
  // under the calendar: a note and the button that applies the change
  String.raw`[&_.react-datepicker\_\_children-container]:mx-0 [&_.react-datepicker\_\_children-container]:mb-0 [&_.react-datepicker\_\_children-container]:box-border [&_.react-datepicker\_\_children-container]:w-full [&_.react-datepicker\_\_children-container]:flex-[0_0_100%] [&_.react-datepicker\_\_children-container]:border-t [&_.react-datepicker\_\_children-container]:border-hairline [&_.react-datepicker\_\_children-container]:px-0 [&_.react-datepicker\_\_children-container]:pb-0 max-[480px]:[&_.react-datepicker\_\_children-container]:mt-2.5 max-[480px]:[&_.react-datepicker\_\_children-container]:pt-2.5 min-[481px]:[&_.react-datepicker\_\_children-container]:mt-4 min-[481px]:[&_.react-datepicker\_\_children-container]:pt-4`
].join(" ");

/* In a toolbar the panel has the full measure. The month is always six weeks tall, so the list of times has that height. */
const PANEL_WIDE = [
  "min-[481px]:w-[475px] min-[481px]:p-4",
  String.raw`min-[481px]:[&_.react-datepicker\_\_month-container]:w-[294px] min-[481px]:[&_.react-datepicker\_\_day-names]:grid-cols-[repeat(7,42px)] min-[481px]:[&_.react-datepicker\_\_week]:grid-cols-[repeat(7,42px)]`,
  String.raw`min-[481px]:[&_.react-datepicker\_\_time-container]:ml-4 min-[481px]:[&_.react-datepicker\_\_time-container]:w-[133px] min-[481px]:[&_.react-datepicker\_\_time-container]:pl-4`,
  String.raw`min-[481px]:[&_.react-datepicker\_\_time-list]:mt-0.5 min-[481px]:[&_.react-datepicker\_\_time-list]:h-[278px]!`
].join(" ");

/* Inside a form (the New raid drawer) the panel is as wide as the field, so it keeps the tighter measure. */
const PANEL_TIGHT = [
  "min-[481px]:w-[404px] min-[481px]:p-3",
  String.raw`min-[481px]:[&_.react-datepicker\_\_month-container]:w-[259px] min-[481px]:[&_.react-datepicker\_\_day-names]:grid-cols-[repeat(7,37px)] min-[481px]:[&_.react-datepicker\_\_week]:grid-cols-[repeat(7,37px)]`,
  String.raw`min-[481px]:[&_.react-datepicker\_\_time-container]:ml-3 min-[481px]:[&_.react-datepicker\_\_time-container]:w-[109px] min-[481px]:[&_.react-datepicker\_\_time-container]:pl-3`,
  String.raw`min-[481px]:[&_.react-datepicker\_\_time-list]:mt-[18px] min-[481px]:[&_.react-datepicker\_\_time-list]:h-[238px]!`
].join(" ");

/*
 * A day. The states are told apart so that no two rules claim the same day: chosen beats today, today beats a day
 * that is outside the month or cannot be picked.
 */
const DAY = [
  "grid cursor-pointer place-items-center rounded-[9px] text-[14.5px] font-semibold text-fg tabular-nums outline-none max-[480px]:h-8",
  "focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brass)]",
  "[&:hover:not([aria-disabled=true],[aria-selected=true])]:bg-card-raised",
  String.raw`[&.react-datepicker\_\_day--outside-month:not([aria-selected=true],[aria-current=date])]:text-dim`,
  "aria-disabled:cursor-default [&[aria-disabled=true]:not([aria-selected=true])]:opacity-40 [&[aria-disabled=true]:not([aria-selected=true],[aria-current=date])]:text-dim",
  "[&[aria-current=date]:not([aria-selected=true])]:text-brass",
  "aria-selected:bg-ivory aria-selected:text-ink"
].join(" ");

const TIME = [
  "mb-0.5 flex h-[38px] cursor-pointer snap-start items-center rounded-[9px] px-3 py-0 text-[14.5px] font-semibold tabular-nums last:mb-0",
  "aria-selected:bg-ivory aria-selected:text-ink [&:hover:not([aria-selected=true])]:bg-card-raised",
  String.raw`[&.react-datepicker\_\_time-list-item--disabled]:hidden`
].join(" ");

export const PICKER_CLASS = {
  panel: { button: `${PANEL} ${PANEL_WIDE}`, field: `${PANEL} ${PANEL_TIGHT}` },
  day: {
    button: `${DAY} min-[481px]:h-[42px]`,
    field: `${DAY} min-[481px]:h-[38px]`
  },
  weekDay: "h-7 text-center text-[12.5px] font-semibold text-dim",
  time: TIME
} as const;
