export const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export const DIALOG_COPY = {
  close: "Close"
} as const;

/*
 * The drawer is the page's own dark ground, set apart by its shadow and the dimmed page behind it.
 * The panel styles a drawer's own headings and paragraphs (the old `.dialog h2`, `.dialog p`, `.dialog > *`).
 */
export const DIALOG_CLASS = {
  modal:
    "fixed inset-0 z-50 flex items-stretch justify-end bg-[rgba(0,0,0,0.62)] p-0 backdrop-blur-[2px] animate-[scrim-in_.16s_ease-out] max-[640px]:items-end motion-reduce:animate-none",
  panel:
    "relative flex h-full max-h-none w-[min(520px,100vw)] max-w-none flex-col overflow-auto border-0 border-l border-hairline bg-page p-[36px_32px_32px] rounded-none shadow-[-32px_0_80px_rgba(0,0,0,0.55)] animate-[drawer-in_.2s_cubic-bezier(.2,.8,.2,1)] focus:outline-none max-[640px]:h-auto max-[640px]:max-h-[88vh] max-[640px]:w-full max-[640px]:rounded-t-[18px] max-[640px]:border-l-0 max-[640px]:border-t max-[640px]:border-rule max-[640px]:p-[26px_20px_24px] max-[640px]:animate-[sheet-in_.2s_cubic-bezier(.2,.8,.2,1)] motion-reduce:animate-none [&_h2]:mt-0 [&_h2]:mb-1.5 [&_h2]:pr-9 [&_h2]:text-[24px] [&_p]:leading-[1.6] [&_p]:text-fg-soft [&>*]:flex-none",
  // where the close button sits
  close: "absolute top-[26px] right-6 max-[640px]:top-4 max-[640px]:right-3"
} as const;

// The old `.drawer-head` and `.drawer-head h2`: the title row of a drawer, clear of the close button, and its heading.
export const DRAWER_HEAD_CLASS =
  "m-0 mb-[22px] flex items-center gap-4 pr-10 [&_h2]:m-0 [&_h2]:p-0 [&_h2]:text-[28px] [&_h2]:leading-[1.1] [&_h2]:tracking-[-.03em]";

// The old `.drawer-foot`: the action row at the foot of a drawer, sticking to it and running to its edges.
export const DRAWER_FOOT_CLASS =
  "sticky bottom-[-32px] mx-[-32px] mt-auto mb-[-32px] flex flex-wrap items-center gap-2 border-t border-hairline bg-page px-8 pt-4 pb-6 max-[640px]:bottom-[-24px] max-[640px]:mx-[-20px] max-[640px]:mb-[-24px] max-[640px]:px-5";
